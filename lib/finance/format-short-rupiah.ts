export function formatShortRupiah(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  let text: string;
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    text = `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1).replace(".", ",")}jt`;
  } else if (abs >= 1_000) {
    const val = abs / 1_000;
    text = `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(0)}rb`;
  } else {
    text = String(Math.round(abs));
  }
  return `${isNegative ? "-" : ""}Rp${text}`;
}
