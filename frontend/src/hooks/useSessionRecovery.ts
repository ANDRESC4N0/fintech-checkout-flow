import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setTransactionStatus } from '../store/slices/transactionSlice';
import { fetchTransactionById } from '../services/transactionsService';

// Runs once per app load. If a PENDING transaction survived from a previous session
// (restored from localStorage), ask the backend for its up-to-date status instead of
// trusting a possibly-stale "PENDING" snapshot forever.
export function useSessionRecovery() {
  const dispatch = useAppDispatch();
  const { transactionId, status } = useAppSelector((state) => state.transaction);
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) {
      return;
    }
    hasChecked.current = true;

    if (status !== 'PENDING' || !transactionId) {
      return;
    }

    fetchTransactionById(transactionId)
      .then((transaction) => {
        dispatch(setTransactionStatus(transaction.status));
      })
      .catch(() => {
        // Backend unreachable right now — keep showing the persisted status.
      });
  }, [transactionId, status, dispatch]);
}
