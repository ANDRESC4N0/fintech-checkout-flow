const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export function formatPrice(priceInCents: number): string {
  return currencyFormatter.format(priceInCents / 100);
}
