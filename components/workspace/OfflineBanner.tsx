"use client";

export function OfflineBanner() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-1.5 border-b border-warning-border bg-warning-soft/95 px-3 py-1.5 text-center text-caption font-medium leading-tight text-warning"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
      Kamu sedang offline — chat AI butuh internet. Laporan dan catatan tetap
      bisa diakses.
    </div>
  );
}
