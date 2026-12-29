"use client";

export function OfflineBanner() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-1.5 border-b border-amber-200/70 bg-amber-50/95 px-3 py-1.5 text-center text-[11px] font-medium leading-tight text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
      Kamu sedang offline — chat AI butuh internet. Laporan dan catatan tetap
      bisa diakses.
    </div>
  );
}
