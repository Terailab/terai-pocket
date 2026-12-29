"use client";

import Image from "next/image";
import type { KeyboardEvent } from "react";
import { X } from "lucide-react";
import { OnboardingFooter } from "./OnboardingFooter";
import { OnboardingSlide } from "./OnboardingSlide";
import { StartChoice } from "./StartChoice";
import {
  ONBOARDING_STEPS,
  type OnboardingStartChoice,
} from "./onboarding-steps";
import { useOnboardingFlow } from "./use-onboarding-flow";

type OnboardingFlowProps =
  | {
      mode: "first-run";
      onComplete: (choice: OnboardingStartChoice) => void;
      onSkip: () => void;
    }
  | {
      mode: "replay";
      onClose: () => void;
    };

export function OnboardingFlow(props: OnboardingFlowProps) {
  const isReplay = props.mode === "replay";
  const panelCount = ONBOARDING_STEPS.length + (isReplay ? 0 : 1);
  const lastIndex = panelCount - 1;
  const {
    index,
    dragOffset,
    isDragging,
    containerRef,
    next,
    back,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = useOnboardingFlow(lastIndex);
  const isChoiceStep = !isReplay && index === lastIndex;
  const trackWidth = panelCount * 100;
  const translate = -(index * 100) / panelCount;

  const handleClose = () => {
    if (props.mode === "replay") props.onClose();
  };

  const handleSkip = () => {
    if (props.mode === "first-run") props.onSkip();
  };

  const handleChoose = (choice: OnboardingStartChoice) => {
    if (props.mode === "first-run") props.onComplete(choice);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") next();
    else if (event.key === "ArrowLeft") back();
    else if (event.key === "Escape" && isReplay) handleClose();
  };

  return (
    <div
      onClick={(event) => {
        if (isReplay && event.target === event.currentTarget) handleClose();
      }}
      className={`fixed inset-0 z-50 flex h-dvh w-full items-stretch justify-center overflow-hidden sm:items-center sm:p-4 ${
        isReplay
          ? "bg-zinc-950/50 backdrop-blur-sm"
          : "bg-[#f7f6f2] dark:bg-[#0f0f13]"
      }`}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Panduan singkat Terai Pocket"
        onKeyDown={handleKeyDown}
        className="relative flex h-full w-full flex-col overflow-hidden bg-[#f7f6f2] outline-none dark:bg-[#0f0f13] sm:h-[min(660px,calc(100dvh-2rem))] sm:max-w-[420px] sm:rounded-[28px] sm:border sm:border-zinc-200 sm:shadow-2xl sm:dark:border-zinc-800"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-brand-50/90 via-brand-50/30 to-transparent dark:from-brand-600/15 dark:via-brand-600/5"
        />

        <header
          className="relative z-10 flex items-center justify-between px-5 pb-1 sm:px-7"
          style={{ paddingTop: "max(0.85rem, env(safe-area-inset-top))" }}
        >
          <div className="flex items-center gap-2">
            <Image
              src="/pockets-logo-v2.svg"
              alt=""
              width={30}
              height={30}
              unoptimized
              className="h-[30px] w-[30px]"
            />
            <span className="text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Pockets
            </span>
          </div>

          {isReplay ? (
            <button
              type="button"
              onClick={handleClose}
              autoFocus
              aria-label="Tutup panduan"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          ) : !isChoiceStep ? (
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex min-h-9 items-center rounded-full px-2.5 text-[12px] font-medium text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              Lewati
            </button>
          ) : (
            <span aria-hidden="true" className="h-9 w-9" />
          )}
        </header>

        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="relative z-10 min-h-0 flex-1 touch-pan-y overflow-hidden"
        >
          <div
            className={`flex h-full ${
              isDragging
                ? "transition-none"
                : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            }`}
            style={{
              width: `${trackWidth}%`,
              transform: `translate3d(calc(${translate}% + ${dragOffset}px), 0, 0)`,
            }}
          >
            {ONBOARDING_STEPS.map((step, stepIndex) => (
              <div
                key={step.id}
                aria-hidden={index !== stepIndex}
                inert={index !== stepIndex}
                className="flex h-full overflow-y-auto"
                style={{ width: `${100 / panelCount}%` }}
              >
                <div className="my-auto w-full py-3">
                  <OnboardingSlide step={step} />
                </div>
              </div>
            ))}

            {!isReplay && (
              <div
                aria-hidden={index !== lastIndex}
                inert={index !== lastIndex}
                className="flex h-full overflow-y-auto"
                style={{ width: `${100 / panelCount}%` }}
              >
                <div className="my-auto w-full py-3">
                  <StartChoice onChoose={handleChoose} />
                </div>
              </div>
            )}
          </div>
        </div>

        <OnboardingFooter
          index={index}
          lastIndex={lastIndex}
          isReplay={isReplay}
          onBack={back}
          onNext={next}
          onClose={handleClose}
        />
      </section>
    </div>
  );
}
