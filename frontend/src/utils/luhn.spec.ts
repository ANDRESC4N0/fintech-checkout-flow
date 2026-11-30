import { isValidLuhn } from './luhn';

describe('isValidLuhn', () => {
  it('accepts a well-known valid test card number', () => {
    expect(isValidLuhn('4242424242424242')).toBe(true);
  });

  it('accepts the same number with spaces', () => {
    expect(isValidLuhn('4242 4242 4242 4242')).toBe(true);
  });

  it('accepts a valid number whose doubled digits exceed 9', () => {
    expect(isValidLuhn('5555555555554444')).toBe(true);
  });

  it('rejects a number that fails the checksum', () => {
    expect(isValidLuhn('4242424242424241')).toBe(false);
  });

  it('rejects numbers shorter than 13 digits', () => {
    expect(isValidLuhn('42424242')).toBe(false);
  });

  it('rejects numbers longer than 19 digits', () => {
    expect(isValidLuhn('42424242424242424242')).toBe(false);
  });
});
