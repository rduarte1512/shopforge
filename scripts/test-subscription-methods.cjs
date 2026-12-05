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
assert(checkout.includes('(!cancel&&(!paymentMethod||!cardReady))'));
assert(checkout.includes('...(cancel ? {} : {paymentMethod})'));
assert(component.includes('onChange={event=>changeNumber(event.target.value)}'));
assert(component.includes('testCardPrefix(digits)'));
assert(component.includes('Ambiente de simulação'));
assert(!checkout.includes('JSON.stringify({planId:plan.id, testCard'));
const {TEST_CARDS,testCardPrefix,validTestCard,formatTestNumber}=ctx.exports;
assert(testCardPrefix('4242'));
assert(!testCardPrefix('4111111111111111'));
assert(!testCardPrefix('4242424242424243'));
assert.equal(formatTestNumber('4242424242424242'),'4242 4242 4242 4242');
assert.equal(formatTestNumber('378282246310005'),'3782 822463 10005');
const now=new Date('2026-12-05T00:00:00Z');
for(const fixture of TEST_CARDS){
 const card={holder:'Cliente Teste',number:fixture.number,expiry:'12/30',code:'1'.repeat(fixture.codeLength)};
 assert(validTestCard(card,now));
 assert(!validTestCard({...card,number:'4111111111111111'},now));
 assert(!validTestCard({...card,expiry:'01/20'},now));
 assert(!validTestCard({...card,expiry:'13/30'},now));
 assert(!validTestCard({...card,code:''},now));
 assert(!validTestCard({...card,holder:''},now));
}
assert(route.includes('validMethodForPlan(body.planId, body.paymentMethod)'));
assert(route.includes("key !== 'planId' && key !== 'paymentMethod'"));
console.log('PASS: payment method validation, cancellation exemption, editable test-card validation and credential rejection.');
