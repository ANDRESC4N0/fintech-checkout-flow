import reducer, {
  initialUiState,
  setStep,
  setLoading,
  setError,
  openModal,
  closeModal,
  resetUi,
} from './uiSlice';

describe('uiSlice', () => {
  it('returns the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialUiState);
  });

  it('setStep updates the current step', () => {
    const state = reducer(initialUiState, setStep(3));
    expect(state.currentStep).toBe(3);
  });

  it('setLoading toggles the loading flag', () => {
    expect(reducer(initialUiState, setLoading(true)).isLoading).toBe(true);
    expect(reducer({ ...initialUiState, isLoading: true }, setLoading(false)).isLoading).toBe(
      false,
    );
  });

  it('setError stores or clears the error message', () => {
    expect(reducer(initialUiState, setError('boom')).error).toBe('boom');
    expect(reducer({ ...initialUiState, error: 'boom' }, setError(null)).error).toBeNull();
  });

  it('openModal and closeModal toggle isModalOpen', () => {
    expect(reducer(initialUiState, openModal()).isModalOpen).toBe(true);
    expect(reducer({ ...initialUiState, isModalOpen: true }, closeModal()).isModalOpen).toBe(false);
  });

  it('resetUi restores the initial state', () => {
    const dirty = reducer(initialUiState, setStep(4));
    expect(reducer(dirty, resetUi())).toEqual(initialUiState);
  });
});
