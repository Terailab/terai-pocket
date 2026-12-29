"use client";

import { useEffect, useState } from "react";
import { PocketWorkspaceClient } from "@/components/workspace/PocketWorkspaceClient";
import {
  hasCompletedOnboarding,
  markOnboardingComplete,
  shouldShowOnboarding,
} from "@/lib/onboarding";
import {
  createEmptyAppState,
  resetToDemoState,
  saveAppState,
} from "@/lib/storage";
import { OnboardingFlow } from "./OnboardingFlow";
import type { OnboardingStartChoice } from "./onboarding-steps";

export function OnboardingGate() {
  const [showOnboarding, setShowOnboarding] = useState(() =>
    shouldShowOnboarding(),
  );
  const [replayOpen, setReplayOpen] = useState(false);

  useEffect(() => {
    if (!showOnboarding && !hasCompletedOnboarding()) {
      markOnboardingComplete();
    }
  }, [showOnboarding]);

  const finishOnboarding = (choice: OnboardingStartChoice) => {
    if (choice === "empty") {
      saveAppState(createEmptyAppState());
    } else {
      resetToDemoState();
    }
    markOnboardingComplete();
    setShowOnboarding(false);
  };

  const skipOnboarding = () => {
    markOnboardingComplete();
    setShowOnboarding(false);
  };

  if (showOnboarding) {
    return (
      <OnboardingFlow
        mode="first-run"
        onComplete={finishOnboarding}
        onSkip={skipOnboarding}
      />
    );
  }

  return (
    <>
      <div
        className="contents"
        inert={replayOpen}
        aria-hidden={replayOpen || undefined}
      >
        <PocketWorkspaceClient
          onOpenOnboarding={() => setReplayOpen(true)}
        />
      </div>
      {replayOpen && (
        <OnboardingFlow
          mode="replay"
          onClose={() => setReplayOpen(false)}
        />
      )}
    </>
  );
}
