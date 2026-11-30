import { formatExpiry, isExpiryValid } from './cardExpiry';

describe('formatExpiry', () => {
  it('inserts a slash after the month', () => {
    expect(formatExpiry('1229')).toBe('12/29');
  });

  it('returns raw digits while under 3 characters', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('12')).toBe('12');
  });

  it('strips non-digit characters and truncates to 4 digits', () => {
    expect(formatExpiry('12/2999')).toBe('12/29');
  });
});

describe('isExpiryValid', () => {
  const now = new Date(2026, 5, 15); // June 2026

  it('rejects a malformed value', () => {
    expect(isExpiryValid('1229', now)).toBe(false);
    expect(isExpiryValid('13/29', now)).toBe(false);
    expect(isExpiryValid('00/29', now)).toBe(false);
  });

  it('rejects a date in the past', () => {
    expect(isExpiryValid('05/26', now)).toBe(false);
    expect(isExpiryValid('12/25', now)).toBe(false);
  });

  it('accepts the current month/year', () => {
    expect(isExpiryValid('06/26', now)).toBe(true);
  });

  it('accepts a future date', () => {
    expect(isExpiryValid('07/26', now)).toBe(true);
    expect(isExpiryValid('01/30', now)).toBe(true);
  });
});
