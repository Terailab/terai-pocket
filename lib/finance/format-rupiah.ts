export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const rounded = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(rounded);
  return `${isNegative ? "-" : ""}Rp${formatted}`;
}
