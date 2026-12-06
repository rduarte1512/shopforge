const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const file = path.join(__dirname, '../lib/forgepilot-product-preview.ts');
const transpiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const compiled = { exports: {} };
new Function('require', 'module', 'exports', transpiled)(require, compiled, compiled.exports);
const { productCopySchema, productCopyVersion, signProductPreview, readProductPreview } = compiled.exports;
const key = 'sample-local-secret';
const after = {
  title: 'Caderno A5 de capa rígida',
  description: 'Um caderno A5 para apontamentos diários.',
  recommendation: 'Mostra numa fotografia o aspeto das páginas interiores.',
};
const preview = {
  storeId: '5fc37bf8-c6cb-4d4a-9df5-6d1610d8f09d',
  productId: '4cf6e208-f4b4-4eb6-b297-56ead4f50180',
  userId: 'user_sample',
  expiresAt: 2000,
  beforeVersion: productCopyVersion('Caderno A5', null),
  after,
};

test('accepts and trims bounded plain-text copy', () => {
  assert.deepEqual(productCopySchema.parse({ ...after, title: ' ' + after.title + ' ' }), after);
  assert.equal(productCopySchema.safeParse({ ...after, title: 'x'.repeat(121) }).success, false);
  assert.equal(productCopySchema.safeParse({ ...after, description: '<b>caderno</b>' }).success, false);
  assert.equal(productCopySchema.safeParse({ ...after, recommendation: '' }).success, false);
});

test('round-trips an unexpired signed preview and rejects a different signing key or expiration', () => {
  const signed = signProductPreview(preview, key);
  assert.deepEqual(readProductPreview(signed, key, 1000), preview);
  assert.throws(() => readProductPreview(signed, 'another-key', 1000), /inválida/);
  assert.throws(() => readProductPreview(signed, key, 2000), /expirou/);
});

test('hash reflects either copy field, including an empty description replacing null', () => {
  assert.notEqual(preview.beforeVersion, productCopyVersion('Novo nome', null));
  assert.notEqual(preview.beforeVersion, productCopyVersion('Caderno A5', ''));
});
