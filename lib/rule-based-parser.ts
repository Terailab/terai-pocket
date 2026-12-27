import {
  type ChatTurn,
  type CustomChartDraft,
  type CustomChartMetric,
  type CustomChartType,
  type PaymentMethod,
  type PendingDraftRef,
  type SummarySnapshot,
  type TransactionCategory,
  type TransactionDraft,
  type TransactionType,
} from "./schema";
import { formatRupiah } from "./finance-engine";
import { FOLLOW_UP_TEMPLATES } from "./follow-up-prompts";

const INVESTMENT_KEYWORDS = [
  "saham",
  "kripto",
  "crypto",
  "bitcoin",
  "btc",
  "ethereum",
  "reksa dana",
  "reksadana",
  "obligasi",
  "sbri",
  "ori ",
  "sukuk",
  "trading",
  "forex",
  "cfd",
  "futures",
  "leverage",
  "investasi",
  "rekomendasi investasi",
  "beli bbca",
  "beli tlkm",
  "beli goto",
  "altcoin",
  "memecoin",
  "imbal hasil",
  "return tinggi",
];

const QUERY_KEYWORDS = [
  "boros",
  "paling besar",
  "terbesar",
  "rekap",
  "ringkasan",
  "ringkas",
  "laporan",
  "total pengeluaran",
  "total pemasukan",
  "totalnya",
  "pengeluaranku",
  "pemasukanku",
  "berapa pengeluaran",
  "berapa pemasukan",
  "sisa anggaran",
  "sisa budget",
  "sisa uang",
  "sisa duit",
  "sisa saldo",
  "cek saldo",
  "cek keuangan",
  "keuanganku",
  "kondisi keuangan",
  "keuangan saya",
  "batas harian",
  "safe spend",
  "harian",
  "bulan ini",
  "minggu ini",
  "evaluasi",
  "analisis",
  "aman",
];

const ADVICE_KEYWORDS = [
  "saran",
  "hemat",
  "tips",
  "gimana cara",
  "bagaimana cara",
  "mengurangi",
  "pangkas",
  "kontrol",
  "bocor",
  "cashflow",
  "nabung",
  "menabung",
  "atur uang",
  "kelola uang",
  "rekomendasi",
];

const INCOME_KEYWORDS = [
  "gaji",
  "gajian",
  "bonus",
  "thr",
  "freelance",
  "proyek",
  "project",
  "fee",
  "komisi",
  "cashback",
  "refund",
  "dikirim ortu",
  "transferan ortu",
  "uang saku",
  "pemasukan",
  "masuk",
  "dapat transfer",
  "terima",
  "dikasih",
  "jual",
  "omzet",
];

const EXPENSE_KEYWORDS = [
  "beli",
  "bayar",
  "makan",
  "minum",
  "kopi",
  "ngopi",
  "jajan",
  "snack",
  "sarapan",
  "lunch",
  "dinner",
  "gofood",
  "grabfood",
  "shopeefood",
  "gojek",
  "grab",
  "ojol",
  "bensin",
  "parkir",
  "tol",
  "kereta",
  "krl",
  "mrt",
  "transjakarta",
  "bus",
  "kos",
  "kost",
  "kontrakan",
  "listrik",
  "token",
  "wifi",
  "internet",
  "pulsa",
  "kuota",
  "air",
  "pdam",
  "langganan",
  "netflix",
  "spotify",
  "youtube",
  "bioskop",
  "nonton",
  "game",
  "topup",
  "top up",
  "checkout",
  "belanja",
  "indomaret",
  "alfamart",
  "supermarket",
  "obat",
  "apotek",
  "dokter",
  "klinik",
  "gym",
  "buku",
  "kursus",
  "bootcamp",
  "kuliah",
  "ukt",
  "keluar",
  "pengeluaran",
  "habis",
  "kirim",
  "transfer ke",
  "tf ke",
];

const AMBIGUOUS_TRANSFER_KEYWORDS = ["tf ", "transfer ", "trf "];

