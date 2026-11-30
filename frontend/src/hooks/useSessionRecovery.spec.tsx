import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import transactionReducer from '../store/slices/transactionSlice';
import { fetchTransactionById } from '../services/transactionsService';
import { useSessionRecovery } from './useSessionRecovery';

jest.mock('../services/transactionsService');

const mockedFetchTransactionById = fetchTransactionById as jest.Mock;

function renderWithStore(preloadedTransaction: Record<string, unknown>) {
  const store = configureStore({
    reducer: { transaction: transactionReducer },
    preloadedState: {
      transaction: {
        ...transactionReducer(undefined, { type: '@@INIT' }),
        ...preloadedTransaction,
      },
    },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const hook = renderHook(() => useSessionRecovery(), { wrapper });
  return { ...hook, store };
}

describe('useSessionRecovery', () => {
  beforeEach(() => {
    mockedFetchTransactionById.mockReset();
  });

  it('does nothing when there is no pending transaction', async () => {
    renderWithStore({ status: 'APPROVED', transactionId: 'txn-1' });

    await waitFor(() => expect(mockedFetchTransactionById).not.toHaveBeenCalled());
  });

  it('does nothing when status is PENDING but there is no transaction id', async () => {
    renderWithStore({ status: 'PENDING', transactionId: null });

    await waitFor(() => expect(mockedFetchTransactionById).not.toHaveBeenCalled());
  });

  it('queries the backend and updates the status when a PENDING transaction is restored', async () => {
    mockedFetchTransactionById.mockResolvedValue({ id: 'txn-1', status: 'APPROVED' });
    const { store } = renderWithStore({ status: 'PENDING', transactionId: 'txn-1' });

    await waitFor(() => expect(store.getState().transaction.status).toBe('APPROVED'));
    expect(mockedFetchTransactionById).toHaveBeenCalledWith('txn-1');
  });

  it('keeps the persisted status when the backend is unreachable', async () => {
    mockedFetchTransactionById.mockRejectedValue(new Error('network down'));
    const { store } = renderWithStore({ status: 'PENDING', transactionId: 'txn-1' });

    await waitFor(() => expect(mockedFetchTransactionById).toHaveBeenCalled());
    expect(store.getState().transaction.status).toBe('PENDING');
  });

  it('only checks once even if the hook re-renders', async () => {
    mockedFetchTransactionById.mockResolvedValue({ id: 'txn-1', status: 'APPROVED' });
    const { rerender } = renderWithStore({ status: 'PENDING', transactionId: 'txn-1' });

    await waitFor(() => expect(mockedFetchTransactionById).toHaveBeenCalledTimes(1));

    rerender();
    rerender();

    expect(mockedFetchTransactionById).toHaveBeenCalledTimes(1);
  });
});
