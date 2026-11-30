import { formatPrice } from './currency';

describe('formatPrice', () => {
  it('converts centavos to a formatted COP amount', () => {
    expect(formatPrice(25990000)).toContain('259.900');
  });

  it('handles zero', () => {
    expect(formatPrice(0)).toContain('0');
  });
});
