import { clampQuantity } from './quantity';

describe('clampQuantity', () => {
  it('returns the value when it is within range', () => {
    expect(clampQuantity(3, 10)).toBe(3);
  });

  it('clamps to the minimum of 1', () => {
    expect(clampQuantity(0, 10)).toBe(1);
    expect(clampQuantity(-5, 10)).toBe(1);
  });

  it('clamps to the stock as the maximum', () => {
    expect(clampQuantity(99, 5)).toBe(5);
  });

  it('allows a maximum of 1 when stock is 0', () => {
    expect(clampQuantity(5, 0)).toBe(1);
  });

  it('falls back to 1 for NaN input', () => {
    expect(clampQuantity(Number.NaN, 10)).toBe(1);
  });
});
