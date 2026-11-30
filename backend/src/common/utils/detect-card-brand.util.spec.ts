import { detectCardBrand } from './detect-card-brand.util';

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
    expect(detectCardBrand('5600000000000000')).toBe('UNKNOWN');
  });
});
