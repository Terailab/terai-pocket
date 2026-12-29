import { ONBOARDING_KEY } from "./onboarding-key";

export function hasCompletedOnboarding(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === "1";
  } catch {
    return false;
  }
}
