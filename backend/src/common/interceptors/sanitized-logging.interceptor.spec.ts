import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { SanitizedLoggingInterceptor } from './sanitized-logging.interceptor';

describe('SanitizedLoggingInterceptor', () => {
  let interceptor: SanitizedLoggingInterceptor;
  let logSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  function buildContext(request: Record<string, unknown>): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    interceptor = new SanitizedLoggingInterceptor();
    logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('logs the request with card fields redacted and never the raw values', (done) => {
    const context = buildContext({
      method: 'POST',
      url: '/payments',
      body: { customerId: 'cust-1', card: { number: '4242424242424242', cvc: '123' } },
    });
    const next: CallHandler = { handle: () => of({ transactionId: 'txn-1' }) };

    interceptor.intercept(context, next).subscribe(() => {
      const requestLogLine = logSpy.mock.calls[0][0] as string;
      expect(requestLogLine).toContain('[REDACTED]');
      expect(requestLogLine).not.toContain('4242424242424242');
      expect(requestLogLine).not.toContain('123');
      done();
    });
  });

  it('logs a completion line after the handler resolves', (done) => {
    const context = buildContext({ method: 'GET', url: '/products', body: {} });
    const next: CallHandler = { handle: () => of([]) };

    interceptor.intercept(context, next).subscribe(() => {
      expect(logSpy).toHaveBeenCalledTimes(2);
      expect(logSpy.mock.calls[1][0]).toContain('GET /products');
      done();
    });
  });

  it('logs an error line when the handler throws, without swallowing the error', (done) => {
    const context = buildContext({ method: 'POST', url: '/payments', body: {} });
    const next: CallHandler = { handle: () => throwError(() => new Error('boom')) };

    interceptor.intercept(context, next).subscribe({
      error: (error) => {
        expect(error.message).toBe('boom');
        expect(errorSpy).toHaveBeenCalledWith(
          expect.stringContaining('POST /payments failed: boom'),
        );
        done();
      },
    });
  });
});
