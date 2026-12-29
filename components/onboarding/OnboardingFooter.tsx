"use client";

import { ArrowRight } from "lucide-react";

interface OnboardingFooterProps {
  index: number;
  lastIndex: number;
  isReplay: boolean;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
}

export function OnboardingFooter({
  index,
  lastIndex,
  isReplay,
  onBack,
  onNext,
  onClose,
}: OnboardingFooterProps) {
  const isChoiceStep = !isReplay && index === lastIndex;
  const isLastReplayStep = isReplay && index === lastIndex;

  return (
    <footer
      className="relative z-10 px-5 pt-2 sm:px-7"
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <p className="sr-only">
        Langkah {index + 1} dari {lastIndex + 1}
      </p>
      <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
        {Array.from({ length: lastIndex + 1 }).map((_, dotIndex) => (
          <span
            key={dotIndex}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              dotIndex === index
                ? "w-5 bg-brand-600 dark:bg-[#8a7dff]"
                : "w-1.5 bg-zinc-300 dark:bg-zinc-700"
            }`}
          />
        ))}
      </div>

      {isChoiceStep ? (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-[13px] font-medium text-zinc-600 transition hover:bg-zinc-200/60 hover:text-zinc-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            Kembali
          </button>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            disabled={index === 0}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-4 text-[13px] font-medium text-zinc-600 transition hover:bg-zinc-200/60 hover:text-zinc-900 disabled:pointer-events-none disabled:invisible cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={isLastReplayStep ? onClose : onNext}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-5 text-[13px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(66,42,248,0.55)] transition hover:bg-brand-700 active:scale-[0.99] cursor-pointer"
          >
            {isLastReplayStep ? "Selesai" : "Lanjut"}
            {!isLastReplayStep && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      )}
    </footer>
  );
}