const CATEGORY_RULES: Array<{ category: TransactionCategory; keywords: string[] }> = [
  {
    category: "Gaji & Bonus",
    keywords: [
      "gaji",
      "gajian",
      "bonus",
      "thr",
      "freelance",
      "komisi",
      "uang saku",
      "omzet",
    ],
  },
  {
    category: "Tagihan & Kos",
    keywords: [
      "kos",
      "kost",
      "kontrakan",
      "sewa",
      "listrik",
      "token",
      "wifi",
      "internet",
      "pulsa",
      "kuota",
      "air",
      "pdam",
      "bpjs",
      "iuran",
      "cicilan",
    ],
  },
  {
    category: "Makanan & Minuman",
    keywords: [
      "kopi",
      "ngopi",
      "es teh",
      "boba",
      "matcha",
      "makan",
      "warteg",
      "padang",
      "bakso",
      "mie",
      "nasi",
      "ayam",
      "roti",
      "sarapan",
      "jajan",
      "cemilan",
      "snack",
      "gofood",
      "grabfood",
      "shopeefood",
      "kafe",
      "cafe",
      "resto",
      "minum",
      "galon",
    ],
  },
  {
    category: "Transportasi",
    keywords: [
      "gojek",
      "goride",
      "gocar",
      "grab",
      "grabride",
      "grabcar",
      "ojol",
      "bensin",
      "pertalite",
      "pertamax",
      "parkir",
      "tol",
      "krl",
      "mrt",
      "lrt",
      "transjakarta",
      "tj",
      "bus",
      "kereta",
      "tiket pesawat",
      "servis motor",
      "oli",
    ],
  },
  {
    category: "Hiburan",
    keywords: [
      "netflix",
      "spotify",
      "disney",
      "youtube premium",
      "bioskop",
      "nonton",
      "konser",
      "game",
      "steam",
      "topup game",
      "top up game",
      "healing",
      "nongkrong",
    ],
  },
  {
    category: "Kesehatan",
    keywords: [
      "obat",
      "apotek",
      "dokter",
      "klinik",
      "rumah sakit",
      "rs",
      "vitamin",
      "skincare",
      "gym",
      "olahraga",
    ],
  },
  {
    category: "Pendidikan",
    keywords: [
      "buku",
      "kursus",
      "kelas",
      "bootcamp",
      "seminar",
      "kuliah",
      "ukt",
      "spp",
      "alat tulis",
      "fotokopi",
      "print",
    ],
  },
  {
    category: "Belanja",
    keywords: [
      "belanja",
      "indomaret",
      "alfamart",
      "supermarket",
      "tokped",
      "tokopedia",
      "shopee",
      "lazada",
      "baju",
      "celana",
      "sepatu",
      "tas",
      "elektronik",
      "sabun",
      "shampoo",
      "checkout",
    ],
  },
];

export function isInvestmentQuestion(text: string): boolean {
  const lower = ` ${text.toLowerCase()} `;
  return INVESTMENT_KEYWORDS.some((kw) => lower.includes(kw));
}

export function buildInvestmentRefusal(summary: SummarySnapshot): ChatTurn {
  const safeTip =
    summary.dailySafeSpend > 0
      ? `Saat ini jatah aman harianmu sekitar **${formatRupiah(summary.dailySafeSpend)}/hari** untuk sisa ${summary.daysLeftInMonth} hari bulan ini.`
      : "Kamu bisa mulai dari merapikan catatan pemasukan dan pengeluaran bulan ini.";

  return {
    intent: "refuse_investment",
    reply: `Maaf, saya tidak bisa memberi saran investasi seperti saham, kripto, atau obligasi.\n\nSaya hanya membantu mencatat dan merapikan uang harianmu. ${safeTip}`,
    transactions: [],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.topSpending.label,
      FOLLOW_UP_TEMPLATES.savingAdvice.label,
    ],
    providerUsed: "rule-based",
  };
}

