const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync('lib/subscription-payment-methods.ts','utf8');
const { outputText, diagnostics } = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
assert.equal((diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
const ctx={exports:{}};vm.runInNewContext(outputText,ctx);
const {PAYMENT_METHODS,isPaymentMethod,validMethodForPlan}=ctx.exports;
assert.equal(new Set(PAYMENT_METHODS.map(m=>m.id)).size,9);
for(const {id} of PAYMENT_METHODS) {assert(isPaymentMethod(id));assert(validMethodForPlan('PRO',id));assert(!validMethodForPlan('STARTER',id));}
for(const invalid of [null,undefined,'unknown',{},'']) {assert(!isPaymentMethod(invalid));assert(!validMethodForPlan('GROWTH',invalid));}
assert(validMethodForPlan('STARTER',undefined));
assert(validMethodForPlan('STARTER',null));
const checkout=fs.readFileSync('app/dashboard/subscription/checkout/page.tsx','utf8');
const component=fs.readFileSync('components/dashboard/SubscriptionPaymentMethods.tsx','utf8');
const route=fs.readFileSync('app/api/subscription/change/route.ts','utf8');
assert(checkout.includes('(!cancel&&!paymentMethod)'));
assert(checkout.includes('...(cancel ? {} : {paymentMethod})'));
assert.equal((component.match(/<input readOnly/g)||[]).length,4);
assert(route.includes('validMethodForPlan(body.planId, body.paymentMethod)'));
assert(route.includes("key !== 'planId' && key !== 'paymentMethod'"));
console.log('PASS: payment method validation, cancellation exemption, read-only card fields and credential rejection.');
