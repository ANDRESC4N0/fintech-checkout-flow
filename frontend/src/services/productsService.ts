import { httpClient } from './httpClient';
import type { Product } from '../store/slices/productSlice';

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await httpClient.get<Product[]>('/products');
  return data;
}

export async function fetchProductById(id: string): Promise<Product> {
  const { data } = await httpClient.get<Product>(`/products/${id}`);
  return data;
}
