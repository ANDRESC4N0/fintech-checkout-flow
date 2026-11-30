import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom, map } from 'rxjs';
import {
  CreateGatewayTransactionInput,
  GatewayTransactionResult,
  PaymentGatewayError,
  PaymentGatewayPort,
  TokenizeCardInput,
  TokenizeCardResult,
} from '../../domain/ports/payment-gateway.port';

@Injectable()
export class PaymentGatewayAdapter implements PaymentGatewayPort {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async tokenizeCard(card: TokenizeCardInput): Promise<TokenizeCardResult> {
    const publicKey = this.configService.get<string>('PAYMENT_PROVIDER_PUBLIC_KEY');

    const data = await this.request<{ id: string }>({
      method: 'post',
      url: '/tokens/cards',
      data: {
        number: card.number,
        cvc: card.cvc,
        exp_month: card.expMonth,
        exp_year: card.expYear,
        card_holder: card.cardHolder,
      },
      headers: { Authorization: `Bearer ${publicKey}` },
    });

    return { token: data.id };
  }

  async createTransaction(
    payload: CreateGatewayTransactionInput,
  ): Promise<GatewayTransactionResult> {
    const privateKey = this.configService.get<string>('PAYMENT_PROVIDER_PRIVATE_KEY');
    const acceptanceToken = await this.getAcceptanceToken();

    const data = await this.request<{ id: string; status: string }>({
      method: 'post',
      url: '/transactions',
      data: {
        acceptance_token: acceptanceToken,
        amount_in_cents: payload.amountInCents,
        currency: payload.currency,
        customer_email: payload.customerEmail,
        reference: payload.reference,
        signature: payload.signature,
        payment_method: {
          type: 'CARD',
          installments: payload.installments ?? 1,
          token: payload.cardToken,
        },
      },
      headers: { Authorization: `Bearer ${privateKey}` },
    });

    return { providerTransactionId: data.id, status: data.status };
  }

  async getTransaction(providerTransactionId: string): Promise<GatewayTransactionResult> {
    const privateKey = this.configService.get<string>('PAYMENT_PROVIDER_PRIVATE_KEY');

    const data = await this.request<{ id: string; status: string }>({
      method: 'get',
      url: `/transactions/${providerTransactionId}`,
      headers: { Authorization: `Bearer ${privateKey}` },
    });

    return { providerTransactionId: data.id, status: data.status };
  }

  private async getAcceptanceToken(): Promise<string> {
    const publicKey = this.configService.get<string>('PAYMENT_PROVIDER_PUBLIC_KEY');

    const data = await this.request<{
      presigned_acceptance: { acceptance_token: string };
    }>({
      method: 'get',
      url: `/merchants/${publicKey}`,
    });

    return data.presigned_acceptance.acceptance_token;
  }

  private async request<T>(config: {
    method: 'get' | 'post';
    url: string;
    data?: unknown;
    headers?: Record<string, string>;
  }): Promise<T> {
    const baseURL = this.configService.get<string>('PAYMENT_PROVIDER_API_URL');

    const response$ = this.httpService
      .request<{ data: T }>({ ...config, baseURL })
      .pipe(
        map((response) => response.data.data),
        catchError((error: AxiosError) => {
          throw new PaymentGatewayError(extractGatewayErrorMessage(error), error);
        }),
      );

    return firstValueFrom(response$);
  }
}

interface GatewayErrorBody {
  error?: { type?: string; reason?: string; messages?: unknown };
}

function flattenMessages(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(flattenMessages);
  }
  return [];
}

function extractGatewayErrorMessage(error: AxiosError): string {
  const body = error.response?.data as GatewayErrorBody | undefined;
  if (!body?.error) {
    return error.message;
  }
  if (body.error.reason) {
    return body.error.reason;
  }
  const details = flattenMessages(body.error.messages);
  if (details.length > 0) {
    return `${body.error.type ?? 'ERROR'}: ${details.join(', ')}`;
  }
  return body.error.type ?? error.message;
}
