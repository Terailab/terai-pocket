import type { StoredAppState } from "@/lib/schema";
import { STORAGE_KEY } from "./storage-key";

export function saveAppState(state: StoredAppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in prototype mode.
  }
}
