import Image from "next/image";

export function WorkspaceLoading() {
  return (
    <main className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-background">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04] dark:opacity-[0.05] dark:invert"
      >
        <filter id="splash-paper-noise">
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
          filter="url(#splash-paper-noise)"
        />
      </svg>

      <Image
        src="/pockets-logo-v2.svg"
        alt=""
        width={72}
        height={72}
        unoptimized
        priority
        className="relative h-16 w-16 sm:h-[72px] sm:w-[72px]"
      />

      <div
        role="status"
        aria-live="polite"
        className="absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] flex justify-center px-6"
      >
        <span className="sr-only">Memuat Terai Pocket...</span>
        <span
          aria-hidden="true"
          className="text-[11px] font-semibold uppercase leading-none tracking-[0.32em] text-muted"
        >
          Terai Pocket
        </span>
      </div>
    </main>
  );
}
