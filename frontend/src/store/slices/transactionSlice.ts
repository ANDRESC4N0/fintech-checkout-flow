import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | null;

export interface TransactionState {
  transactionId: string | null;
  deliveryId: string | null;
  status: TransactionStatus;
  isProcessing: boolean;
  error: string | null;
}

export const initialTransactionState: TransactionState = {
  transactionId: null,
  deliveryId: null,
  status: null,
  isProcessing: false,
  error: null,
};

const transactionSlice = createSlice({
  name: 'transaction',
  initialState: initialTransactionState,
  reducers: {
    paymentStarted(state) {
      state.isProcessing = true;
      state.error = null;
    },
    paymentSucceeded(
      state,
      action: PayloadAction<{
        transactionId: string;
        status: TransactionStatus;
        deliveryId: string | null;
      }>,
    ) {
      state.isProcessing = false;
      state.transactionId = action.payload.transactionId;
      state.status = action.payload.status;
      state.deliveryId = action.payload.deliveryId;
    },
    paymentFailed(state, action: PayloadAction<string>) {
      state.isProcessing = false;
      state.error = action.payload;
    },
    setTransactionStatus(state, action: PayloadAction<TransactionStatus>) {
      state.status = action.payload;
    },
    resetTransaction() {
      return initialTransactionState;
    },
  },
});

export const {
  paymentStarted,
  paymentSucceeded,
  paymentFailed,
  setTransactionStatus,
  resetTransaction,
} = transactionSlice.actions;
export default transactionSlice.reducer;
