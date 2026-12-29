"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ToastContext } from "./ToastContext";
import type { ToastInput, ToastItem, ToastContextValue } from "./types";
import { ToastViewport } from "./ToastViewport";

const MAX_TOASTS = 3;

export function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const showToast = useCallback(
    (input: ToastInput | string) => {
      const toast: ToastItem =
        typeof input === "string"
          ? { message: input, id: crypto.randomUUID() }
          : { ...input, id: crypto.randomUUID() };
      setToasts((prev) => [...prev, toast].slice(-MAX_TOASTS));
      const duration = toast.duration ?? (toast.actionLabel ? 7000 : 4000);
      const timer = setTimeout(() => dismissToast(toast.id), duration);
      timers.current.set(toast.id, timer);
    },
    [dismissToast],
  );

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
