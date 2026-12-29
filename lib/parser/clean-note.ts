export function cleanNote(raw: string, matchedAmount?: string): string {
  let note = raw;
  if (matchedAmount) {
    note = note.replace(matchedAmount, " ");
  }
  note = note
    .replace(/^catat\s+(?:pengeluaran|pemasukan|transaksi)\s+/i, "")
    .replace(
      /\b(qris|cash|tunai|kontan|transfer|trf|tf|gopay|ovo|dana|shopeepay|spay|linkaja|debit|kemarin lusa|kemarin|hari ini|tadi pagi|tadi siang|tadi malam|tadi|barusan)\b/gi,
      " ",
    )
    .replace(/\b(\d+)\s*hari\s*lalu\b/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/^[,.\-–\s]+|[,.\-–\s]+$/g, "")
    .trim();

  if (!note) {
    return raw.trim().slice(0, 80);
  }
  return (note.charAt(0).toUpperCase() + note.slice(1)).slice(0, 80);
}
