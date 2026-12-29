import { Check, FileText, MessageCircle, ShieldCheck, WifiOff } from "lucide-react";
import type { OnboardingStepId } from "./onboarding-steps";

export function OnboardingVisual({ id }: { id: OnboardingStepId }) {
  if (id === "chat") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-44 w-full max-w-[290px] items-center justify-center"
      >
        <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-brand-600/20" />
        <div className="relative w-full rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-[0_14px_34px_-16px_rgba(24,24,27,0.3)] dark:border-zinc-700/70 dark:bg-[#18181f]">
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-3 py-2 text-[12px] font-medium text-white">
            kopi 24rb qris
          </div>
          <div className="mt-2 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="h-2.5 w-2.5" />
              </span>
              Tercatat otomatis
            </span>
            <span className="mt-1 block text-[10.5px] text-zinc-500 dark:text-zinc-400">
              Makanan &amp; Minuman · Rp24.000
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t border-zinc-100 pt-2.5 text-[10px] font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <MessageCircle className="h-3 w-3 text-brand-600 dark:text-[#b4a9ff]" />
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
        <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-brand-600/20" />
        <div className="relative w-full rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-[0_14px_34px_-16px_rgba(24,24,27,0.3)] dark:border-zinc-700/70 dark:bg-[#18181f]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                Sisa anggaran bulan ini
              </p>
              <p className="mt-0.5 text-[18px] font-bold leading-tight tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100">
                Rp1.840.000
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold leading-none text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
              Aman
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full w-[58%] rounded-full bg-brand-600" />
          </div>
          <div className="mt-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex items-end justify-between gap-1.5">
              {[38, 58, 46, 80, 62, 92].map((height, barIndex) => (
                <span
                  key={barIndex}
                  className={`flex-1 rounded-t-md ${
                    barIndex === 5
                      ? "bg-brand-600"
                      : "bg-brand-200 dark:bg-brand-500/30"
                  }`}
                  style={{ height: `${height * 0.34}px` }}
                />
              ))}
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
            <FileText className="h-3 w-3 text-brand-600 dark:text-[#b4a9ff]" />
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
      <div className="absolute h-32 w-32 rounded-full bg-brand-100/80 blur-2xl dark:bg-brand-600/20" />
      <div className="relative flex w-full flex-col items-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-[0_12px_26px_-10px_rgba(66,42,248,0.65)]">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <div className="mt-4 w-full rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-[0_14px_34px_-16px_rgba(24,24,27,0.3)] dark:border-zinc-700/70 dark:bg-[#18181f]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
              <WifiOff className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                Tersimpan di perangkat
              </span>
              <span className="block text-[10.5px] text-zinc-500 dark:text-zinc-400">
                Tanpa akun · tetap bisa dibuka offline
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
