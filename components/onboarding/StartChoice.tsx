import { ArrowRight, PenLine, Sparkles } from "lucide-react";
import type { OnboardingStartChoice } from "./onboarding-steps";

interface StartChoiceProps {
  onChoose: (choice: OnboardingStartChoice) => void;
}

export function StartChoice({ onChoose }: StartChoiceProps) {
  return (
    <div className="px-6 py-4 text-center sm:px-8">
      <p className="text-caption font-semibold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-400">
        Langkah terakhir
      </p>
      <h2 className="mt-2 text-[25px] font-bold leading-[1.15] tracking-tight text-ink sm:text-[27px]">
        Mau mulai dari mana?
      </h2>
      <p className="mx-auto mt-2.5 max-w-[300px] text-body text-muted">
        Kamu bisa ganti kapan aja lewat menu di pojok kanan atas.
      </p>

      <div className="mt-6 space-y-2.5 text-left">
        <button
          type="button"
          onClick={() => onChoose("demo")}
          className="group flex w-full items-center gap-3 rounded-2xl border border-brand-200 bg-brand-soft/70 p-3.5 text-left transition hover:border-brand-300 hover:bg-brand-soft active:scale-[0.995] cursor-pointer dark:border-brand-500/30 dark:hover:border-brand-500/50"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-card">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5 text-body font-semibold text-ink">
              Lihat data contoh
              <span className="rounded-full bg-brand-soft-strong px-1.5 py-0.5 text-caption font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-200">
                Cepat kenalan
              </span>
            </span>
            <span className="mt-0.5 block text-caption leading-snug text-muted">
              Langsung jelajahi chat dan laporan dengan transaksi demo.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-brand-600 transition group-hover:translate-x-0.5 dark:text-brand-400" />
        </button>

        <button
          type="button"
          onClick={() => onChoose("empty")}
          className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-left transition hover:border-line-strong hover:bg-surface-muted active:scale-[0.995] cursor-pointer"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted">
            <PenLine className="h-4.5 w-4.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body font-semibold text-ink">
              Mulai dari nol
            </span>
            <span className="mt-0.5 block text-caption leading-snug text-muted">
              Mulai dengan catatan kosong untuk keuanganmu sendiri.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-ink" />
        </button>
      </div>
    </div>
  );
}
