import { configureStore } from '@reduxjs/toolkit';
import productReducer, { initialProductState } from './slices/productSlice';
import checkoutReducer, { initialCheckoutState } from './slices/checkoutSlice';
import transactionReducer, { initialTransactionState } from './slices/transactionSlice';
import uiReducer, { initialUiState } from './slices/uiSlice';
import { loadPersistedState, persistState } from './persistence';

const persisted = loadPersistedState();

export const store = configureStore({
  reducer: {
    product: productReducer,
    checkout: checkoutReducer,
    transaction: transactionReducer,
    ui: uiReducer,
  },
  preloadedState: {
    product: persisted?.product ?? initialProductState,
    checkout: persisted?.checkout ?? initialCheckoutState,
    transaction: persisted?.transaction ?? initialTransactionState,
    ui: {
      ...initialUiState,
      currentStep: persisted?.ui?.currentStep ?? initialUiState.currentStep,
    },
  },
});

store.subscribe(() => {
  persistState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
