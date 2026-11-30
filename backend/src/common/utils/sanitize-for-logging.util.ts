const SENSITIVE_KEYS = new Set([
  'number',
  'cvc',
  'cvv',
  'cardholder',
  'card_holder',
  'expmonth',
  'exp_month',
  'expyear',
  'exp_year',
]);

export function sanitizeForLogging(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeForLogging);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [
        key,
        SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : sanitizeForLogging(entryValue),
      ]),
    );
  }
  return value;
}