function parseIndonesianNumberToken(rawNum: string, unit: string): number {
  let normalized = rawNum.trim().toLowerCase();
  const u = unit.trim().toLowerCase();

  // If unit exists (jt/rb/k/ribu/juta), comma/dot is usually decimal (e.g. 6,5jt or 1.2jt)
  if (u) {
    if (normalized.includes(",") && normalized.includes(".")) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else if (normalized.includes(",")) {
      normalized = normalized.replace(",", ".");
    }
    const base = Number.parseFloat(normalized);
    if (!Number.isFinite(base)) return 0;
    if (u === "jt" || u === "juta" || u === "m") return Math.round(base * 1_000_000);
    if (u === "rb" || u === "ribu" || u === "k") return Math.round(base * 1_000);
    return Math.round(base);
  }

  // No unit: dots/commas are usually thousand separators like 25.000 or 1,200,000
  if (/^\d{1,3}(\.\d{3})+$/.test(normalized)) {
    return Number.parseInt(normalized.replace(/\./g, ""), 10);
  }
  if (/^\d{1,3}(,\d{3})+$/.test(normalized)) {
    return Number.parseInt(normalized.replace(/,/g, ""), 10);
  }
  const digitsOnly = normalized.replace(/[.,]/g, "");
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

const INDONESIAN_WORD_UNITS: Record<string, number> = {
  nol: 0,
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
  sebelas: 11,
};

function parseIndonesianNumberWordsSegment(words: string[]): number {
  let total = 0;
  let current = 0;
  let i = 0;

  while (i < words.length) {
    const w = words[i];
    if (w in INDONESIAN_WORD_UNITS) {
      current += INDONESIAN_WORD_UNITS[w];
    } else if (w === "belas") {
      current = current === 0 ? 10 : current + 10;
    } else if (w === "puluh") {
      current = (current === 0 ? 1 : current) * 10;
    } else if (w === "seratus") {
      current += 100;
    } else if (w === "ratus") {
      current = (current === 0 ? 1 : current) * 100;
    } else if (w === "seribu") {
      total += 1000;
      current = 0;
    } else if (w === "ribu") {
      total += (current === 0 ? 1 : current) * 1000;
      current = 0;
    } else if (w === "sejuta") {
      total += 1_000_000;
      current = 0;
    } else if (w === "juta") {
      total += (current === 0 ? 1 : current) * 1_000_000;
      current = 0;
    } else if (w === "setengah") {
      const next = words[i + 1];
      if (next === "juta") {
        total += current * 1_000_000 + 500_000;
        current = 0;
        i += 1;
      } else if (next === "ribu") {
        total += current * 1000 + 500;
        current = 0;
        i += 1;
      }
    }
    i += 1;
  }

  return total + current;
}

function extractSpokenIndonesianAmount(
  text: string,
): { amount: number; matched: string } | null {
  const slangPatterns: Array<{ regex: RegExp; amount: number }> = [
    { regex: /\bseceng\b/i, amount: 1_000 },
    { regex: /\bgoceng\b/i, amount: 5_000 },
    { regex: /\bceban\b/i, amount: 10_000 },
    { regex: /\bgoban\b/i, amount: 50_000 },
    { regex: /\bgocap\s*(?:ribu|rb)?\b/i, amount: 50_000 },
  ];

  for (const { regex, amount } of slangPatterns) {
    const m = text.match(regex);
    if (m?.[0]) {
      return { amount, matched: m[0] };
    }
  }

  const wordToken =
    "(?:nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|sejuta|juta|setengah)";
  const phraseRegex = new RegExp(`\\b(${wordToken}(?:\\s+${wordToken})*)\\b`, "gi");

  let best: { amount: number; matched: string } | null = null;
  let match: RegExpExecArray | null;

  while ((match = phraseRegex.exec(text)) !== null) {
    const phrase = match[1] ?? "";
    const words = phrase.toLowerCase().split(/\s+/).filter(Boolean);
    const hasMultiplier = words.some((w) =>
      ["seribu", "ribu", "sejuta", "juta", "ratus", "seratus"].includes(w),
    );
    if (!hasMultiplier) continue;

    const amount = parseIndonesianNumberWordsSegment(words);
    if (amount >= 500 && (!best || amount > best.amount)) {
      best = { amount, matched: phrase };
    }
  }

  return best;
}

export function extractAmount(text: string): { amount: number; matched: string } | null {
  const regex =
    /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d{1,3})?)\s*(juta|jt|ribu|rb|k)?\b/gi;

  let best: { amount: number; matched: string; score: number } | null = null;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawNum = match[1] ?? "";
    const unit = match[2] ?? "";
    const fullMatch = match[0] ?? "";
    const value = parseIndonesianNumberToken(rawNum, unit);
    if (value <= 0) continue;

    // Ignore tiny standalone numbers likely representing quantities/dates (e.g. "2 hari lalu", "1x")
    const hasRp = /rp/i.test(fullMatch);
    if (!unit && !hasRp && value < 500) continue;

    const score = (unit ? 3 : 0) + (hasRp ? 3 : 0) + (value >= 1000 ? 1 : 0);
    if (!best || score > best.score || (score === best.score && value > best.amount)) {
      best = { amount: value, matched: fullMatch, score };
    }
  }

  if (best) {
    return { amount: best.amount, matched: best.matched };
  }

  return extractSpokenIndonesianAmount(text);
}

function detectPaymentMethod(text: string): PaymentMethod {
  const lower = text.toLowerCase();
  if (/\bqris\b/.test(lower)) return "QRIS";
  if (/\b(cash|tunai|kontan)\b/.test(lower)) return "Tunai";
  if (/\b(gopay|ovo|dana|shopeepay|spay|linkaja|e-wallet|ewallet)\b/.test(lower)) {
    return "E-Wallet";
  }
  if (/\b(kartu kredit|credit card|\bcc\b)\b/.test(lower)) return "Kartu Kredit";
  if (/\bdebit\b/.test(lower)) return "Debit";
  if (/\b(transfer|trf|tf|bca|mandiri|bri|bni|bsi|seabank|jago|jenius)\b/.test(lower)) {
    return "Transfer";
  }
  return "Tidak diketahui";
}

