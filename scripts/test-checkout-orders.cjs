const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

function load(file, dependencies = {}) {
  const script = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  }).outputText;
  const sandbox = { exports: {}, require: name => {
    if (!(name in dependencies)) throw new Error('Unexpected import: ' + name);
    return dependencies[name];
  }, console: { error() {} } };
  vm.runInNewContext(script, sandbox, { filename: file });
  return sandbox.exports;
}

const pricing = load('lib/checkout-pricing.ts');
const payment = load('lib/payment-methods.ts');
const sample = { cost: '4.90', min_order_for_free: '30.00' };
assert.equal(pricing.moneyCents('19.99'), 1999);
assert.equal(pricing.checkoutTotals(1999, sample, { discount_type: 'percentage', discount_value: '10' }).total, 2289);
assert.equal(pricing.checkoutTotals(3000, sample).shippingCost, 0);
assert.equal(pricing.checkoutTotals(2500, sample, { discount_type: 'fixed', discount_value: '30' }).total, 490);
assert.equal(pricing.checkoutTotals(2500, sample, { discount_type: 'fixed', discount_value: '8', min_purchase: '30' }).discount, 0);
assert.throws(() => pricing.moneyCents(null), /Preço inválido/);
assert.throws(() => pricing.checkoutTotals(pricing.MAX_CHECKOUT_CENTS + 1), /Valor de encomenda inválido/);

const store = 'b157826e-28cb-4b9e-9fd4-20393f4500ad';
const shipping = '1886ed03-4c62-4494-870e-d72f67554f21';
const coupon = '0b2f6d2b-d293-4b75-869d-a278034913fa';
const product = 'c6073554-7f9b-4373-ba70-01d15ec90a01';
const variant = '71afbfde-93e1-4f4b-8bcc-5c603fe79092';
const orderId = 'c215c4a4-c53d-4973-b67c-7f328c50e16d';
const request = {
  store_id: store, customer_name: 'Cliente Exemplo', customer_email: 'demo@example.com',
  shipping_method_id: shipping, coupon_id: coupon, payment_method_id: payment.getEnabledPaymentMethods()[0].id,
  expected_total_cents: 3634, expected_currency: 'EUR',
};
const items = [{ product_id: product, variant_id: variant, quantity: 1 }, { product_id: product, quantity: 1 }];

function fixture({ failItem = false, used = 1 } = {}) {
  const queries = [];
  let writes = [];
  let committed = [];
  let itemCount = 0;
  let released = false;
  const client = {
    async query(q, values = []) {
      queries.push(q);
      if (q === 'BEGIN') return { rows: [] };
      if (q === 'COMMIT') { committed = writes; return { rows: [] }; }
      if (q === 'ROLLBACK') { writes = []; return { rows: [] }; }
      if (q.includes('FROM stores')) return { rows: [{ id: store, base_currency: 'EUR' }] };
      if (q.includes('FROM products')) {
        return { rows: [{ id: product, price: '15.00', variants: [{ id: variant, price: '25.38' }] }] };
      }
      if (q.includes('FROM shipping_methods')) return { rows: [sample] };
      if (q.includes('FROM coupons')) return { rows: [{ discount_type: 'percentage', discount_value: '10', min_purchase: '20', max_uses: 2, used_count: used }] };
      if (q.includes('information_schema.columns')) return { rows: [{ table_name: 'order_items', column_name: 'variant_id' }] };
      if (q.startsWith('INSERT INTO orders')) {
        writes.push(['order', ...values]);
        return { rows: [{ id: orderId }] };
      }
      if (q.startsWith('INSERT INTO order_items')) {
        if (failItem && ++itemCount === 2) throw new Error('Synthetic database error');
        writes.push(['line', ...values]);
        return { rows: [] };
      }
      if (q.startsWith('UPDATE coupons')) {
        writes.push(['coupon', ...values]);
        return { rows: [] };
      }
      throw new Error('Unexpected database query');
    },
    release() { released = true; },
  };
  const action = load('lib/checkout-actions.ts', {
    '@vercel/postgres': { sql: { connect: async () => client } }, './checkout-pricing': pricing, './payment-methods': payment,
  }).createStorefrontOrderAction;
  return { action, queries, committed: () => committed, released: () => released };
}

async function main() {
  const normal = fixture();
  const result = await normal.action(request, items);
  assert.equal(result.success, true);
  assert.equal(result.id, orderId);
  assert.equal(normal.queries[0], 'BEGIN');
  assert.match(normal.queries.find(q => q.includes('FROM coupons')), /FOR UPDATE/);
  assert.equal(normal.queries.at(-1), 'COMMIT');
  assert.equal(normal.released(), true);
  const rows = normal.committed().map(row => [...row]);
  assert.deepEqual(rows.map(row => row[0]), ['order', 'line', 'line', 'coupon']);
  assert.deepEqual(rows[0].slice(5, 9), ['40.38', '36.34', '0.00', '4.04']);
  assert.deepEqual(rows[1], ['line', orderId, product, 1, '25.38', variant]);

  const changed = fixture();
  const refreshed = await changed.action({ ...request, expected_total_cents: 3600 }, items);
  assert.equal(refreshed.success, false);
  assert.match(refreshed.error, /preço da encomenda mudou/);
  assert.equal(changed.queries.some(q => q.startsWith('INSERT')), false);
  assert.equal(changed.queries.at(-1), 'ROLLBACK');

  const soldOutCoupon = fixture({ used: 2 });
  const denied = await soldOutCoupon.action(request, items);
  assert.equal(denied.success, false);
  assert.match(denied.error, /cupão expirou/);
  assert.equal(soldOutCoupon.queries.some(q => q.startsWith('INSERT')), false);

  const rollback = fixture({ failItem: true });
  assert.equal((await rollback.action(request, items)).success, false);
  assert.equal(rollback.queries.at(-1), 'ROLLBACK');
  assert.equal(rollback.committed().length, 0);
  assert.equal(rollback.released(), true);
  console.log('PASS: pricing, shipping, discounts, variants, quote mismatch, coupon limit, and order rollback.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
