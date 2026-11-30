import { isValidCvv } from './cvv';

describe('isValidCvv', () => {
  it('accepts 3 digits', () => {
    expect(isValidCvv('123')).toBe(true);
  });

  it('accepts 4 digits', () => {
    expect(isValidCvv('1234')).toBe(true);
  });

  it('rejects fewer than 3 digits', () => {
    expect(isValidCvv('12')).toBe(false);
  });

  it('rejects more than 4 digits', () => {
    expect(isValidCvv('12345')).toBe(false);
  });

  it('rejects non-digit characters', () => {
    expect(isValidCvv('12a')).toBe(false);
  });
});
