import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL } from "./constants";
import type { ProviderAvailability } from "./provider-availability";

export function getProviderAvailability(): ProviderAvailability {
  const gemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const groq = Boolean(process.env.GROQ_API_KEY?.trim());

  const chain: string[] = [];
  if (gemini) {
    chain.push(`Gemini (${process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL})`);
  }
  if (groq) {
    chain.push(`Groq (${process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL})`);
  }
  chain.push("Rule-Based Parser");

  return {
    gemini,
    groq,
    ruleBased: true,
    primaryLabel: gemini ? "Gemini" : groq ? "Groq" : "Mode Demo Lokal",
    chain,
  };
}
