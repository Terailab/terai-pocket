import Image from "next/image";

export function WorkspaceLoading() {
  return (
    <main className="flex h-dvh w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-6 py-8 shadow-card">
        <Image
          src="/pockets-logo-v2.svg"
          alt="Pockets"
          width={48}
          height={48}
          unoptimized
          priority
          className="h-12 w-12"
        />
        <p className="text-body font-medium text-ink">
          Memuat Terai Pocket...
        </p>
        <span className="h-2 w-24 animate-pulse rounded-full bg-surface-muted" />
      </div>
    </main>
  );
}
