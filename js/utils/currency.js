export function formatCurrency(amount, currency = 'AED', locale = 'en-AE') {
  const numeric = Number(amount);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}