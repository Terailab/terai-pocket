export function getCameraErrorText(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Izin kamera ditolak. Aktifkan izin kamera di browser atau pilih foto dari perangkat.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Perangkat kamera tidak ditemukan. Kamu bisa memilih foto struk dari galeri atau file.";
  }
  return "Gagal membuka kamera. Kamu tetap bisa memilih foto struk langsung dari perangkat.";
}
