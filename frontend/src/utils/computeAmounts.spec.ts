import { computeAmounts } from './computeAmounts';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from './fees';

describe('computeAmounts', () => {
  it('computes subtotal and total including both fixed fees', () => {
    const result = computeAmounts(25990000, 2);

    expect(result).toEqual({
      unitPrice: 25990000,
      quantity: 2,
      subtotal: 51980000,
      baseFee: BASE_FEE_CENTS,
      deliveryFee: DELIVERY_FEE_CENTS,
      totalAmount: 51980000 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
    });
  });

  it('handles a quantity of 1', () => {
    const result = computeAmounts(10000, 1);
    expect(result.subtotal).toBe(10000);
    expect(result.totalAmount).toBe(10000 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS);
  });
});
