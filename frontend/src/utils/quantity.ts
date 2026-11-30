export function clampQuantity(value: number, stock: number): number {
  if (Number.isNaN(value)) {
    return 1;
  }
  const max = Math.max(stock, 1);
  return Math.min(Math.max(value, 1), max);
}
