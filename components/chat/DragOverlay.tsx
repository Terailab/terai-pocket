"use client";

import React from "react";
import { Paperclip } from "lucide-react";

export function DragOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-[#f7f6f2]/85 p-6 backdrop-blur-xs dark:bg-[#0f0f13]/85">
      <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand-500 bg-brand-50/90 px-6 py-10 text-center dark:bg-brand-600/15">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white">
          <Paperclip className="h-5 w-5" />
        </div>
        <p className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
          Lepaskan file di sini
        </p>
        <p className="text-[12px] text-zinc-600 dark:text-zinc-300">
          Foto struk, gambar, PDF, atau CSV (maks. 4 lampiran)
        </p>
      </div>
    </div>
  );
}
