import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { sanitizeForLogging } from '../utils/sanitize-for-logging.util';

@Injectable()
export class SanitizedLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const startedAt = Date.now();

    this.logger.log(`${method} ${url} ${JSON.stringify(sanitizeForLogging(body))}`);

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(`${method} ${url} ${Date.now() - startedAt}ms`);
        },
        error: (error: Error) => {
          this.logger.error(`${method} ${url} failed: ${error.message}`);
        },
      }),
    );
  }
}
