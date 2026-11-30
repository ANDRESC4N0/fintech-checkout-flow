import reducer, {
  initialProductState,
  fetchProductStart,
  fetchProductSucceeded,
  fetchProductFailed,
  updateStock,
  clearProduct,
  type Product,
} from './productSlice';

const product: Product = {
  id: 'prod-1',
  name: 'Audífonos',
  description: 'desc',
  price: 25990000,
  stock: 10,
  imageUrl: null,
};

describe('productSlice', () => {
  it('returns the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialProductState);
  });

  it('fetchProductStart sets loading and clears error', () => {
    const state = reducer({ ...initialProductState, error: 'previous error' }, fetchProductStart());
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('fetchProductSucceeded stores the product', () => {
    const state = reducer(initialProductState, fetchProductSucceeded(product));
    expect(state.status).toBe('succeeded');
    expect(state.selectedProduct).toEqual(product);
  });

  it('fetchProductFailed stores the error', () => {
    const state = reducer(initialProductState, fetchProductFailed('network error'));
    expect(state.status).toBe('failed');
    expect(state.error).toBe('network error');
  });

  it('updateStock updates the stock of the already-selected product', () => {
    const loaded = reducer(initialProductState, fetchProductSucceeded(product));
    const updated = reducer(loaded, updateStock(3));
    expect(updated.selectedProduct?.stock).toBe(3);
  });

  it('updateStock is a no-op when there is no selected product', () => {
    const state = reducer(initialProductState, updateStock(3));
    expect(state.selectedProduct).toBeNull();
  });

  it('clearProduct resets to the initial state', () => {
    const loaded = reducer(initialProductState, fetchProductSucceeded(product));
    expect(reducer(loaded, clearProduct())).toEqual(initialProductState);
  });
});
