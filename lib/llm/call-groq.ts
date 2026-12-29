import { ChatTurnSchema, type ChatTurn } from "@/lib/schema";
import { DEFAULT_GROQ_MODEL, PROVIDER_TIMEOUT_MS } from "./constants";
import { extractJsonObject } from "./extract-json-object";
import { fetchWithTimeout } from "./fetch-with-timeout";

export async function callGroq(
  systemPrompt: string,
  userMessage: string,
): Promise<ChatTurn> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY belum disetel");

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const res = await fetchWithTimeout(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
    },
    PROVIDER_TIMEOUT_MS,
  );

  if (!res.ok) {
    throw new Error(`Groq HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Respons Groq kosong");
  }

  const parsed = extractJsonObject(text);
  return ChatTurnSchema.parse({
    ...(parsed as Record<string, unknown>),
    providerUsed: "groq",
  });
}
