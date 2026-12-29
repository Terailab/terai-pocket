"use client";

import { useEffect, useRef } from "react";

export function useTimelineScroll(messagesLength: number, isSending: boolean) {
  const timelineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messagesLength, isSending]);

  return timelineRef;
}
