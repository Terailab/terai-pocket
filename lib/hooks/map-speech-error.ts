export function mapSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Izin mikrofon ditolak. Aktifkan akses mikrofon di pengaturan browser.";
    case "no-speech":
      return "Tidak ada suara terdeteksi. Coba ucapkan lebih dekat ke mikrofon.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.";
    case "network":
      return "Koneksi bermasalah saat memproses suara.";
    default:
      return "Gagal memproses suara. Silakan coba lagi.";
  }
}
