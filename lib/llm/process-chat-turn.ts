import type { ChatTurn, PendingDraftRef, SummarySnapshot } from "@/lib/schema";
import {
  buildInvestmentRefusal,
  isInvestmentQuestion,
  parseWithRules,
} from "@/lib/parser";
import { buildSystemPrompt } from "./build-system-prompt";
import { callGemini } from "./call-gemini";
import { callGroq } from "./call-groq";
import { redactSensitiveData } from "./redact-sensitive-data";

export async function processChatTurn(params: {
  message: string;
  todayIso: string;
  pendingDraft?: PendingDraftRef | null;
  summarySnapshot: SummarySnapshot;
}): Promise<ChatTurn> {
  const { message, todayIso, pendingDraft, summarySnapshot } = params;

  if (isInvestmentQuestion(message)) {
    return buildInvestmentRefusal(summarySnapshot);
  }

  const sanitizedMessage = redactSensitiveData(message);
  const systemPrompt = buildSystemPrompt(todayIso, summarySnapshot, pendingDraft);
  const errors: string[] = [];

  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const turn = await callGemini(systemPrompt, sanitizedMessage);
      return turn;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gemini gagal";
      errors.push(msg);
    }
  }

  if (process.env.GROQ_API_KEY?.trim()) {
    try {
      const turn = await callGroq(systemPrompt, sanitizedMessage);
      return errors.length > 0
        ? { ...turn, fallbackReason: `Fallback dari Gemini (${errors[0]})` }
        : turn;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Groq gagal";
      errors.push(msg);
    }
  }

  const ruleTurn = parseWithRules({
    message,
    todayIso,
    pendingDraft,
    summarySnapshot,
  });

  if (errors.length > 0) {
    return {
      ...ruleTurn,
      fallbackReason: `Fallback lokal aktif (${errors.join(" → ")})`,
    };
  }

  return ruleTurn;
}
