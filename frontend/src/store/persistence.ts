import type { ProductState } from './slices/productSlice';
import type { CheckoutState } from './slices/checkoutSlice';
import type { TransactionState } from './slices/transactionSlice';
import type { CheckoutStep } from './slices/uiSlice';

const STORAGE_KEY = 'checkout-flow-state';

export interface PersistedState {
  product: ProductState;
  checkout: CheckoutState;
  transaction: TransactionState;
  ui: { currentStep: CheckoutStep };
}

// Only these fields ever get persisted. Card data (number/cvc/expiry) never enters
// Redux state in the first place, so there is nothing to accidentally leak here.
export function persistState(state: PersistedState): void {
  try {
    const toPersist: PersistedState = {
      product: state.product,
      checkout: state.checkout,
      transaction: state.transaction,
      ui: { currentStep: state.ui.currentStep },
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
  } catch {
    // localStorage can be unavailable (private browsing, quota exceeded) — non-critical, ignore.
  }
}

export function loadPersistedState(): Partial<PersistedState> | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    return JSON.parse(raw) as PersistedState;
  } catch {
    return undefined;
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
