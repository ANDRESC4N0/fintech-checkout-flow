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

export interface TokenizeCardInput {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export interface TokenizeCardResult {
  token: string;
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

export interface PaymentGatewayPort {
  tokenizeCard(card: TokenizeCardInput): Promise<TokenizeCardResult>;
  createTransaction(
    payload: CreateGatewayTransactionInput,
  ): Promise<GatewayTransactionResult>;
  getTransaction(providerTransactionId: string): Promise<GatewayTransactionResult>;
}
