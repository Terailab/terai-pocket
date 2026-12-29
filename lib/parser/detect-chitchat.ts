import type { ChatTurn } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function detectChitchat(trimmed: string): ChatTurn | null {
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
