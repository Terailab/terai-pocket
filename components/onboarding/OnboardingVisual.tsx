import { Check, FileText, MessageCircle, ShieldCheck, WifiOff } from "lucide-react";
import type { OnboardingStepId } from "./onboarding-steps";

export function OnboardingVisual({ id }: { id: OnboardingStepId }) {
  if (id === "chat") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-44 w-full max-w-[290px] items-center justify-center"
      >
        <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-zinc-700/30" />
        <div className="relative w-full rounded-2xl border border-line bg-surface p-3 shadow-card">
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-3 py-2 text-caption font-medium text-white dark:bg-surface-muted dark:text-ink">
            kopi 24rb qris
          </div>
          <div className="mt-2 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-surface-muted px-3 py-2">
            <span className="flex items-center gap-1.5 text-caption font-semibold text-ink">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success-soft text-success">
                <Check className="h-2.5 w-2.5" />
              </span>
              Tercatat otomatis
            </span>
            <span className="mt-1 block text-caption text-muted">
              Makanan &amp; Minuman · Rp24.000
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5 text-caption font-medium text-muted">
            <MessageCircle className="h-3 w-3 text-brand-600 dark:text-brand-400" />
            Bahasa sehari-hari, tanpa form
          </div>
        </div>
      </div>
    );
  }

  if (id === "report") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-44 w-full max-w-[290px] items-center justify-center"
      >
        <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-zinc-700/30" />
        <div className="relative w-full rounded-2xl border border-line bg-surface p-3 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-caption font-medium text-muted">
                Sisa anggaran bulan ini
              </p>
              <p className="mt-0.5 text-lg font-bold leading-tight tracking-tight text-ink tabular-nums">
                Rp1.840.000
              </p>
            </div>
            <span className="rounded-full bg-success-soft px-2 py-1 text-caption font-semibold leading-none text-success ring-1 ring-success-border">
              Aman
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full w-[58%] rounded-full bg-brand-600" />
          </div>
          <div className="mt-3 rounded-xl border border-line bg-surface-muted p-2.5">
            <div className="flex items-end justify-between gap-1.5">
              {[38, 58, 46, 80, 62, 92].map((height, barIndex) => (
                <span
                  key={barIndex}
                  className={`flex-1 rounded-t-md ${
                    barIndex === 5
                      ? "bg-brand-600"
                      : "bg-brand-200 dark:bg-zinc-600"
                  }`}
                  style={{ height: `${height * 0.34}px` }}
                />
              ))}
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-caption font-medium text-muted">
            <FileText className="h-3 w-3 text-brand-600 dark:text-brand-400" />
            Laporan bulanan &amp; grafik otomatis
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-44 w-full max-w-[290px] items-center justify-center"
    >
      <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-zinc-700/30" />
      <div className="relative flex w-full flex-col items-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <div className="mt-4 w-full rounded-2xl border border-line bg-surface p-3 shadow-card">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
              <WifiOff className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-label font-semibold text-ink">
                Tersimpan di perangkat
              </span>
              <span className="block text-caption text-muted">
                Tanpa akun · tetap bisa dibuka offline
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
