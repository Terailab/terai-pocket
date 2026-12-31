"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import { ToastProvider } from "@/components/toast/ToastProvider";
import { LaunchScreen } from "./LaunchScreen";
import { WorkspaceLoading } from "./WorkspaceLoading";

const emptySubscribe = () => () => {};

export function PocketWorkspace() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isLaunching, setIsLaunching] = useState(true);
  const handleLaunchDone = useCallback(() => setIsLaunching(false), []);

  if (!isClient) {
    return <WorkspaceLoading />;
  }

  return (
    <ToastProvider>
      <div
        inert={isLaunching}
        aria-hidden={isLaunching || undefined}
        className={isLaunching ? "[&_.app-logo]:opacity-0" : undefined}
      >
        <OnboardingGate />
      </div>
      {isLaunching && <LaunchScreen onDone={handleLaunchDone} />}
    </ToastProvider>
  );
}
