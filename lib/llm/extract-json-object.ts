import { stripNulls } from "./strip-nulls";

export function extractJsonObject(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Respons LLM tidak mengandung objek JSON valid");
  }
  const parsed = stripNulls(JSON.parse(cleaned.slice(start, end + 1)));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Respons LLM bukan objek JSON");
  }
  return parsed as Record<string, unknown>;
}
