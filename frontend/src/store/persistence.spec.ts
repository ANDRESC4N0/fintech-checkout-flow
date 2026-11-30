import {
  persistState,
  loadPersistedState,
  clearPersistedState,
  type PersistedState,
} from './persistence';
import { initialProductState } from './slices/productSlice';
import { initialCheckoutState } from './slices/checkoutSlice';
import { initialTransactionState } from './slices/transactionSlice';
import { initialUiState } from './slices/uiSlice';

function buildState(overrides: Partial<PersistedState> = {}): PersistedState {
  return {
    product: initialProductState,
    checkout: initialCheckoutState,
    transaction: initialTransactionState,
    ui: { currentStep: initialUiState.currentStep },
    ...overrides,
  };
}

describe('persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loadPersistedState returns undefined when nothing was stored', () => {
    expect(loadPersistedState()).toBeUndefined();
  });

  it('persists and reloads product/checkout/transaction state and only the current step from ui', () => {
    const state = buildState({
      checkout: { ...initialCheckoutState, quantity: 3 },
      ui: { currentStep: 3 },
    });

    persistState(state);
    const loaded = loadPersistedState();

    expect(loaded?.checkout?.quantity).toBe(3);
    expect(loaded?.ui?.currentStep).toBe(3);
  });

  it('never persists card data, because checkout state cannot hold it', () => {
    const state = buildState({
      checkout: { ...initialCheckoutState, cardLastFour: '4242', cardBrand: 'VISA' },
    });

    persistState(state);

    const raw = window.localStorage.getItem('checkout-flow-state') ?? '';
    expect(raw).not.toMatch(/\b\d{13,19}\b/);
    expect(raw).not.toContain('cvc');
  });

  it('does not persist ephemeral ui flags like isLoading/error/isModalOpen', () => {
    const state = buildState({
      ui: { currentStep: 2 },
    });
    // Simulate a RootState-shaped object with extra ephemeral ui fields.
    (state.ui as unknown as Record<string, unknown>).isLoading = true;
    (state.ui as unknown as Record<string, unknown>).error = 'boom';

    persistState(state);

    const raw = window.localStorage.getItem('checkout-flow-state') ?? '';
    expect(raw).not.toContain('isLoading');
    expect(raw).not.toContain('boom');
  });

  it('clearPersistedState removes the stored snapshot', () => {
    persistState(buildState());
    clearPersistedState();
    expect(window.localStorage.getItem('checkout-flow-state')).toBeNull();
  });

  it('loadPersistedState returns undefined when the stored value is corrupted', () => {
    window.localStorage.setItem('checkout-flow-state', '{not valid json');
    expect(loadPersistedState()).toBeUndefined();
  });
});
