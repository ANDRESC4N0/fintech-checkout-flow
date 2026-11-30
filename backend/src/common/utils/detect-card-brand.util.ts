export function detectCardBrand(cardNumber: string): 'VISA' | 'MASTERCARD' | 'UNKNOWN' {
  if (/^4/.test(cardNumber)) {
    return 'VISA';
  }
  if (/^5[1-5]/.test(cardNumber)) {
    return 'MASTERCARD';
  }
  return 'UNKNOWN';
}
