export function WorkspaceLoading() {
  return (
    <main className="flex h-dvh w-full items-center justify-center bg-[#f7f6f2] dark:bg-[#0f0f13]">
      <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] text-zinc-500 shadow-xs ring-1 ring-zinc-200/70 dark:bg-[#18181f] dark:text-zinc-400 dark:ring-zinc-800">
        <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
        Memuat Terai Pocket...
      </div>
    </main>
  );
}
