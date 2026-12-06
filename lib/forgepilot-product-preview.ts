import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

export const productCopySchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1600),
  recommendation: z.string().trim().min(1).max(400),
}).strict().refine(copy => !/<\s*\/?\s*[a-z!]/i.test([copy.title, copy.description, copy.recommendation].join('\n')), {
  message: 'A proposta deve conter apenas texto simples.',
});

const previewSchema = z.object({
  storeId: z.uuid(),
  productId: z.uuid(),
  userId: z.string().min(1).max(255),
  expiresAt: z.number().int(),
  beforeVersion: z.string().regex(/^[a-f0-9]{64}$/),
  after: productCopySchema,
});
export type SignedProductPreview = z.infer<typeof previewSchema>;

export function productCopyVersion(name: string, description: string | null) {
  return createHash('sha256').update(JSON.stringify([name, description])).digest('hex');
}

function signature(payload: string, key: string) {
  return createHmac('sha256', key).update('shopforge:product-copy:v1.').update(payload).digest();
}

export function signProductPreview(preview: SignedProductPreview, key: string) {
  if (!key) throw Error('A confirmação do ForgePilot não está configurada.');
  const payload = Buffer.from(JSON.stringify(preview)).toString('base64url');
  return payload + '.' + signature(payload, key).toString('base64url');
}

export function readProductPreview(value: string, key: string, now = Date.now()): SignedProductPreview {
  if (!key || typeof value !== 'string' || value.length > 12000 || !/^[\w-]+\.[\w-]{43}$/.test(value)) {
    throw Error('Pré-visualização inválida. Gera uma nova proposta.');
  }
  const [payload, encoded] = value.split('.');
  const actual = Buffer.from(encoded, 'base64url');
  const expected = signature(payload, key);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw Error('Pré-visualização inválida. Gera uma nova proposta.');
  }
  const preview = previewSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')));
  if (preview.expiresAt <= now) throw Error('A proposta expirou. Gera uma nova antes de aplicar.');
  return preview;
}
