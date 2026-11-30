import { sanitizeForLogging } from './sanitize-for-logging.util';

describe('sanitizeForLogging', () => {
  it('redacts known card fields at the top level', () => {
    const result = sanitizeForLogging({
      number: '4242424242424242',
      cvc: '123',
      expMonth: '12',
      expYear: '29',
      cardHolder: 'Juana Pérez',
    });

    expect(result).toEqual({
      number: '[REDACTED]',
      cvc: '[REDACTED]',
      expMonth: '[REDACTED]',
      expYear: '[REDACTED]',
      cardHolder: '[REDACTED]',
    });
  });

  it('redacts card fields nested inside other objects', () => {
    const result = sanitizeForLogging({
      customerId: 'cust-1',
      card: { number: '4242424242424242', cvc: '123' },
    });

    expect(result).toEqual({
      customerId: 'cust-1',
      card: { number: '[REDACTED]', cvc: '[REDACTED]' },
    });
  });

  it('redacts card fields inside arrays', () => {
    const result = sanitizeForLogging([{ cvc: '123' }, { safe: 'ok' }]);

    expect(result).toEqual([{ cvc: '[REDACTED]' }, { safe: 'ok' }]);
  });

  it('leaves non-sensitive fields and primitives untouched', () => {
    expect(sanitizeForLogging({ email: 'x@example.com', quantity: 2 })).toEqual({
      email: 'x@example.com',
      quantity: 2,
    });
    expect(sanitizeForLogging('plain string')).toBe('plain string');
    expect(sanitizeForLogging(null)).toBeNull();
    expect(sanitizeForLogging(undefined)).toBeUndefined();
  });
});
