import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
}

export interface ProductState {
  selectedProduct: Product | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

export const initialProductState: ProductState = {
  selectedProduct: null,
  status: 'idle',
  error: null,
};

const productSlice = createSlice({
  name: 'product',
  initialState: initialProductState,
  reducers: {
    fetchProductStart(state) {
      state.status = 'loading';
      state.error = null;
    },
    fetchProductSucceeded(state, action: PayloadAction<Product>) {
      state.status = 'succeeded';
      state.selectedProduct = action.payload;
    },
    fetchProductFailed(state, action: PayloadAction<string>) {
      state.status = 'failed';
      state.error = action.payload;
    },
    updateStock(state, action: PayloadAction<number>) {
      if (state.selectedProduct) {
        state.selectedProduct.stock = action.payload;
      }
    },
    clearProduct() {
      return initialProductState;
    },
  },
});

export const {
  fetchProductStart,
  fetchProductSucceeded,
  fetchProductFailed,
  updateStock,
  clearProduct,
} = productSlice.actions;
export default productSlice.reducer;
