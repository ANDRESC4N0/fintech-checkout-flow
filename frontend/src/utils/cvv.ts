export function isValidCvv(value: string): boolean {
  return /^\d{3,4}$/.test(value);
}
