import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CardBrand } from '../../utils/cardBrand';

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  department?: string;
}

export interface CheckoutAmounts {
  unitPrice: number;
  quantity: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
}

export interface CheckoutState {
  customerId: string | null;
  customer: CustomerInfo | null;
  quantity: number;
  amounts: CheckoutAmounts | null;
  cardLastFour: string | null;
  cardBrand: CardBrand | null;
}

export const initialCheckoutState: CheckoutState = {
  customerId: null,
  customer: null,
  quantity: 1,
  amounts: null,
  cardLastFour: null,
  cardBrand: null,
};

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: initialCheckoutState,
  reducers: {
    setQuantity(state, action: PayloadAction<number>) {
      state.quantity = action.payload;
    },
    setCustomer(state, action: PayloadAction<{ customerId: string; customer: CustomerInfo }>) {
      state.customerId = action.payload.customerId;
      state.customer = action.payload.customer;
    },
    setAmounts(state, action: PayloadAction<CheckoutAmounts>) {
      state.amounts = action.payload;
    },
    // Only the safe, non-sensitive bits derived from the card are ever stored —
    // the full card number/cvc/expiry never enter Redux state.
    setCardSummary(state, action: PayloadAction<{ lastFour: string; brand: CardBrand }>) {
      state.cardLastFour = action.payload.lastFour;
      state.cardBrand = action.payload.brand;
    },
    resetCheckout() {
      return initialCheckoutState;
    },
  },
});

export const { setQuantity, setCustomer, setAmounts, setCardSummary, resetCheckout } =
  checkoutSlice.actions;
export default checkoutSlice.reducer;
