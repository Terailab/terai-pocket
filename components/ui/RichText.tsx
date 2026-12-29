"use client";

import React from "react";
import { renderInline } from "./render-inline";

export function RichText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyIdx: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul
        key={`ul-${keyIdx}`}
        className="my-1.5 space-y-1 pl-4 list-disc marker:text-brand-600 dark:marker:text-[#9f91ff]"
      >
        {listItems.map((item, i) => (
          <li key={`li-${keyIdx}-${i}`} className="leading-relaxed">
            {renderInline(item, `li-${keyIdx}-${i}`)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.slice(2));
      return;
    }

    flushList(idx);

    if (!trimmed) {
      blocks.push(<div key={`sp-${idx}`} className="h-2" />);
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInline(rawLine, `p-${idx}`)}
      </p>,
    );
  });

  flushList(lines.length);

  return (
    <div className="space-y-0.5 text-[14px] text-zinc-700 dark:text-zinc-300">
      {blocks}
    </div>
  );
}
