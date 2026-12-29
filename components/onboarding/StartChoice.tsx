import { ArrowRight, PenLine, Sparkles } from "lucide-react";
import type { OnboardingStartChoice } from "./onboarding-steps";

interface StartChoiceProps {
  onChoose: (choice: OnboardingStartChoice) => void;
}

export function StartChoice({ onChoose }: StartChoiceProps) {
  return (
    <div className="px-6 py-4 text-center sm:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 dark:text-[#b4a9ff]">
        Langkah terakhir
      </p>
      <h2 className="mt-2 text-[25px] font-bold leading-[1.15] tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-[27px]">
        Mau mulai dari mana?
      </h2>
      <p className="mx-auto mt-2.5 max-w-[300px] text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
        Kamu bisa ganti kapan aja lewat menu di pojok kanan atas.
      </p>

      <div className="mt-6 space-y-2.5 text-left">
        <button
          type="button"
          onClick={() => onChoose("demo")}
          className="group flex w-full items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 p-3.5 text-left transition hover:border-brand-300 hover:bg-brand-50 active:scale-[0.995] cursor-pointer dark:border-brand-500/30 dark:bg-brand-600/10 dark:hover:border-brand-500/50 dark:hover:bg-brand-600/15"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
              Lihat data contoh
              <span className="rounded-full bg-brand-600/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-brand-700 dark:bg-brand-500/20 dark:text-[#c8bfff]">
                Cepat kenalan
              </span>
            </span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-zinc-600 dark:text-zinc-400">
              Langsung jelajahi chat dan laporan dengan transaksi demo.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-brand-600 transition group-hover:translate-x-0.5 dark:text-[#b4a9ff]" />
        </button>

        <button
          type="button"
          onClick={() => onChoose("empty")}
          className="group flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 text-left transition hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.995] cursor-pointer dark:border-zinc-700/80 dark:bg-[#18181f] dark:hover:border-zinc-600 dark:hover:bg-zinc-800/70"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            <PenLine className="h-4.5 w-4.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
              Mulai dari nol
            </span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-zinc-600 dark:text-zinc-400">
              Mulai dengan catatan kosong untuk keuanganmu sendiri.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-600 dark:group-hover:text-zinc-300" />
        </button>
      </div>
    </div>
  );
}
