export function formatCurrencyFull(value: number | null | undefined) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyShort(value: number | null | undefined) {
  const amount = Number(value ?? 0);
  const abs = Math.abs(amount);

  let divisor = 1;
  let suffix = "";

  if (abs >= 1_000_000_000_000) {
    divisor = 1_000_000_000_000;
    suffix = " T"; // Triliun
  } else if (abs >= 1_000_000_000) {
    divisor = 1_000_000_000;
    suffix = " M"; // Miliar
  } else if (abs >= 1_000_000) {
    divisor = 1_000_000;
    suffix = " J"; // Juta
  } else if (abs >= 1_000) {
    divisor = 1_000;
    suffix = " K"; // Ribu
  }

  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: abs >= divisor * 10 ? 1 : 2,
    minimumFractionDigits: 0,
  }).format(amount / divisor);

  return `Rp ${formatted}${suffix}`;
}

export function formatCurrencyChart(value: number | string) {
  return formatCurrencyShort(Number(value));
}
