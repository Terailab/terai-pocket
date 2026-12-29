export type OnboardingStepId = "chat" | "report" | "local";

export type OnboardingStartChoice = "empty" | "demo";

export interface OnboardingStep {
  id: OnboardingStepId;
  eyebrow: string;
  title: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "chat",
    eyebrow: "Catat tanpa ribet",
    title: "Halo, aku Pockets.",
    description:
      "Catat pemasukan dan pengeluaran cukup lewat chat, pakai bahasa sehari-hari seperti ngobrol biasa.",
  },
  {
    id: "report",
    eyebrow: "Laporan otomatis",
    title: "Uangmu jadi lebih kelihatan.",
    description:
      "Sisa anggaran, ringkasan bulanan, grafik, dan catatan yang perlu dicek langsung rapi di tab Laporan.",
  },
  {
    id: "local",
    eyebrow: "Privasi & offline",
    title: "Datamu tetap di perangkatmu.",
    description:
      "Catatan disimpan lokal di perangkat ini dan laporan tetap bisa dibuka saat offline. Chat AI butuh koneksi internet.",
  },
];
