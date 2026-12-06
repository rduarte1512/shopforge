'use server';

import { sql, type VercelPoolClient } from '@vercel/postgres';
import { checkoutCurrency, checkoutDecimal, checkoutTotals, MAX_CHECKOUT_CENTS, moneyCents } from './checkout-pricing';
import { getEnabledPaymentMethods } from './payment-methods';

type OrderRequest = {
  store_id: string;
  customer_name: string;
  customer_email: string;
  shipping_method_id: string;
  coupon_id?: string | null;
  payment_method_id: string;
  affiliate_code?: string | null;
  expected_total_cents: number;
  expected_currency: string;
};

type OrderLineInput = { product_id: string; variant_id?: string | null; quantity: number };
type OrderResult =
  | { success: true; id: string; payment: { name: string; instructions: string } }
  | { success: false; error: string };

type OrderTransaction = VercelPoolClient;

class CheckoutError extends Error {}

function uuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

function collectLines(items: OrderLineInput[]) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new CheckoutError('O carrinho está vazio ou tem demasiados artigos.');
  }
  const lines = new Map<string, OrderLineInput>();
  for (const item of items) {
    if (!uuid(item?.product_id) || (item.variant_id != null && !uuid(item.variant_id)) ||
        !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 999) {
      throw new CheckoutError('Revê os artigos e quantidades do carrinho.');
    }
    const key = item.product_id + ':' + (item.variant_id || '');
    const quantity = (lines.get(key)?.quantity ?? 0) + item.quantity;
    if (quantity > 999) throw new CheckoutError('Revê as quantidades do carrinho.');
    lines.set(key, { product_id: item.product_id, variant_id: item.variant_id ?? null, quantity });
  }
  return [...lines.values()];
}

async function persistOrder(
  client: OrderTransaction,
  order: Record<string, string | number | null>,
  lines: Array<OrderLineInput & { price: string }>,
) {
  const { rows } = await client.query(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name IN ('orders', 'order_items')",
  );
  const has = (table: string, column: string) => rows.some(row => row.table_name === table && row.column_name === column);
  // Affiliate metadata and variant IDs are optional in older ShopForge databases.
  const columns = [
    'store_id', 'customer_name', 'customer_email', 'status', 'subtotal', 'total', 'shipping_cost',
    'discount_amount', 'coupon_id', 'shipping_method_id', 'currency', 'payment_method_id',
    'payment_method_type', 'payment_instructions',
  ];
  if (has('orders', 'affiliate_link_id')) columns.push('affiliate_link_id');
  const placeholders = columns.map((_, index) => '$' + (index + 1)).join(', ');
  const inserted = await client.query(
    'INSERT INTO orders (' + columns.join(', ') + ') VALUES (' + placeholders + ') RETURNING id',
    columns.map(column => order[column]),
  );
  const orderId: string | undefined = inserted.rows[0]?.id;
  if (!orderId) throw new Error('Order insert did not return an ID.');

  const keepsVariant = has('order_items', 'variant_id');
  for (const line of lines) {
    const values = [orderId, line.product_id, line.quantity, line.price];
    if (keepsVariant) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price, variant_id) VALUES ($1, $2, $3, $4, $5)',
        [...values, line.variant_id ?? null],
      );
    } else {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        values,
      );
    }
  }
  return orderId;
}

