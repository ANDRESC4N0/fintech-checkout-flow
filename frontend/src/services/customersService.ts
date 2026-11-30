import { httpClient } from './httpClient';
import type { CustomerInfo } from '../store/slices/checkoutSlice';

export interface CustomerResponse extends CustomerInfo {
  id: string;
}

export async function upsertCustomer(customer: CustomerInfo): Promise<CustomerResponse> {
  const { data } = await httpClient.post<CustomerResponse>('/customers', customer);
  return data;
}
