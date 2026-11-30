import { Failure, Success } from './result';

describe('Result', () => {
  it('Success holds the value and reports isSuccess/isFailure correctly', () => {
    const result = Success<number, string>(42);

    expect(result.isSuccess).toBe(true);
    expect(result.isFailure).toBe(false);
    expect(result.getValue()).toBe(42);
  });

  it('Success throws when getError is called', () => {
    const result = Success<number, string>(42);

    expect(() => result.getError()).toThrow();
  });

  it('Failure holds the error and reports isSuccess/isFailure correctly', () => {
    const result = Failure<number, string>('boom');

    expect(result.isSuccess).toBe(false);
    expect(result.isFailure).toBe(true);
    expect(result.getError()).toBe('boom');
  });

  it('Failure throws when getValue is called', () => {
    const result = Failure<number, string>('boom');

    expect(() => result.getValue()).toThrow();
  });
});
