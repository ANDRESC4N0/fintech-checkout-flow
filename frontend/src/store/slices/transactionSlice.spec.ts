import reducer, {
  initialTransactionState,
  paymentStarted,
  paymentSucceeded,
  paymentFailed,
  setTransactionStatus,
  resetTransaction,
} from './transactionSlice';

describe('transactionSlice', () => {
  it('returns the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialTransactionState);
  });

  it('paymentStarted sets isProcessing and clears the error', () => {
    const state = reducer(
      { ...initialTransactionState, error: 'previous error' },
      paymentStarted(),
    );
    expect(state.isProcessing).toBe(true);
    expect(state.error).toBeNull();
  });

  it('paymentSucceeded stores the transaction result and stops processing', () => {
    const started = reducer(initialTransactionState, paymentStarted());
    const state = reducer(
      started,
      paymentSucceeded({ transactionId: 'txn-1', status: 'APPROVED', deliveryId: 'deliv-1' }),
    );
    expect(state.isProcessing).toBe(false);
    expect(state.transactionId).toBe('txn-1');
    expect(state.status).toBe('APPROVED');
    expect(state.deliveryId).toBe('deliv-1');
  });

  it('paymentFailed stores the error and stops processing', () => {
    const started = reducer(initialTransactionState, paymentStarted());
    const state = reducer(started, paymentFailed('gateway error'));
    expect(state.isProcessing).toBe(false);
    expect(state.error).toBe('gateway error');
  });

  it('setTransactionStatus updates just the status', () => {
    const state = reducer(initialTransactionState, setTransactionStatus('DECLINED'));
    expect(state.status).toBe('DECLINED');
  });

  it('resetTransaction restores the initial state', () => {
    const dirty = reducer(initialTransactionState, setTransactionStatus('ERROR'));
    expect(reducer(dirty, resetTransaction())).toEqual(initialTransactionState);
  });
});
