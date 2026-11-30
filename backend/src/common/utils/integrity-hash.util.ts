import { createHash } from 'crypto';

export function calculateIntegrityHash(
  reference: string,
  amountInCents: number,
  currency: string,
  secret: string,
): string {
  const payload = `${reference}${amountInCents}${currency}${secret}`;
  return createHash('sha256').update(payload).digest('hex');
}
