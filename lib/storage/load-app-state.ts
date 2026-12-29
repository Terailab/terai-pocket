import { StoredAppStateSchema, type StoredAppState } from "@/lib/schema";
import { buildDemoState } from "@/lib/demo";
import { saveAppState } from "./save-app-state";
import { STORAGE_KEY } from "./storage-key";

export function loadAppState(): StoredAppState {
  if (typeof window === "undefined") {
    return buildDemoState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = buildDemoState();
      saveAppState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    const validated = StoredAppStateSchema.safeParse(parsed);
    if (!validated.success) {
      const demo = buildDemoState();
      saveAppState(demo);
      return demo;
    }
    return validated.data;
  } catch {
    return buildDemoState();
  }
}
