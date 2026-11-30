# fintech-checkout-flow

## Backend — Test Coverage

Jest unit tests, run from `/backend`:

```bash
npm test          # run the suite
npm run test:cov  # run with coverage report
```

`jest.config.ts` enforces a global `coverageThreshold` of **80%** on branches, functions, lines and
statements. Pure DI wiring files (`main.ts`, `*.module.ts`) and infrastructure bootstrap scripts
(TypeORM `data-source.ts`, migrations, seeds) are excluded from the coverage calculation since they
contain no business logic to unit test.

Current result (22 test suites, 90 tests, all passing):

| Metric | Coverage |
|---|---|
| Statements | 98.64% |
| Branches | 94.20% |
| Functions | 90.72% |
| Lines | 98.69% |

Covered with mocked dependencies (`jest.fn()`, `of()`/`throwError()` from RxJS for the payment
gateway's `HttpService`, `@nestjs/testing`'s `createTestingModule` for controllers): all Services,
Use Cases (`ProcessPaymentUseCase`, `GetProductStockUseCase` — happy path and every `Result` failure
case), the payment gateway adapter, TypeORM repository adapters, DTOs/validation, and the sanitized
logging interceptor.