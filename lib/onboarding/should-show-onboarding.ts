import { STORAGE_KEY } from "@/lib/storage/storage-key";
import { hasCompletedOnboarding } from "./has-completed-onboarding";

export function shouldShowOnboarding(): boolean {
  if (typeof window === "undefined") return false;
  if (hasCompletedOnboarding()) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === null;
  } catch {
    return true;
  }
}