function inferOccurredAt(text: string, todayIso: string): string {
  const lower = text.toLowerCase();
  const [y, m, d] = todayIso.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);

  if (lower.includes("kemarin lusa")) {
    date.setDate(date.getDate() - 2);
  } else if (lower.includes("kemarin")) {
    date.setDate(date.getDate() - 1);
  } else {
    const daysAgoMatch = lower.match(/(\d+)\s*hari\s*lalu/);
    if (daysAgoMatch) {
      const days = Math.min(30, Number.parseInt(daysAgoMatch[1], 10));
      if (days > 0) date.setDate(date.getDate() - days);
    }
  }

  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function detectType(text: string): {
  type: TransactionType;
  ambiguous: boolean;
} {
  const lower = ` ${text.toLowerCase()} `;
  const hasIncome = INCOME_KEYWORDS.some((kw) => lower.includes(kw));
  const hasExpense = EXPENSE_KEYWORDS.some((kw) => lower.includes(kw));

  if (hasIncome && !hasExpense) return { type: "income", ambiguous: false };
  if (hasExpense && !hasIncome) return { type: "expense", ambiguous: false };

  // Check ambiguous transfer phrases like "tf budi 100rb" without "ke" or "dari"
  const isAmbiguousTransfer =
    AMBIGUOUS_TRANSFER_KEYWORDS.some((kw) => lower.includes(kw)) &&
    !lower.includes(" ke ") &&
    !lower.includes(" dari ");

  if (isAmbiguousTransfer) return { type: "expense", ambiguous: true };
  if (hasIncome && hasExpense) return { type: "expense", ambiguous: true };

  // Default: bare "kopi 24rb" or "kos 800k" is typically expense
  return { type: "expense", ambiguous: false };
}

function detectCategory(text: string, type: TransactionType): TransactionCategory {
  const lower = text.toLowerCase();
  if (type === "income") {
    const salaryMatch = CATEGORY_RULES[0].keywords.some((kw) => lower.includes(kw));
    return salaryMatch ? "Gaji & Bonus" : "Lainnya";
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.category === "Gaji & Bonus") continue;
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.category;
    }
  }
  return "Lainnya";
}

function cleanNote(raw: string, matchedAmount?: string): string {
  let note = raw;
  if (matchedAmount) {
    note = note.replace(matchedAmount, " ");
  }
  note = note
    .replace(/^catat\s+(?:pengeluaran|pemasukan|transaksi)\s+/i, "")
    .replace(
      /\b(qris|cash|tunai|kontan|transfer|trf|tf|gopay|ovo|dana|shopeepay|spay|linkaja|debit|kemarin lusa|kemarin|hari ini|tadi pagi|tadi siang|tadi malam|tadi|barusan)\b/gi,
      " ",
    )
    .replace(/\b(\d+)\s*hari\s*lalu\b/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/^[,.\-–\s]+|[,.\-–\s]+$/g, "")
    .trim();

  if (!note) {
    return raw.trim().slice(0, 80);
  }
  return (note.charAt(0).toUpperCase() + note.slice(1)).slice(0, 80);
}

function buildSummaryReply(summary: SummarySnapshot, isAdvice: boolean): ChatTurn {
  const lines: string[] = [];

  if (summary.confirmedCount === 0) {
    return {
      intent: isAdvice ? "advice" : "query_summary",
      reply: `Belum ada catatan di **${summary.monthLabel}**. Coba ketik misalnya *"gajian 6,5jt"* atau *"kopi 24rb qris"*.`,
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.logIncome.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
      ],
      providerUsed: "rule-based",
    };
  }

  lines.push(`Ringkasan **${summary.monthLabel}**:`);
  lines.push(`- Uang masuk: **${formatRupiah(summary.income)}**`);
  lines.push(`- Uang keluar: **${formatRupiah(summary.expense)}**`);
  lines.push(
    `- Sisa anggaran: **${formatRupiah(summary.remainingBudget)}** (${summary.budgetSource === "manual" ? "dari anggaran pilihanmu" : "dari uang masuk bulan ini"})`,
  );
  lines.push(
    `- Jatah aman per hari: **${formatRupiah(summary.dailySafeSpend)}** (${summary.daysLeftInMonth} hari tersisa)`,
  );

  if (summary.topCategory) {
    lines.push(
      `\nPengeluaran terbesar ada di **${summary.topCategory.category}** sebesar **${formatRupiah(summary.topCategory.total)}** (${summary.topCategory.sharePercent.toFixed(0)}%).`,
    );
  }

  if (summary.draftCount > 0) {
    lines.push(
      `Ada **${summary.draftCount} catatan yang perlu dicek** di tab Laporan sebelum ikut dihitung.`,
    );
  }

  if (isAdvice || summary.adviceTips.length > 0) {
    lines.push("\n**Saran hemat:**");
    for (const tip of summary.adviceTips) {
      lines.push(`- ${tip}`);
    }
  }

  return {
    intent: isAdvice ? "advice" : "query_summary",
    reply: lines.join("\n"),
    transactions: [],
    suggestedFollowUps: isAdvice
      ? [
          FOLLOW_UP_TEMPLATES.topSpending.label,
          FOLLOW_UP_TEMPLATES.logExpense.label,
        ]
      : [
          FOLLOW_UP_TEMPLATES.savingAdvice.label,
          FOLLOW_UP_TEMPLATES.logExpense.label,
        ],
    providerUsed: "rule-based",
  };
}

