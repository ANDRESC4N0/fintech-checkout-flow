import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchProductStart,
  fetchProductSucceeded,
  fetchProductFailed,
} from '../store/slices/productSlice';
import { fetchProductById } from '../services/productsService';

export function useProduct(id: string | undefined) {
  const dispatch = useAppDispatch();
  const { selectedProduct, status, error } = useAppSelector((state) => state.product);

  const load = useCallback(async () => {
    if (!id) {
      return;
    }
    dispatch(fetchProductStart());
    try {
      const product = await fetchProductById(id);
      dispatch(fetchProductSucceeded(product));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load product';
      dispatch(fetchProductFailed(message));
    }
  }, [id, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return { product: selectedProduct, status, error, reload: load };
}
