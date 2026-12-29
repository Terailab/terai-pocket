"use client";

import { useSyncExternalStore } from "react";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import { ToastProvider } from "@/components/toast/ToastProvider";
import { WorkspaceLoading } from "./WorkspaceLoading";

const emptySubscribe = () => () => {};

export function PocketWorkspace() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return <WorkspaceLoading />;
  }

  return <ToastProvider><OnboardingGate /></ToastProvider>;
}