function tryResolvePendingDraft(
  message: string,
  pendingDraft: PendingDraftRef,
): ChatTurn | null {
  const lower = message.trim().toLowerCase();
  const amountInfo = extractAmount(message);

  // Check if user only clarifies direction ("keluar", "pengeluaran", "masuk", "pemasukan")
  const explicitIncome = /^(masuk|pemasukan|income|terima|dikasih)\b/.test(lower);
  const explicitExpense = /^(keluar|pengeluaran|expense|bayar|kirim)\b/.test(lower);

  if (pendingDraft.amount <= 0 && amountInfo) {
    const resolvedType = explicitIncome
      ? "income"
      : explicitExpense
        ? "expense"
        : pendingDraft.type;
    const method = detectPaymentMethod(message);
    const draft: TransactionDraft = {
      type: resolvedType,
      amount: amountInfo.amount,
      category: pendingDraft.category,
      paymentMethod:
        method !== "Tidak diketahui" ? method : pendingDraft.paymentMethod,
      note: pendingDraft.note,
      occurredAt: pendingDraft.occurredAt,
      confidence: 0.92,
      needsConfirmation: false,
    };

    return {
      intent: "log_transaction",
      reply: `Sudah dilengkapi! **${draft.note}** dicatat **${formatRupiah(draft.amount)}** (${draft.type === "income" ? "Uang masuk" : "Uang keluar"} · ${draft.category}).`,
      transactions: [draft],
      resolvesPendingDraft: true,
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.topSpending.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
      ],
      providerUsed: "rule-based",
    };
  }

  if (pendingDraft.amount > 0 && (explicitIncome || explicitExpense)) {
    const resolvedType: TransactionType = explicitIncome ? "income" : "expense";
    const draft: TransactionDraft = {
      type: resolvedType,
      amount: pendingDraft.amount,
      category:
        resolvedType === "income" && pendingDraft.category === "Lainnya"
          ? "Lainnya"
          : pendingDraft.category,
      paymentMethod: pendingDraft.paymentMethod,
      note: pendingDraft.note,
      occurredAt: pendingDraft.occurredAt,
      confidence: 0.92,
      needsConfirmation: false,
    };

    return {
      intent: "log_transaction",
      reply: `Oke, transaksi **"${draft.note}"** dikonfirmasi sebagai **${resolvedType === "income" ? "Pemasukan" : "Pengeluaran"}** sebesar **${formatRupiah(draft.amount)}**.`,
      transactions: [draft],
      resolvesPendingDraft: true,
      providerUsed: "rule-based",
    };
  }

  return null;
}

function splitMultiTransactions(message: string): string[] {
  // Split on newline or semicolon first
  const primary = message
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const part of primary) {
    // Only split on " dan " if both sides appear to contain monetary amounts
    if (/\s+dan\s+/i.test(part)) {
      const subParts = part.split(/\s+dan\s+/i).map((s) => s.trim());
      if (subParts.length >= 2 && subParts.every((p) => extractAmount(p) !== null)) {
        chunks.push(...subParts);
        continue;
      }
    }
    chunks.push(part);
  }
  return chunks.slice(0, 5);
}

