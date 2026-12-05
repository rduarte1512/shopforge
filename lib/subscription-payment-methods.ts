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
