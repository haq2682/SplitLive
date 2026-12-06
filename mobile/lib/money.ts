// Display only: integer cents to "18.50" or "€114.60" (en-GB, CLAUDE.md section 4)
export function formatCents(cents: number, currency?: string) {
  const value = cents / 100;
  if (!currency) {
    return value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  // Force 2 decimals: Intl shows PKR with none, but we store and show cents for every currency
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Symbol before and after the number for a currency, e.g. EUR → { prefix: '€', suffix: '' }, PKR → 'PKR '
export function currencyParts(currency: string) {
  const zero = formatCents(0, currency);
  const at = zero.indexOf('0.00');
  return { prefix: zero.slice(0, at), suffix: zero.slice(at + 4) };
}

// Just the symbol, for the Total field: "€", "£", "PKR"
export function currencySymbol(currency: string) {
  return currencyParts(currency).prefix.trim();
}