export async function createStorefrontOrderAction(orderData: OrderRequest, items: OrderLineInput[]): Promise<OrderResult> {
  let client: OrderTransaction | undefined;

  try {
    const name = typeof orderData?.customer_name === 'string' ? orderData.customer_name.trim() : '';
    const email = typeof orderData?.customer_email === 'string' ? orderData.customer_email.trim() : '';
    if (!name || name.length > 200 || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !uuid(orderData?.store_id) || !uuid(orderData.shipping_method_id) ||
        (orderData.coupon_id != null && !uuid(orderData.coupon_id)) ||
        typeof orderData.payment_method_id !== 'string' || orderData.payment_method_id.length > 100) {
      throw new CheckoutError('Confirma os dados da encomenda e os métodos de envio e pagamento.');
    }

    const lines = collectLines(items);
    client = await sql.connect();
    await client.query('BEGIN');

    const store = (await client.query('SELECT * FROM stores WHERE id = $1 FOR SHARE', [orderData.store_id])).rows[0];
    if (!store) throw new CheckoutError('A loja já não está disponível.');
    const currency = checkoutCurrency(store.base_currency || store.currency);
    const payment = getEnabledPaymentMethods(
      store.payment_methods || store.paymentMethods || store.customization?.paymentMethods || store.customization?.payment_methods,
    ).find(method => method.id === orderData.payment_method_id);
    if (!payment) throw new CheckoutError('O método de pagamento já não está disponível.');

    const productIds = [...new Set(lines.map(line => line.product_id))];
    const productPlaceholders = productIds.map((_, index) => '$' + (index + 2)).join(', ');
    const products = (await client.query(
      'SELECT * FROM products WHERE store_id = $1 AND id IN (' + productPlaceholders + ') FOR SHARE',
      [store.id, ...productIds],
    )).rows;
    const productById = new Map(products.map(product => [product.id, product]));
    let subtotal = 0;
    const pricedLines = lines.map(line => {
      const product = productById.get(line.product_id);
      if (!product || product.is_active === false) throw new CheckoutError('Um artigo do carrinho já não está disponível.');
      const variants: Array<{id?: string; price?: unknown; is_active?: boolean}> = Array.isArray(product.variants) ? product.variants : [];
      const variant = line.variant_id ? variants.find(item => item?.id === line.variant_id && item.is_active !== false) : undefined;
      if (line.variant_id && !variant) {
        throw new CheckoutError('Volta a escolher a variante de um dos artigos do carrinho.');
      }
      const unit = moneyCents(variant?.price ?? product.price);
      subtotal += unit * line.quantity;
      return { ...line, price: checkoutDecimal(unit) };
    });

    const shipping = (await client.query(
      'SELECT cost, min_order_for_free FROM shipping_methods WHERE id = $1 AND store_id = $2 AND active IS NOT FALSE FOR SHARE',
      [orderData.shipping_method_id, store.id],
    )).rows[0];
    if (!shipping) throw new CheckoutError('O método de envio já não está disponível.');

    const couponId = orderData.coupon_id ?? null;
    const coupon = couponId ? (await client.query(
      'SELECT discount_type, discount_value, min_purchase, max_uses, used_count FROM coupons WHERE id = $1 AND store_id = $2 AND active IS TRUE AND (expiry_date IS NULL OR expiry_date > NOW()) FOR UPDATE',
      [couponId, store.id],
    )).rows[0] : null;
    if (couponId && (!coupon || (coupon.max_uses != null && Number(coupon.used_count ?? 0) >= Number(coupon.max_uses)))) {
      throw new CheckoutError('O cupão expirou ou deixou de estar disponível. Remove-o para continuar.');
    }
    if (coupon && subtotal < moneyCents(coupon.min_purchase ?? 0)) {
      throw new CheckoutError('O subtotal já não atinge o mínimo do cupão. Remove-o para continuar.');
    }

    const totals = checkoutTotals(subtotal, {cost: shipping.cost, min_order_for_free: shipping.min_order_for_free}, coupon ? {
      discount_type: coupon.discount_type, discount_value: coupon.discount_value, min_purchase: coupon.min_purchase,
    } : null);
    if (!Number.isSafeInteger(orderData.expected_total_cents) || orderData.expected_total_cents > MAX_CHECKOUT_CENTS ||
        orderData.expected_total_cents !== totals.total || orderData.expected_currency !== currency) {
      throw new CheckoutError('O preço da encomenda mudou. Atualiza o carrinho e revê o novo total antes de confirmar.');
    }

    let affiliateId = null;
    const affiliateCode = typeof orderData.affiliate_code === 'string' ? orderData.affiliate_code.trim().toUpperCase() : '';
    if (affiliateCode && affiliateCode.length <= 100) {
      const affiliateTable = (await client.query("SELECT to_regclass('public.affiliate_links') IS NOT NULL AS present")).rows[0];
      if (affiliateTable?.present) {
        const affiliate = (await client.query(
          'SELECT id FROM affiliate_links WHERE store_id = $1 AND code = $2 AND active IS TRUE LIMIT 1',
          [store.id, affiliateCode],
        )).rows[0];
        affiliateId = affiliate?.id ?? null;
      }
    }

    const id = await persistOrder(client, {
      store_id: store.id, customer_name: name, customer_email: email, status: 'pending', currency,
      subtotal: checkoutDecimal(totals.subtotal), total: checkoutDecimal(totals.total),
      shipping_cost: checkoutDecimal(totals.shippingCost), discount_amount: checkoutDecimal(totals.discount),
      coupon_id: couponId, shipping_method_id: orderData.shipping_method_id,
      payment_method_id: payment.id, payment_method_type: payment.type, payment_instructions: payment.instructions || null,
      affiliate_link_id: affiliateId,
    }, pricedLines);
    if (couponId) {
      await client.query('UPDATE coupons SET used_count = COALESCE(used_count, 0) + 1 WHERE id = $1 AND store_id = $2', [couponId, store.id]);
    }
    await client.query('COMMIT');
    return { success: true, id, payment: { name: payment.name, instructions: payment.instructions || '' } };
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => undefined);
    if (error instanceof CheckoutError) return { success: false, error: error.message };
    console.error('Error creating storefront order:', error);
    return { success: false, error: 'Não foi possível guardar a encomenda. Tenta novamente.' };
  } finally {
    client?.release();
  }
}
