import type { StoredAppState } from "@/lib/schema";
import { buildDemoState } from "@/lib/demo";
import { saveAppState } from "./save-app-state";

export function resetToDemoState(): StoredAppState {
  const demo = buildDemoState();
  saveAppState(demo);
  return demo;
}
