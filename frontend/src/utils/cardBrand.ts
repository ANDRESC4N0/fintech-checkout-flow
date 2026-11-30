export type CardBrand = 'VISA' | 'MASTERCARD' | 'UNKNOWN';

export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = cardNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) {
    return 'VISA';
  }
  if (/^5[1-5]/.test(digits)) {
    return 'MASTERCARD';
  }
  return 'UNKNOWN';
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  return (digits.match(/.{1,4}/g) ?? []).join(' ');
}
