import { OnboardingVisual } from "./OnboardingVisual";
import type { OnboardingStep } from "./onboarding-steps";

export function OnboardingSlide({ step }: { step: OnboardingStep }) {
  return (
    <div className="px-6 py-4 text-center sm:px-8">
      <OnboardingVisual id={step.id} />
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 dark:text-[#b4a9ff]">
        {step.eyebrow}
      </p>
      <h2 className="mt-2 text-[25px] font-bold leading-[1.15] tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-[28px]">
        {step.title}
      </h2>
      <p className="mx-auto mt-3 max-w-[300px] text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
        {step.description}
      </p>
    </div>
  );
}
