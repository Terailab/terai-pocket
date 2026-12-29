export function isMetaLoggingIntent(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /\b(mau|ingin|pengen|cara|tolong|bantu|gimana)\s+(catat|nyatat|mencatat|input|masukkin|tulis)\b/.test(
      lower,
    ) &&
    !/\b(kopi|makan|minum|beli|bayar|bensin|kos|listrik|gaji|bonus)\b/.test(lower)
  );
}
