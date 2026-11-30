import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import checkoutReducer from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import { upsertCustomer } from '../services/customersService';
import { useCheckoutFlow } from './useCheckoutFlow';

jest.mock('../services/customersService');

const mockedUpsertCustomer = upsertCustomer as jest.Mock;

function renderWithStore() {
  const store = configureStore({
    reducer: { checkout: checkoutReducer, ui: uiReducer },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const hook = renderHook(() => useCheckoutFlow(), { wrapper });
  return { ...hook, store };
}

const shipping = {
  fullName: 'Juana Pérez',
  email: 'juana@example.com',
  address: 'Calle 123',
  city: 'Bogotá',
};

const card = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Juana Pérez',
};

describe('useCheckoutFlow', () => {
  beforeEach(() => {
    mockedUpsertCustomer.mockReset();
  });

  it('upserts the customer, stores only the card summary in redux, and advances to step 3', async () => {
    mockedUpsertCustomer.mockResolvedValue({ id: 'cust-1', ...shipping });
    const { result, store } = renderWithStore();

    await act(async () => {
      await result.current.submitCardStep({ card, shipping });
    });

    const state = store.getState();
    expect(state.checkout.customerId).toBe('cust-1');
    expect(state.checkout.cardLastFour).toBe('4242');
    expect(state.checkout.cardBrand).toBe('VISA');
    expect(state.ui.currentStep).toBe(3);
    expect(JSON.stringify(state)).not.toContain('4242424242424242');
    expect(result.current.cardData).toEqual(card);
  });

  it('exposes isSubmitting while the request is in flight', async () => {
    let resolvePromise: (value: unknown) => void = () => {};
    mockedUpsertCustomer.mockReturnValue(
      new Promise((resolve) => {
        resolvePromise = resolve;
      }),
    );
    const { result } = renderWithStore();

    act(() => {
      void result.current.submitCardStep({ card, shipping });
    });

    await waitFor(() => expect(result.current.isSubmitting).toBe(true));

    await act(async () => {
      resolvePromise({ id: 'cust-1', ...shipping });
    });

    await waitFor(() => expect(result.current.isSubmitting).toBe(false));
  });

  it('exposes an error message when the customer upsert fails', async () => {
    mockedUpsertCustomer.mockRejectedValue(new Error('network down'));
    const { result } = renderWithStore();

    await act(async () => {
      await result.current.submitCardStep({ card, shipping });
    });

    expect(result.current.submitError).toBe('network down');
    expect(result.current.cardData).toBeNull();
  });

  it('falls back to a generic message when the rejection is not an Error', async () => {
    mockedUpsertCustomer.mockRejectedValue('some string rejection');
    const { result } = renderWithStore();

    await act(async () => {
      await result.current.submitCardStep({ card, shipping });
    });

    expect(result.current.submitError).toBe('No se pudo guardar el cliente');
  });

  it('closeCheckout closes the modal and clears the in-memory card data', async () => {
    mockedUpsertCustomer.mockResolvedValue({ id: 'cust-1', ...shipping });
    const { result, store } = renderWithStore();

    await act(async () => {
      await result.current.submitCardStep({ card, shipping });
    });
    expect(result.current.cardData).not.toBeNull();

    act(() => {
      result.current.closeCheckout();
    });

    expect(result.current.cardData).toBeNull();
    expect(store.getState().ui.isModalOpen).toBe(false);
  });
});