function detectChartRequest(text: string): ChatTurn | null {
  const lower = text.toLowerCase();
  const hasChartWord = /\b(chart|grafik|diagram|visualisasi)\b/.test(lower);
  if (!hasChartWord) return null;

  const wantsRemove = /\b(hapus|hilangkan|buang|tutup|remove|delete)\b/.test(lower);
  if (wantsRemove) {
    const query = lower
      .replace(/\b(hapus|hilangkan|buang|tutup|remove|delete|chart|grafik|diagram|visualisasi|di|laporan|yang|dong|ya|aja|tolong)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return {
      intent: "remove_chart",
      reply: query
        ? `Oke, saya hapus chart yang cocok dengan **"${query}"** dari tab Laporan.`
        : "Oke, saya hapus chart tambahan terakhir dari tab Laporan.",
      transactions: [],
      removeChartQuery: query || "__last__",
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.addChart.label,
        FOLLOW_UP_TEMPLATES.topSpending.label,
      ],
      providerUsed: "rule-based",
    };
  }

  const wantsAdd =
    /\b(tambah|tambahkan|buat|buatkan|bikin|tampilkan|munculkan|pasang|kasih|mau|ingin|pengen|lihat)\b/.test(
      lower,
    ) || hasChartWord;

  if (!wantsAdd) return null;

  // Detect chart type
  let chartType: CustomChartType = "bar";
  if (/\b(pie|donat|donut|lingkaran|bulat)\b/.test(lower)) {
    chartType = "donut";
  } else if (/\b(garis|line)\b/.test(lower)) {
    chartType = "line";
  } else if (/\b(area)\b/.test(lower)) {
    chartType = "area";
  } else if (/\b(bar|batang|kolom)\b/.test(lower)) {
    chartType = "bar";
  }

  // Detect optional category filter
  let categoryFilter: TransactionCategory | undefined;
  for (const rule of CATEGORY_RULES) {
    if (rule.category === "Gaji & Bonus") continue;
    const catLower = rule.category.toLowerCase();
    if (
      lower.includes(catLower) ||
      (rule.category === "Makanan & Minuman" &&
        /\b(makan|makanan|minum|minuman|kopi|f&b|kuliner|jajan)\b/.test(lower)) ||
      (rule.category === "Tagihan & Kos" && /\b(kos|kost|tagihan|listrik|wifi)\b/.test(lower)) ||
      (rule.category === "Transportasi" && /\b(transport|transportasi|ojol|bensin)\b/.test(lower)) ||
      (rule.category === "Hiburan" && /\b(hiburan|nonton|netflix|game)\b/.test(lower)) ||
      (rule.category === "Belanja" && /\b(belanja|shopping)\b/.test(lower)) ||
      (rule.category === "Kesehatan" && /\b(kesehatan|obat|apotek)\b/.test(lower)) ||
      (rule.category === "Pendidikan" && /\b(pendidikan|buku|kursus|kuliah)\b/.test(lower))
    ) {
      categoryFilter = rule.category;
      break;
    }
  }

  // Detect metric
  let metric: CustomChartMetric = "expense_by_category";
  let title = "Pengeluaran per kategori";
  let subtitle = "Ringkasan bulan berjalan";
  let limit: number | undefined;
  let color = "#422AF8";

  const topMatch = lower.match(/\btop\s*(\d{1,2})\b/);
  if (/\b(cara bayar|metode|pembayaran|qris|ewallet|e-wallet|transfer|tunai)\b/.test(lower)) {
    metric = "expense_by_payment";
    title = categoryFilter ? `Cara bayar ${categoryFilter}` : "Cara bayar terbanyak";
    subtitle = "Perbandingan metode pembayaran";
    color = "#0ea5e9";
  } else if (/\b(terbesar|paling besar|termahal|top\s*\d+)\b/.test(lower)) {
    metric = "top_expenses";
    limit = topMatch ? Math.min(10, Math.max(3, Number(topMatch[1]))) : 5;
    title = categoryFilter
      ? `Top ${limit} ${categoryFilter}`
      : `Top ${limit} pengeluaran terbesar`;
    subtitle = "Urutan dari nominal paling tinggi";
    color = "#f97316";
  } else if (/\b(minggu|mingguan|pekan|per minggu)\b/.test(lower)) {
    metric = "expense_weekly";
    title = categoryFilter ? `${categoryFilter} per minggu` : "Pengeluaran per minggu";
    subtitle = "Total belanja tiap pekan";
    color = "#6366f1";
  } else if (/\b(masuk.*keluar|keluar.*masuk|pemasukan.*pengeluaran|vs)\b/.test(lower)) {
    metric = "income_vs_expense_daily";
    title = "Uang masuk vs keluar";
    subtitle = "Perbandingan harian bulan ini";
    color = "#422AF8";
  } else if (/\b(hari|harian|tanggal|per hari|tren)\b/.test(lower) || categoryFilter) {
    metric = "expense_daily";
    title = categoryFilter ? `${categoryFilter} harian` : "Pengeluaran harian";
    subtitle = categoryFilter
      ? `Khusus kategori ${categoryFilter}`
      : "Pergerakan pengeluaran tiap tanggal";
    color = "#422AF8";
    if (!/\b(bar|batang|pie|donat)\b/.test(lower)) {
      chartType = "area";
    }
  } else if (/\b(kategori|pos)\b/.test(lower)) {
    metric = "expense_by_category";
    title = "Pengeluaran per kategori";
    subtitle = "Perbandingan pos terbesar";
    if (!/\b(bar|batang|garis|line|area)\b/.test(lower)) {
      chartType = "donut";
    }
  }

  const chart: CustomChartDraft = {
    title,
    subtitle,
    chartType,
    metric,
    ...(categoryFilter ? { categoryFilter } : {}),
    ...(limit ? { limit } : {}),
    color,
  };

  const typeWord =
    chartType === "donut"
      ? "donat"
      : chartType === "line"
        ? "garis"
        : chartType === "area"
          ? "area"
          : "batang";

  return {
    intent: "add_chart",
    reply: `Siap! Chart ${typeWord} **"${title}"** sudah saya tambahkan ke tab **Laporan**. Kamu juga bisa ganti model grafiknya langsung di kartu chart.`,
    transactions: [],
    chartsToAdd: [chart],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.addChart.label,
      FOLLOW_UP_TEMPLATES.monthlySummary.label,
    ],
    providerUsed: "rule-based",
  };
}

