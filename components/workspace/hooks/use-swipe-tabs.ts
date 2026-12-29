"use client";

import React, { useRef, useState } from "react";
import type { ActiveTab } from "../types";
import { isHorizontalScrollableAncestor } from "../utils/is-horizontal-scrollable-ancestor";

interface SwipeState {
  active: boolean;
  locked: "horizontal" | "vertical" | null;
  startX: number;
  startY: number;
  startTime: number;
  width: number;
  lastDx: number;
}

export function useSwipeTabs(activeTab: ActiveTab, setActiveTab: (tab: ActiveTab) => void) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const swipeContainerRef = useRef<HTMLElement | null>(null);
  const swipeStateRef = useRef<SwipeState>({
    active: false,
    locked: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    width: 1,
    lastDx: 0,
  });

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return;
    if (window.innerWidth >= 640) return;

    const target = e.target;
    if (target instanceof HTMLElement) {
      if (
        target.closest("input, textarea, select, .recharts-wrapper, [data-no-swipe]") ||
        isHorizontalScrollableAncestor(target, swipeContainerRef.current)
      ) {
        return;
      }
    }

    const touch = e.touches[0];
    const width = swipeContainerRef.current?.clientWidth || window.innerWidth || 1;
    swipeStateRef.current = {
      active: true,
      locked: null,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      width,
      lastDx: 0,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const s = swipeStateRef.current;
    if (!s.active || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - s.startX;
    const dy = touch.clientY - s.startY;

    if (!s.locked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        s.locked = "vertical";
        s.active = false;
        return;
      }
      s.locked = "horizontal";
      setIsDragging(true);
    }

    if (s.locked !== "horizontal") return;

    s.lastDx = dx;
    const pushingPastStart = activeTab === "chat" && dx > 0;
    const pushingPastEnd = activeTab === "report" && dx < 0;
    const resistedDx =
      pushingPastStart || pushingPastEnd
        ? Math.max(-48, Math.min(48, dx * 0.25))
        : Math.max(-s.width, Math.min(s.width, dx));

    setDragOffset(resistedDx);
  };

  const handleTouchEnd = () => {
    const s = swipeStateRef.current;
    if (!s.active) return;

    const wasHorizontal = s.locked === "horizontal";
    const dx = s.lastDx;
    const elapsed = Math.max(1, Date.now() - s.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const distanceThreshold = Math.min(80, s.width * 0.22);
    const shouldSwitch =
      wasHorizontal &&
      (Math.abs(dx) >= distanceThreshold || (velocity > 0.45 && Math.abs(dx) > 36));

    swipeStateRef.current.active = false;
    swipeStateRef.current.locked = null;
    swipeStateRef.current.lastDx = 0;

    setIsDragging(false);
    setDragOffset(0);

    if (shouldSwitch) {
      if (dx < 0 && activeTab === "chat") {
        setActiveTab("report");
      } else if (dx > 0 && activeTab === "report") {
        setActiveTab("chat");
      }
    }
  };

  return {
    swipeContainerRef,
    isDragging,
    dragOffset,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
}
