export abstract class Result<T, E> {
  abstract readonly isSuccess: boolean;
  abstract readonly isFailure: boolean;
  abstract getValue(): T;
  abstract getError(): E;
}

class SuccessResult<T, E> extends Result<T, E> {
  readonly isSuccess = true as const;
  readonly isFailure = false as const;

  constructor(private readonly value: T) {
    super();
  }

  getValue(): T {
    return this.value;
  }

  getError(): E {
    throw new Error('Cannot get the error of a successful Result');
  }
}

class FailureResult<T, E> extends Result<T, E> {
  readonly isSuccess = false as const;
  readonly isFailure = true as const;

  constructor(private readonly error: E) {
    super();
  }

  getValue(): T {
    throw new Error('Cannot get the value of a failed Result');
  }

  getError(): E {
    return this.error;
  }
}

export function Success<T, E = never>(value: T): Result<T, E> {
  return new SuccessResult<T, E>(value);
}

export function Failure<T = never, E = unknown>(error: E): Result<T, E> {
  return new FailureResult<T, E>(error);
}