function detectChitchat(trimmed: string): ChatTurn | null {
  const lower = trimmed.toLowerCase();

  if (
    /^(halo|hai|hi|hello|pagi|siang|sore|malam|assalamualaikum|permisi|tes|test|apa kabar|gimana kabarnya|halo apa kabar)[!.?\s]*$/i.test(
      trimmed,
    ) ||
    /\b(apa kabar|gimana kabar)\b/i.test(lower)
  ) {
    return {
      intent: "chitchat",
      reply:
        "Halo! Saya siap bantu catat pengeluaran/pemasukan dan cek kondisi keuanganmu. Ketik atau ucapkan saja transaksinya, misalnya *\"kopi 24rb qris\"*, atau tanya *\"keuanganku bulan ini aman?\"*.",
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.logExpense.label,
        FOLLOW_UP_TEMPLATES.topSpending.label,
        FOLLOW_UP_TEMPLATES.savingAdvice.label,
      ],
      providerUsed: "rule-based",
    };
  }

  if (
    /^(terima kasih|makasih|makasi|thanks|thank you|thx|oke|ok|siap|sip|mantap|bagus|keren|baik)(\s+(ya|bang|min|kak|bot))?[!.?\s]*$/i.test(
      trimmed,
    )
  ) {
    return {
      intent: "chitchat",
      reply:
        "Sama-sama! Kalau ada transaksi baru atau mau cek ringkasan bulan ini, tinggal kirim saja ya.",
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.monthlySummary.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
      ],
      providerUsed: "rule-based",
    };
  }

  if (
    /\b(kamu siapa|siapa kamu|bisa apa|apa saja fitur|cara pakai|gimana pakai|panduan|bantuan|help)\b/i.test(
      lower,
    )
  ) {
    return {
      intent: "chitchat",
      reply:
        "Saya **Terai Pocket**, asisten pencatatan keuangan harian. Kamu bisa:\n- Catat transaksi cepat: *\"kopi 24rb qris\"* atau *\"gajian 6,5jt\"*\n- Tanya ringkasan & saran: *\"bulan ini paling boros di mana?\"*\n- Tambah grafik di tab Laporan: *\"tambah chart mingguan\"*",
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.monthlySummary.label,
        FOLLOW_UP_TEMPLATES.addChart.label,
      ],
      providerUsed: "rule-based",
    };
  }

  return null;
}

function isMetaLoggingIntent(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /\b(mau|ingin|pengen|cara|tolong|bantu|gimana)\s+(catat|nyatat|mencatat|input|masukkin|tulis)\b/.test(
      lower,
    ) && !/\b(kopi|makan|minum|beli|bayar|bensin|kos|listrik|gaji|bonus)\b/.test(lower)
  );
}

