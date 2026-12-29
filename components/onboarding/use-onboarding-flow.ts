"use client";

import { useRef, useState } from "react";
import type { TouchEvent } from "react";

interface SwipeState {
  active: boolean;
  locked: "horizontal" | "vertical" | null;
  startX: number;
  startY: number;
  startTime: number;
  width: number;
  lastDx: number;
}

export function useOnboardingFlow(lastIndex: number) {
  const [index, setIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const swipeRef = useRef<SwipeState>({
    active: false,
    locked: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    width: 1,
    lastDx: 0,
  });

  const next = () => setIndex((previous) => Math.min(lastIndex, previous + 1));
  const back = () => setIndex((previous) => Math.max(0, previous - 1));

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;

    const target = event.target;
    if (target instanceof HTMLElement && target.closest("button, a")) return;

    const touch = event.touches[0];
    const width = containerRef.current?.clientWidth || window.innerWidth || 1;
    swipeRef.current = {
      active: true,
      locked: null,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      width,
      lastDx: 0,
    };
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const state = swipeRef.current;
    if (!state.active || event.touches.length !== 1) return;

    const touch = event.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;

    if (!state.locked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        state.locked = "vertical";
        state.active = false;
        return;
      }
      state.locked = "horizontal";
      setIsDragging(true);
    }

    if (state.locked !== "horizontal") return;

    state.lastDx = dx;
    const pushingPastStart = index === 0 && dx > 0;
    const pushingPastEnd = index === lastIndex && dx < 0;
    setDragOffset(
      pushingPastStart || pushingPastEnd
        ? Math.max(-40, Math.min(40, dx * 0.25))
        : Math.max(-state.width, Math.min(state.width, dx)),
    );
  };

  const handleTouchEnd = () => {
    const state = swipeRef.current;
    if (!state.active) return;

    const wasHorizontal = state.locked === "horizontal";
    const dx = state.lastDx;
    const elapsed = Math.max(1, Date.now() - state.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const threshold = Math.min(72, state.width * 0.18);
    const shouldSwitch =
      wasHorizontal &&
      (Math.abs(dx) >= threshold || (velocity > 0.45 && Math.abs(dx) > 28));

    state.active = false;
    state.locked = null;
    state.lastDx = 0;
    setIsDragging(false);
    setDragOffset(0);

    if (!shouldSwitch) return;
    if (dx < 0 && index < lastIndex) {
      next();
    } else if (dx > 0 && index > 0) {
      back();
    }
  };

  return {
    index,
    dragOffset,
    isDragging,
    containerRef,
    next,
    back,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
}
