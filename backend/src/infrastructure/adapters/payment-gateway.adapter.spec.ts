import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of, throwError } from 'rxjs';
import { AxiosError } from 'axios';
import { PaymentGatewayAdapter } from './payment-gateway.adapter';
import { PaymentGatewayError } from '../../domain/ports/payment-gateway.port';

describe('PaymentGatewayAdapter', () => {
  let adapter: PaymentGatewayAdapter;
  const httpService = { request: jest.fn() };
  const configService = {
    get: jest.fn((key: string) => {
      const values: Record<string, string> = {
        PAYMENT_PROVIDER_API_URL: 'https://gateway.example/v1',
        PAYMENT_PROVIDER_PUBLIC_KEY: 'pub_test_123',
        PAYMENT_PROVIDER_PRIVATE_KEY: 'prv_test_123',
      };
      return values[key];
    }),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    adapter = new PaymentGatewayAdapter(
      httpService as unknown as HttpService,
      configService as unknown as ConfigService,
    );
  });

  function axiosErrorWith(data: unknown, message = 'Request failed'): AxiosError {
    const error = new Error(message) as AxiosError;
    error.isAxiosError = true;
    error.response = { data } as AxiosError['response'];
    return error;
  }

  describe('tokenizeCard', () => {
    it('posts to /tokens/cards with the public key and maps the token', async () => {
      httpService.request.mockReturnValue(of({ data: { data: { id: 'tok_123' } } }));

      const result = await adapter.tokenizeCard({
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '29',
        cardHolder: 'Juana Pérez',
      });

      expect(result).toEqual({ token: 'tok_123' });
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'post',
          url: '/tokens/cards',
          baseURL: 'https://gateway.example/v1',
          headers: { Authorization: 'Bearer pub_test_123' },
          data: {
            number: '4242424242424242',
            cvc: '123',
            exp_month: '12',
            exp_year: '29',
            card_holder: 'Juana Pérez',
          },
        }),
      );
    });
  });

  describe('createTransaction', () => {
    it('fetches the acceptance token then posts the transaction with the private key', async () => {
      httpService.request.mockImplementation((config: any) => {
        if (config.url.startsWith('/merchants/')) {
          return of({
            data: { data: { presigned_acceptance: { acceptance_token: 'accept-jwt' } } },
          });
        }
        return of({ data: { data: { id: 'ext-txn-1', status: 'PENDING' } } });
      });

      const result = await adapter.createTransaction({
        amountInCents: 53280000,
        currency: 'COP',
        customerEmail: 'cliente@example.com',
        reference: 'TXN-1',
        signature: 'hash',
        cardToken: 'tok_123',
        installments: 1,
      });

      expect(result).toEqual({ providerTransactionId: 'ext-txn-1', status: 'PENDING' });
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'get', url: '/merchants/pub_test_123' }),
      );
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'post',
          url: '/transactions',
          headers: { Authorization: 'Bearer prv_test_123' },
          data: expect.objectContaining({
            acceptance_token: 'accept-jwt',
            amount_in_cents: 53280000,
            currency: 'COP',
            customer_email: 'cliente@example.com',
            reference: 'TXN-1',
            signature: 'hash',
            payment_method: { type: 'CARD', installments: 1, token: 'tok_123' },
          }),
        }),
      );
    });

    it('defaults installments to 1 when not provided', async () => {
      httpService.request.mockImplementation((config: any) => {
        if (config.url.startsWith('/merchants/')) {
          return of({
            data: { data: { presigned_acceptance: { acceptance_token: 'accept-jwt' } } },
          });
        }
        return of({ data: { data: { id: 'ext-txn-1', status: 'PENDING' } } });
      });

      await adapter.createTransaction({
        amountInCents: 1000,
        currency: 'COP',
        customerEmail: 'cliente@example.com',
        reference: 'TXN-1',
        signature: 'hash',
        cardToken: 'tok_123',
      });

      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            payment_method: { type: 'CARD', installments: 1, token: 'tok_123' },
          }),
        }),
      );
    });
  });

  describe('getTransaction', () => {
    it('gets the transaction by id with the private key', async () => {
      httpService.request.mockReturnValue(
        of({ data: { data: { id: 'ext-txn-1', status: 'APPROVED' } } }),
      );

      const result = await adapter.getTransaction('ext-txn-1');

      expect(result).toEqual({ providerTransactionId: 'ext-txn-1', status: 'APPROVED' });
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'get',
          url: '/transactions/ext-txn-1',
          headers: { Authorization: 'Bearer prv_test_123' },
        }),
      );
    });
  });

  describe('error handling', () => {
    it('throws PaymentGatewayError with the reason when provided', async () => {
      httpService.request.mockReturnValue(
        throwError(() => axiosErrorWith({ error: { reason: 'invalid_token' } })),
      );

      await expect(adapter.getTransaction('x')).rejects.toThrow(PaymentGatewayError);
      await expect(adapter.getTransaction('x')).rejects.toThrow('invalid_token');
    });

    it('flattens nested validation messages when no reason is present', async () => {
      httpService.request.mockReturnValue(
        throwError(() =>
          axiosErrorWith({
            error: {
              type: 'INPUT_VALIDATION_ERROR',
              messages: { payment_method: { messages: { token: ['Formato inválido'] } } },
            },
          }),
        ),
      );

      await expect(adapter.getTransaction('x')).rejects.toThrow(
        'INPUT_VALIDATION_ERROR: Formato inválido',
      );
    });

    it('falls back to the error type when there is no reason or messages', async () => {
      httpService.request.mockReturnValue(
        throwError(() => axiosErrorWith({ error: { type: 'UNAUTHORIZED' } })),
      );

      await expect(adapter.getTransaction('x')).rejects.toThrow('UNAUTHORIZED');
    });

    it('falls back to the raw axios message when there is no error body', async () => {
      httpService.request.mockReturnValue(
        throwError(() => axiosErrorWith(undefined, 'Network Error')),
      );

      await expect(adapter.getTransaction('x')).rejects.toThrow('Network Error');
    });
  });
});