export function parseWithRules(params: {
  message: string;
  todayIso: string;
  pendingDraft?: PendingDraftRef | null;
  summarySnapshot: SummarySnapshot;
}): ChatTurn {
  const { message, todayIso, pendingDraft, summarySnapshot } = params;
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // 1. Non-investment guardrail always checked first
  if (isInvestmentQuestion(trimmed)) {
    return buildInvestmentRefusal(summarySnapshot);
  }

  // 1b. Chat-to-Chart requests (add/remove custom chart in Laporan tab)
  const chartTurn = detectChartRequest(trimmed);
  if (chartTurn) {
    return chartTurn;
  }

  // 2. Try resolving pending draft if user gave a short answer
  if (pendingDraft) {
    const resolved = tryResolvePendingDraft(trimmed, pendingDraft);
    if (resolved) return resolved;

    // Avoid creating duplicate amount=0 draft if user only replies "pengeluaran"/"pemasukan"
    if (
      pendingDraft.amount <= 0 &&
      /^(masuk|pemasukan|income|keluar|pengeluaran|expense)[!.?\s]*$/i.test(trimmed)
    ) {
      return {
        intent: "clarify_transaction",
        reply: `Oke, untuk **"${pendingDraft.note}"** nominalnya berapa rupiah?`,
        transactions: [],
        clarificationQuestion: `Nominal untuk "${pendingDraft.note}" berapa rupiah?`,
        suggestedFollowUps: [FOLLOW_UP_TEMPLATES.fillAmount.label],
        providerUsed: "rule-based",
      };
    }
  }

  // 3. Check greeting / gratitude / help / capability questions
  const chitchatTurn = detectChitchat(trimmed);
  if (chitchatTurn) {
    return chitchatTurn;
  }

  // 4. Summary / advice questions (only when no obvious transaction amount is included)
  const hasAmount = extractAmount(trimmed) !== null;
  const wantsAdvice = ADVICE_KEYWORDS.some((kw) => lower.includes(kw));
  const wantsQuery = QUERY_KEYWORDS.some((kw) => lower.includes(kw));
  const isQuestion = trimmed.includes("?") || /^(berapa|dimana|di mana|apa|apakah|kenapa|gimana|bagaimana|cek)\b/i.test(trimmed);

  if ((wantsAdvice || wantsQuery) && (!hasAmount || isQuestion)) {
    return buildSummaryReply(summarySnapshot, wantsAdvice);
  }

  // 4b. Meta request like "saya mau catat pengeluaran" without item/amount
  if (!hasAmount && isMetaLoggingIntent(trimmed)) {
    return {
      intent: "chitchat",
      reply:
        "Silakan langsung tulis atau ucapkan transaksi dan nominalnya, misalnya *\"makan siang 25rb cash\"* atau *\"gajian 6,5jt\"*.",
      transactions: [],
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.logExpense.label,
        FOLLOW_UP_TEMPLATES.logIncome.label,
      ],
      providerUsed: "rule-based",
    };
  }

  // 5. Parse transaction(s)
  const chunks = splitMultiTransactions(trimmed);
  const drafts: TransactionDraft[] = [];

  for (const chunk of chunks) {
    const amountInfo = extractAmount(chunk);
    const { type, ambiguous: typeAmbiguous } = detectType(chunk);
    const paymentMethod = detectPaymentMethod(chunk);
    const occurredAt = inferOccurredAt(chunk, todayIso);
    const category = detectCategory(chunk, type);
    const note = cleanNote(chunk, amountInfo?.matched);

    if (!amountInfo) {
      // Check whether this actually looks like a transaction attempt missing an amount
      const looksLikeTransaction =
        INCOME_KEYWORDS.some((kw) => chunk.toLowerCase().includes(kw)) ||
        EXPENSE_KEYWORDS.some((kw) => chunk.toLowerCase().includes(kw)) ||
        paymentMethod !== "Tidak diketahui";

      if (looksLikeTransaction) {
        drafts.push({
          type,
          amount: 0,
          category,
          paymentMethod,
          note,
          occurredAt,
          confidence: 0.45,
          needsConfirmation: true,
        });
      }
      continue;
    }

    const needsConfirmation = typeAmbiguous;
    const confidence = needsConfirmation
      ? 0.58
      : category === "Lainnya" && paymentMethod === "Tidak diketahui"
        ? 0.78
        : 0.92;

    drafts.push({
      type,
      amount: amountInfo.amount,
      category,
      paymentMethod,
      note,
      occurredAt,
      confidence,
      needsConfirmation,
    });
  }

  // Ambiguous draft handling (FR-02: max 1 short clarification question)
  if (drafts.length > 0 && drafts.some((d) => d.needsConfirmation)) {
    const firstDraft = drafts.find((d) => d.needsConfirmation)!;
    const clarificationQuestion =
      firstDraft.amount <= 0
        ? `Nominal untuk "${firstDraft.note}" berapa rupiah?`
        : `Transaksi "${firstDraft.note}" (${formatRupiah(firstDraft.amount)}) ini termasuk **pemasukan** atau **pengeluaran**?`;

    return {
      intent: "clarify_transaction",
      reply: `Saya simpan dulu sebagai **perlu dicek** supaya totalnya tetap akurat. ${clarificationQuestion}`,
      transactions: drafts,
      clarificationQuestion,
      suggestedFollowUps:
        firstDraft.amount <= 0
          ? [FOLLOW_UP_TEMPLATES.fillAmount.label]
          : [
              FOLLOW_UP_TEMPLATES.markExpense.label,
              FOLLOW_UP_TEMPLATES.markIncome.label,
            ],
      providerUsed: "rule-based",
    };
  }

  if (drafts.length > 0) {
    const summaryLines = drafts.map((d) => {
      const sign = d.type === "income" ? "+" : "-";
      const methodLabel =
        d.paymentMethod !== "Tidak diketahui" ? ` · ${d.paymentMethod}` : "";
      return `- **${d.note}**: ${sign}${formatRupiah(d.amount)} (${d.category}${methodLabel})`;
    });

    const plural = drafts.length > 1 ? `${drafts.length} catatan` : "Berhasil dicatat";
    return {
      intent: "log_transaction",
      reply: `${plural}:\n${summaryLines.join("\n")}`,
      transactions: drafts,
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.logExpense.label,
        FOLLOW_UP_TEMPLATES.topSpending.label,
        FOLLOW_UP_TEMPLATES.savingAdvice.label,
      ],
      providerUsed: "rule-based",
    };
  }

  // Fallback generic response
  return {
    intent: "chitchat",
    reply:
      "Aku belum menangkap nominal atau transaksi dari pesan itu. Coba tulis contoh seperti *\"makan siang 25rb cash\"*, *\"bayar kos 800k\"*, atau tanya *\"rekap bulan ini\"*.",
    transactions: [],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.logExpense.label,
      FOLLOW_UP_TEMPLATES.monthlySummary.label,
    ],
    providerUsed: "rule-based",
  };
}
