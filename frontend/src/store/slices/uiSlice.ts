import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type CheckoutStep = 1 | 2 | 3 | 4 | 5;

export interface UiState {
  currentStep: CheckoutStep;
  isLoading: boolean;
  error: string | null;
  isModalOpen: boolean;
}

export const initialUiState: UiState = {
  currentStep: 1,
  isLoading: false,
  error: null,
  isModalOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: initialUiState,
  reducers: {
    setStep(state, action: PayloadAction<CheckoutStep>) {
      state.currentStep = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    openModal(state) {
      state.isModalOpen = true;
    },
    closeModal(state) {
      state.isModalOpen = false;
    },
    resetUi() {
      return initialUiState;
    },
  },
});

export const { setStep, setLoading, setError, openModal, closeModal, resetUi } = uiSlice.actions;
export default uiSlice.reducer;
