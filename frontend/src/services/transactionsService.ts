import { httpClient } from './httpClient';
import type { TransactionStatus } from '../store/slices/transactionSlice';

export interface TransactionResponse {
  id: string;
  status: Exclude<TransactionStatus, null>;
}

export async function fetchTransactionById(id: string): Promise<TransactionResponse> {
  const { data } = await httpClient.get<TransactionResponse>(`/transactions/${id}`);
  return data;
}
