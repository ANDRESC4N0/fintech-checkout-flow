import { httpClient } from './httpClient';

export interface ProcessPaymentCard {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export interface ProcessPaymentPayload {
  customerId: string;
  productId: string;
  quantity: number;
  card: ProcessPaymentCard;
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
