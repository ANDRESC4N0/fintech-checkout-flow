import { createHash } from 'crypto';
import { calculateIntegrityHash } from './integrity-hash.util';

describe('calculateIntegrityHash', () => {
  it('matches a manually computed sha256 of the concatenated fields', () => {
    const expected = createHash('sha256')
      .update('TXN-1250000COPsecret123')
      .digest('hex');

    const result = calculateIntegrityHash('TXN-1', 250000, 'COP', 'secret123');

    expect(result).toBe(expected);
  });

  it('produces a different hash when the amount changes', () => {
    const a = calculateIntegrityHash('TXN-1', 250000, 'COP', 'secret123');
    const b = calculateIntegrityHash('TXN-1', 250001, 'COP', 'secret123');

    expect(a).not.toBe(b);
  });

  it('produces a different hash when the secret changes', () => {
    const a = calculateIntegrityHash('TXN-1', 250000, 'COP', 'secret123');
    const b = calculateIntegrityHash('TXN-1', 250000, 'COP', 'other-secret');

    expect(a).not.toBe(b);
  });
});
