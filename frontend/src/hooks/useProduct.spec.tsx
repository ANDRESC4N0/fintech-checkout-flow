import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import productReducer from '../store/slices/productSlice';
import { fetchProductById } from '../services/productsService';
import { useProduct } from './useProduct';

jest.mock('../services/productsService');

const mockedFetchProductById = fetchProductById as jest.Mock;

function renderWithStore(id: string | undefined) {
  const store = configureStore({ reducer: { product: productReducer } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return renderHook(() => useProduct(id), { wrapper });
}

describe('useProduct', () => {
  beforeEach(() => {
    mockedFetchProductById.mockReset();
  });

  it('loads the product and exposes it once resolved', async () => {
    const product = {
      id: 'prod-1',
      name: 'Audífonos',
      description: 'desc',
      price: 1000,
      stock: 5,
      imageUrl: null,
    };
    mockedFetchProductById.mockResolvedValue(product);

    const { result } = renderWithStore('prod-1');

    expect(result.current.status).toBe('loading');

    await waitFor(() => expect(result.current.status).toBe('succeeded'));
    expect(result.current.product).toEqual(product);
    expect(mockedFetchProductById).toHaveBeenCalledWith('prod-1');
  });

  it('exposes an error when the fetch fails', async () => {
    mockedFetchProductById.mockRejectedValue(new Error('network down'));

    const { result } = renderWithStore('prod-1');

    await waitFor(() => expect(result.current.status).toBe('failed'));
    expect(result.current.error).toBe('network down');
  });

  it('falls back to a generic message when the rejection is not an Error', async () => {
    mockedFetchProductById.mockRejectedValue('some string rejection');

    const { result } = renderWithStore('prod-1');

    await waitFor(() => expect(result.current.status).toBe('failed'));
    expect(result.current.error).toBe('Failed to load product');
  });

  it('does nothing when no id is provided', async () => {
    const { result } = renderWithStore(undefined);

    await waitFor(() => expect(result.current.status).toBe('idle'));
    expect(mockedFetchProductById).not.toHaveBeenCalled();
  });
});
