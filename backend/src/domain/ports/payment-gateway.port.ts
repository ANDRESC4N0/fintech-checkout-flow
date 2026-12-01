export const PAYMENT_GATEWAY_PORT = Symbol('PAYMENT_GATEWAY_PORT');

export class PaymentGatewayError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'PaymentGatewayError';
  }
}

export interface CreateGatewayTransactionInput {
  amountInCents: number;
  currency: string;
  customerEmail: string;
  reference: string;
  signature: string;
  cardToken: string;
  installments?: number;
}

export interface GatewayTransactionResult {
  providerTransactionId: string;
  status: string;
}

// Card tokenization happens client-side, directly against the payment gateway using the
// public key (see frontend's cardTokenizationService). The backend only ever receives an
// already-issued token — it must never accept or handle a raw card number/CVC.
export interface PaymentGatewayPort {
  createTransaction(
    payload: CreateGatewayTransactionInput,
  ): Promise<GatewayTransactionResult>;
  getTransaction(
    providerTransactionId: string,
  ): Promise<GatewayTransactionResult>;
}
