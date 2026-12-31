"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const HOLD_MS = 650;
const MORPH_MS = 560;
const EXPAND_MS = 620;

interface LaunchScreenProps {
  onDone: () => void;
}

export function LaunchScreen({ onDone }: LaunchScreenProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let cancelled = false;
    const animations: Animation[] = [];
    const timers: number[] = [];

    const finish = () => {
      if (!cancelled) onDoneRef.current();
    };

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      const timer = window.setTimeout(finish, 200);
      timers.push(timer);
      return () => {
        cancelled = true;
        timers.forEach((id) => window.clearTimeout(id));
      };
    }

    const run = () => {
      if (cancelled) return;

      const surface = surfaceRef.current;
      const logo = logoRef.current;
      const label = labelRef.current;
      if (!surface || !logo) {
        finish();
        return;
      }

      const logoRect = logo.getBoundingClientRect();
      const target = document.querySelector<HTMLElement>("[data-app-logo]");
      const targetRect = target?.getBoundingClientRect();
      const canMorph =
        targetRect !== undefined &&
        targetRect.width > 0 &&
        targetRect.height > 0 &&
        logoRect.width > 0 &&
        logoRect.height > 0;

      const fadeDuration = canMorph ? MORPH_MS : EXPAND_MS;

      animations.push(
        surface.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: fadeDuration,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        }),
      );

      if (label) {
        animations.push(
          label.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 180,
            easing: "ease-out",
            fill: "forwards",
          }),
        );
      }

      let logoAnimation: Animation;

      if (canMorph) {
        const deltaX =
          targetRect.left +
          targetRect.width / 2 -
          (logoRect.left + logoRect.width / 2);
        const deltaY =
          targetRect.top +
          targetRect.height / 2 -
          (logoRect.top + logoRect.height / 2);
        const scaleX = targetRect.width / logoRect.width;
        const scaleY = targetRect.height / logoRect.height;

        logoAnimation = logo.animate(
          [
            { transform: "translate(0px, 0px) scale(1, 1)" },
            {
              transform: `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`,
            },
          ],
          {
            duration: MORPH_MS,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
          },
        );
      } else {
        const viewport = Math.max(window.innerWidth, window.innerHeight);
        const logoSize = Math.max(logoRect.width, logoRect.height);
        const scale = (viewport / logoSize) * 1.2;

        logoAnimation = logo.animate(
          [
            { transform: "scale(1)", opacity: 1 },
            { transform: `scale(${scale})`, opacity: 0 },
          ],
          {
            duration: EXPAND_MS,
            easing: "cubic-bezier(0.7, 0, 0.84, 0)",
            fill: "forwards",
          },
        );
      }

      animations.push(logoAnimation);
      logoAnimation.onfinish = finish;
    };

    const holdTimer = window.setTimeout(run, HOLD_MS);
    timers.push(holdTimer);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[100] overflow-hidden">
      <div ref={surfaceRef} className="absolute inset-0 bg-background">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04] dark:opacity-[0.05] dark:invert"
        >
          <filter id="launch-paper-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves={3}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect
            width="100%"
            height="100%"
            filter="url(#launch-paper-noise)"
          />
        </svg>
      </div>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none relative flex h-full w-full items-center justify-center"
      >
        <span className="sr-only">Memuat Terai Pocket...</span>
        <div
          ref={logoRef}
          className="h-16 w-16 will-change-transform sm:h-[72px] sm:w-[72px]"
        >
          <Image
            src="/pockets-logo-v2.svg"
            alt=""
            width={72}
            height={72}
            unoptimized
            priority
            className="h-full w-full"
          />
        </div>
      </div>

      <div
        ref={labelRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] flex justify-center px-6"
      >
        <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.32em] text-muted">
          Terai Pocket
        </span>
      </div>
    </div>
  );
}
