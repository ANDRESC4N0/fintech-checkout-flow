import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from './fees';

export interface AmountsBreakdown {
  unitPrice: number;
  quantity: number;
  subtotal: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
}

export function computeAmounts(unitPrice: number, quantity: number): AmountsBreakdown {
  const subtotal = unitPrice * quantity;
  return {
    unitPrice,
    quantity,
    subtotal,
    baseFee: BASE_FEE_CENTS,
    deliveryFee: DELIVERY_FEE_CENTS,
    totalAmount: subtotal + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
  };
}
