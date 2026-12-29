import { ChatTurnSchema, type ChatTurn } from "@/lib/schema";
import { DEFAULT_GEMINI_MODEL, PROVIDER_TIMEOUT_MS } from "./constants";
import { extractJsonObject } from "./extract-json-object";
import { fetchWithTimeout } from "./fetch-with-timeout";

export async function callGemini(
  systemPrompt: string,
  userMessage: string,
): Promise<ChatTurn> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY belum disetel");

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetchWithTimeout(
    endpoint,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    },
    PROVIDER_TIMEOUT_MS,
  );

  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Respons Gemini kosong");
  }

  const parsed = extractJsonObject(text);
  return ChatTurnSchema.parse({
    ...(parsed as Record<string, unknown>),
    providerUsed: "gemini",
  });
}
