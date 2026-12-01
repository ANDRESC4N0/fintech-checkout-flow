import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import checkoutReducer from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import transactionReducer from '../store/slices/transactionSlice';
import { upsertCustomer } from '../services/customersService';
import { processPayment } from '../services/paymentsService';
import { tokenizeCard } from '../services/cardTokenizationService';
import { useCheckoutFlow } from './useCheckoutFlow';

jest.mock('../services/customersService');
jest.mock('../services/paymentsService');
jest.mock('../services/cardTokenizationService');

const mockedUpsertCustomer = upsertCustomer as jest.Mock;
const mockedProcessPayment = processPayment as jest.Mock;
const mockedTokenizeCard = tokenizeCard as jest.Mock;

function renderWithStore() {
  const store = configureStore({
    reducer: { checkout: checkoutReducer, ui: uiReducer, transaction: transactionReducer },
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

const cardToken = { token: 'tok_123', lastFour: '4242', brand: 'VISA' };

describe('useCheckoutFlow', () => {
  beforeEach(() => {
    mockedUpsertCustomer.mockReset();
    mockedProcessPayment.mockReset();
    mockedTokenizeCard.mockReset();
    mockedTokenizeCard.mockResolvedValue(cardToken);
  });

  it('tokenizes the card client-side, upserts the customer, stores only the card summary in redux, and advances to step 3', async () => {
    mockedUpsertCustomer.mockResolvedValue({ id: 'cust-1', ...shipping });
    const { result, store } = renderWithStore();

    await act(async () => {
      await result.current.submitCardStep({ card, shipping });
    });

    expect(mockedTokenizeCard).toHaveBeenCalledWith(card);
    const state = store.getState();
    expect(state.checkout.customerId).toBe('cust-1');
    expect(state.checkout.cardLastFour).toBe('4242');
    expect(state.checkout.cardBrand).toBe('VISA');
    expect(state.ui.currentStep).toBe(3);
    expect(JSON.stringify(state)).not.toContain('4242424242424242');
    expect(result.current.cardToken).toEqual(cardToken);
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
    expect(result.current.cardToken).toBeNull();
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
    expect(result.current.cardToken).not.toBeNull();

    act(() => {
      result.current.closeCheckout();
    });

    expect(result.current.cardToken).toBeNull();
    expect(store.getState().ui.currentStep).toBe(1);
  });

  describe('confirmPayment', () => {
    async function withSubmittedCard() {
      mockedUpsertCustomer.mockResolvedValue({ id: 'cust-1', ...shipping });
      const rendered = renderWithStore();
      await act(async () => {
        await rendered.result.current.submitCardStep({ card, shipping });
      });
      return rendered;
    }

    it('processes the payment, stores the result, advances to step 4, and clears the card', async () => {
      const { result, store } = await withSubmittedCard();
      mockedProcessPayment.mockResolvedValue({
        transactionId: 'txn-1',
        status: 'APPROVED',
        deliveryId: 'deliv-1',
      });

      await act(async () => {
        await result.current.confirmPayment('cust-1', 'prod-1', 2);
      });

      expect(mockedProcessPayment).toHaveBeenCalledWith({
        customerId: 'cust-1',
        productId: 'prod-1',
        quantity: 2,
        cardToken: cardToken.token,
        cardLastFour: cardToken.lastFour,
        cardBrand: cardToken.brand,
      });
      const state = store.getState();
      expect(state.transaction.transactionId).toBe('txn-1');
      expect(state.transaction.status).toBe('APPROVED');
      expect(state.transaction.deliveryId).toBe('deliv-1');
      expect(state.transaction.isProcessing).toBe(false);
      expect(state.ui.currentStep).toBe(4);
      expect(result.current.cardToken).toBeNull();
    });

    it('treats a DECLINED result as a successful HTTP call, not an error', async () => {
      const { result, store } = await withSubmittedCard();
      mockedProcessPayment.mockResolvedValue({
        transactionId: 'txn-1',
        status: 'DECLINED',
        deliveryId: null,
      });

      await act(async () => {
        await result.current.confirmPayment('cust-1', 'prod-1', 2);
      });

      expect(store.getState().transaction.status).toBe('DECLINED');
      expect(store.getState().transaction.error).toBeNull();
    });

    it('stores an error and does not advance the step when the request fails', async () => {
      const { result, store } = await withSubmittedCard();
      mockedProcessPayment.mockRejectedValue(new Error('gateway unreachable'));

      await act(async () => {
        await result.current.confirmPayment('cust-1', 'prod-1', 2);
      });

      const state = store.getState();
      expect(state.transaction.error).toBe('gateway unreachable');
      expect(state.ui.currentStep).toBe(3);
    });

    it('falls back to a generic message when the rejection is not an Error', async () => {
      const { result, store } = await withSubmittedCard();
      mockedProcessPayment.mockRejectedValue('some string rejection');

      await act(async () => {
        await result.current.confirmPayment('cust-1', 'prod-1', 2);
      });

      expect(store.getState().transaction.error).toBe('No se pudo procesar el pago');
    });

    it('does nothing when there is no in-memory card data', async () => {
      const { result } = renderWithStore();

      await act(async () => {
        await result.current.confirmPayment('cust-1', 'prod-1', 2);
      });

      expect(mockedProcessPayment).not.toHaveBeenCalled();
    });
  });

  it('goBackToCardStep moves the flow back to step 2', () => {
    const { result, store } = renderWithStore();

    act(() => {
      result.current.goBackToCardStep();
    });

    expect(store.getState().ui.currentStep).toBe(2);
  });

  it('retryPayment clears the transaction error/status and moves back to step 2', async () => {
    const { result, store } = await withSubmittedCardHelper();
    mockedProcessPayment.mockRejectedValue(new Error('declined'));
    await act(async () => {
      await result.current.confirmPayment('cust-1', 'prod-1', 2);
    });
    expect(store.getState().transaction.error).toBe('declined');

    act(() => {
      result.current.retryPayment();
    });

    const state = store.getState();
    expect(state.transaction.error).toBeNull();
    expect(state.ui.currentStep).toBe(2);
  });

  it('restartCheckout resets checkout and transaction state, closes the modal and goes to step 1', async () => {
    const { result, store } = await withSubmittedCardHelper();
    mockedProcessPayment.mockResolvedValue({
      transactionId: 'txn-1',
      status: 'APPROVED',
      deliveryId: 'deliv-1',
    });
    await act(async () => {
      await result.current.confirmPayment('cust-1', 'prod-1', 2);
    });

    act(() => {
      result.current.restartCheckout();
    });

    const state = store.getState();
    expect(state.checkout.customerId).toBeNull();
    expect(state.transaction.transactionId).toBeNull();
    expect(state.ui.currentStep).toBe(1);
    expect(result.current.cardToken).toBeNull();
  });

  async function withSubmittedCardHelper() {
    mockedUpsertCustomer.mockResolvedValue({ id: 'cust-1', ...shipping });
    const rendered = renderWithStore();
    await act(async () => {
      await rendered.result.current.submitCardStep({ card, shipping });
    });
    return rendered;
  }
});
