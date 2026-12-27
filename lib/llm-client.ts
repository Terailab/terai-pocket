import {
  ChatTurnSchema,
  PAYMENT_METHODS,
  TRANSACTION_CATEGORIES,
  type ChatTurn,
  type PendingDraftRef,
  type SummarySnapshot,
} from "./schema";
import {
  buildInvestmentRefusal,
  isInvestmentQuestion,
  parseWithRules,
} from "./rule-based-parser";
import { STANDARD_FOLLOW_UP_LABELS } from "./follow-up-prompts";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";
const PROVIDER_TIMEOUT_MS = 8_000;

export interface ProviderAvailability {
  gemini: boolean;
  groq: boolean;
  ruleBased: true;
  primaryLabel: string;
  chain: string[];
}

export function getProviderAvailability(): ProviderAvailability {
  const gemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const groq = Boolean(process.env.GROQ_API_KEY?.trim());

  const chain: string[] = [];
  if (gemini) chain.push(`Gemini (${process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL})`);
  if (groq) chain.push(`Groq (${process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL})`);
  chain.push("Rule-Based Parser");

  return {
    gemini,
    groq,
    ruleBased: true,
    primaryLabel: gemini ? "Gemini" : groq ? "Groq" : "Mode Demo Lokal",
    chain,
  };
}

/**
 * Redacts sensitive sequences (bank account numbers, NIK, email, phone)
 * before sending user text to free-tier external LLM APIs.
 */
export function redactSensitiveData(text: string): string {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[EMAIL]")
    .replace(/\b(?:\+62|62|08)\d{8,12}\b/g, "[NO_HP]")
    .replace(/\b\d{10,16}\b/g, "[NO_REKENING]");
}

