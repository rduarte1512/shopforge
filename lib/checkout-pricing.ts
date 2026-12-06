export const MAX_CHECKOUT_CENTS = 9_999_999_999;

export function moneyCents(value: unknown): number {
  if ((typeof value !== 'string' && typeof value !== 'number') || String(value).trim() === '') {
    throw new Error('Preço inválido.');
  }
  const amount = Number(value);
  const cents = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(cents) || amount < 0 || cents > MAX_CHECKOUT_CENTS) {
    throw new Error('Preço inválido.');
  }
  return cents;
}

export function checkoutCurrency(value: unknown): string {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value.toUpperCase()) ? value.toUpperCase() : 'EUR';
}

type ShippingQuote = { cost: unknown; min_order_for_free?: unknown };
type CouponQuote = { discount_type: unknown; discount_value: unknown; min_purchase?: unknown };

export function checkoutTotals(subtotal: number, shipping?: ShippingQuote | null, coupon?: CouponQuote | null) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0 || subtotal > MAX_CHECKOUT_CENTS) {
    throw new Error('Valor de encomenda inválido.');
  }
  const threshold = shipping?.min_order_for_free == null ? null : moneyCents(shipping.min_order_for_free);
  const shippingCost = shipping && (threshold === null || subtotal < threshold) ? moneyCents(shipping.cost) : 0;
  let discount = 0;
  if (coupon && subtotal >= moneyCents(coupon.min_purchase ?? 0)) {
    if (coupon.discount_type === 'percentage') {
      const rateBasisPoints = Math.min(10_000, moneyCents(coupon.discount_value));
      discount = Math.round(subtotal * rateBasisPoints / 10_000);
    } else if (coupon.discount_type === 'fixed') {
      discount = moneyCents(coupon.discount_value);
    } else {
      throw new Error('Cupão inválido.');
    }
  }
  discount = Math.min(subtotal, discount);
  const total = subtotal - discount + shippingCost;
  if (total > MAX_CHECKOUT_CENTS) throw new Error('Valor de encomenda inválido.');
  return { subtotal, shippingCost, discount, total };
}

export function checkoutDecimal(cents: number): string {
  return (cents / 100).toFixed(2);
}
