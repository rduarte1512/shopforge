// The no-charge checkout only accepts a method identifier, never payment credentials.
export const PAYMENT_METHODS = [
  { id: 'card', name: 'Cartão de crédito ou débito', description: 'Visa, Mastercard e American Express', mark: 'CARD' },
  { id: 'paypal', name: 'PayPal', description: 'Carteira digital internacional', mark: 'PayPal' },
  { id: 'apple_pay', name: 'Apple Pay', description: 'Dispositivos Apple compatíveis', mark: 'Apple Pay' },
  { id: 'google_pay', name: 'Google Pay', description: 'Carteira Google em dispositivos compatíveis', mark: 'G Pay' },
  { id: 'revolut_pay', name: 'Revolut Pay', description: 'Conta Revolut', mark: 'Revolut' },
  { id: 'sepa', name: 'Débito direto SEPA', description: 'Contas bancárias na zona SEPA', mark: 'SEPA' },
  { id: 'mbway', name: 'MB WAY', description: 'Portugal', mark: 'MB WAY' },
  { id: 'multibanco', name: 'Multibanco', description: 'Referência de pagamento em Portugal', mark: 'MB' },
  { id: 'pix', name: 'Pix', description: 'Pagamentos instantâneos no Brasil', mark: 'Pix' },
] as const;
export type PaymentMethod = typeof PAYMENT_METHODS[number]['id'];
export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === 'string' && PAYMENT_METHODS.some(method => method.id === value);
}
export function validMethodForPlan(plan: string, method: unknown): boolean {
  return plan === 'STARTER' ? method === undefined || method === null : isPaymentMethod(method);
}

// Public sandbox fixtures only. No real card number can complete the simulation.
export const TEST_CARDS = [
 {number:'4242424242424242',brand:'VISA',codeLength:3},
 {number:'5555555555554444',brand:'MASTERCARD',codeLength:3},
 {number:'378282246310005',brand:'AMEX',codeLength:4},
] as const;
export type TestCard = { holder:string; number:string; expiry:string; code:string };
export const EMPTY_TEST_CARD:TestCard = {holder:'',number:'',expiry:'',code:''};
export function testCardPrefix(number:string) {
 return /^\d{0,16}$/.test(number) && TEST_CARDS.some(card=>card.number.startsWith(number));
}
export function formatTestNumber(number:string) {
 return number.startsWith('37')?[number.slice(0,4),number.slice(4,10),number.slice(10,15)].filter(Boolean).join(' '):(number.match(/\d{1,4}/g)||[]).join(' ');
}
export function validTestCard(card:TestCard,now=new Date()) {
 const fixture=TEST_CARDS.find(item=>item.number===card.number);
 const expiry=/^(0[1-9]|1[0-2])\/(\d{2})$/.exec(card.expiry);
 if(!fixture||!expiry||card.holder.trim().length<3||!new RegExp('^\\d{'+fixture.codeLength+'}$').test(card.code))return false;
 const month=Number(expiry[1]),year=2000+Number(expiry[2]);
 return year>now.getFullYear()||(year===now.getFullYear()&&month>=now.getMonth()+1);
}

// Illustrative pricing for mainland Portugal only; no actual VAT or charge is collected.
export const SIMULATED_VAT_PERCENT = 23;
export function simulatedSubscriptionTotals(monthlyPrice:number,yearly:boolean) {
 const subtotalCents = Math.round(monthlyPrice * 100 * (yearly ? 12 * 0.8 : 1));
 const vatCents = Math.round(subtotalCents * SIMULATED_VAT_PERCENT / 100);
 return {subtotalCents,vatCents,totalCents:subtotalCents+vatCents};
}
