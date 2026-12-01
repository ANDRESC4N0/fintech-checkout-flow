import { httpClient } from './httpClient';

export interface ProcessPaymentPayload {
  customerId: string;
  productId: string;
  quantity: number;
  cardToken: string;
  cardLastFour: string;
  cardBrand: string;
}

export interface ProcessPaymentResult {
  transactionId: string;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';
  deliveryId: string | null;
}

export async function processPayment(
  payload: ProcessPaymentPayload,
): Promise<ProcessPaymentResult> {
  const { data } = await httpClient.post<ProcessPaymentResult>('/payments', payload);
  return data;
}
