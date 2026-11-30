import { detectCardBrand, formatCardNumber } from './cardBrand';

describe('detectCardBrand', () => {
  it('detects VISA for numbers starting with 4', () => {
    expect(detectCardBrand('4242424242424242')).toBe('VISA');
  });

  it('detects MASTERCARD for numbers starting with 51-55', () => {
    expect(detectCardBrand('5100000000000000')).toBe('MASTERCARD');
    expect(detectCardBrand('5500000000000000')).toBe('MASTERCARD');
  });

  it('returns UNKNOWN for anything else', () => {
    expect(detectCardBrand('6011000000000000')).toBe('UNKNOWN');
    expect(detectCardBrand('')).toBe('UNKNOWN');
  });
});

describe('formatCardNumber', () => {
  it('groups digits in blocks of 4', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('strips non-digit characters first', () => {
    expect(formatCardNumber('4242-4242 4242.4242')).toBe('4242 4242 4242 4242');
  });

  it('truncates beyond 19 digits', () => {
    expect(formatCardNumber('42424242424242424242')).toBe('4242 4242 4242 4242 424');
  });
});