function buildSystemPrompt(
  todayIso: string,
  summary: SummarySnapshot,
  pendingDraft?: PendingDraftRef | null,
): string {
  return `Kamu adalah Terai Pocket, asisten pencatatan dan pengelolaan keuangan pribadi berbahasa Indonesia yang ramah, ringkas, dan praktis.

ATURAN WAJIB:
1. Jawab HANYA dalam JSON valid sesuai skema di bawah. Jangan gunakan markdown code fence.
2. Tanggal hari ini: ${todayIso}.
3. Kategori yang diizinkan: ${TRANSACTION_CATEGORIES.join(" | ")}.
4. Metode pembayaran yang diizinkan: ${PAYMENT_METHODS.join(" | ")}.
5. Pahami singkatan nominal Indonesia: "rb"/"k"/"ribu" = *1000, "jt"/"juta" = *1000000, koma/titik desimal seperti "6,5jt" = 6500000.
6. JANGAN PERNAH menghitung ulang angka KPI sendiri — selalu gunakan angka dari SNAPSHOT berikut:
   - Bulan: ${summary.monthLabel}
   - Pemasukan: Rp${summary.income}
   - Pengeluaran: Rp${summary.expense}
   - Sisa Anggaran: Rp${summary.remainingBudget} (sumber: ${summary.budgetSource})
   - Daily Safe Spend: Rp${summary.dailySafeSpend}/hari (${summary.daysLeftInMonth} hari tersisa)
   - Kategori Terbesar: ${summary.topCategory ? `${summary.topCategory.category} (Rp${summary.topCategory.total})` : "Belum ada"}
   - Anomali: ${summary.anomalies.join(" | ") || "Tidak ada"}
   - Potensi Berulang: ${summary.recurringHints.join(" | ") || "Tidak ada"}
7. Jika nominal transaksi atau arah (masuk/keluar) tidak jelas, set needsConfirmation=true, confidence < 0.7, intent="clarify_transaction", amount=0 jika belum diketahui, dan ajukan MAKSIMAL 1 pertanyaan klarifikasi singkat.
8. PESAN NON-TRANSAKSI / TANPA ANGKA: Jika user menyapa, berterima kasih, bertanya kemampuan aplikasi, atau berbincang santai tanpa menyebut transaksi/nominal, set intent="chitchat", transactions=[], dan jawab dengan ramah serta tawarkan contoh singkat. Jika user bertanya kondisi keuangan, ringkasan, atau saran hemat tanpa angka, set intent="query_summary" atau "advice" dengan transactions=[] dan jawab berdasarkan SNAPSHOT.
9. Jangan isi field opsional dengan null; cukup hilangkan field opsional yang tidak digunakan.
10. GUARDRAIL NON-INVESTASI: Jika user meminta rekomendasi saham, kripto, obligasi, reksa dana, forex, atau janji imbal hasil, set intent="refuse_investment", transactions=[], lalu tolak dengan ramah dan arahkan kembali ke kerapian arus kas.
11. CUSTOM CHART (CHAT-TO-CHART): Jika user meminta menambahkan chart/grafik/diagram baru di tab Laporan, set intent="add_chart" dan isi "chartsToAdd" (maks 3) dengan chartType ("bar" | "line" | "area" | "donut") dan metric ("expense_by_category" | "expense_by_payment" | "expense_daily" | "expense_weekly" | "income_vs_expense_daily" | "top_expenses"), opsional categoryFilter, limit (3-12), color hex. Jika user meminta menghapus chart, set intent="remove_chart" dan isi "removeChartQuery". JANGAN pernah membuat kode JavaScript/HTML.
12. REKOMENDASI TINDAK LANJUT (suggestedFollowUps): Selalu isi 2–3 rekomendasi singkat dari daftar standar berikut (JANGAN mencantumkan nominal spesifik seperti "24rb" atau "6,5jt"): ${STANDARD_FOLLOW_UP_LABELS.join(" | ")}.
${pendingDraft ? `13. Ada pending draft yang menunggu klarifikasi: ${JSON.stringify(pendingDraft)}. Jika pesan user menjawab pertanyaan klarifikasi tersebut, set resolvesPendingDraft=true dan lengkapi transaksi dengan needsConfirmation=false.` : ""}

FORMAT JSON:
{
  "intent": "log_transaction" | "clarify_transaction" | "query_summary" | "advice" | "add_chart" | "remove_chart" | "refuse_investment" | "chitchat",
  "reply": "string balasan ramah bahasa Indonesia",
  "transactions": [
    {
      "type": "income" | "expense",
      "amount": number,
      "category": "...",
      "paymentMethod": "...",
      "note": "string singkat",
      "occurredAt": "YYYY-MM-DD",
      "confidence": 0.0-1.0,
      "needsConfirmation": boolean
    }
  ],
  "chartsToAdd": [
    {
      "title": "judul singkat",
      "subtitle": "opsional",
      "chartType": "bar" | "line" | "area" | "donut",
      "metric": "expense_by_category" | "expense_by_payment" | "expense_daily" | "expense_weekly" | "income_vs_expense_daily" | "top_expenses",
      "categoryFilter": "opsional",
      "limit": 5,
      "color": "#422AF8"
    }
  ],
  "removeChartQuery": "opsional kata kunci chart yang dihapus",
  "clarificationQuestion": "opsional, maksimal 1 pertanyaan singkat",
  "resolvesPendingDraft": boolean,
  "adviceTags": ["opsional"],
  "suggestedFollowUps": ["opsional maks 3"]
}`;
}

function stripNulls(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripNulls);
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== null) {
        out[k] = stripNulls(v);
      }
    }
    return out;
  }
  return value;
}

function extractJsonObject(rawText: string): Record<string, unknown> {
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

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(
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

async function callGroq(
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

export async function processChatTurn(params: {
  message: string;
  todayIso: string;
  pendingDraft?: PendingDraftRef | null;
  summarySnapshot: SummarySnapshot;
}): Promise<ChatTurn> {
  const { message, todayIso, pendingDraft, summarySnapshot } = params;

  // Hard deterministic guardrail before hitting any external LLM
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
