export function formatPrice(price: number, locale = 'es-ES'): string {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return '$0.00';
  }
  return price.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}