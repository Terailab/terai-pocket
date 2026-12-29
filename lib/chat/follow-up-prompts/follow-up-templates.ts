export const FOLLOW_UP_TEMPLATES = {
  logExpense: {
    label: "Catat pengeluaran",
    prompt: "Catat pengeluaran [nama] [nominal] [metode]",
  },
  logIncome: {
    label: "Catat pemasukan",
    prompt: "Catat pemasukan [sumber] [nominal] [metode]",
  },
  monthlySummary: {
    label: "Rekap bulan ini",
    prompt: "Rekap keuangan bulan ini",
  },
  topSpending: {
    label: "Paling boros di mana?",
    prompt: "Bulan ini paling boros di mana?",
  },
  savingAdvice: {
    label: "Saran hemat",
    prompt: "Kasih saran supaya lebih hemat",
  },
  addChart: {
    label: "Tambah chart",
    prompt: "Tambah chart [mingguan / kategori / top 5]",
  },
  fillAmount: {
    label: "Isi nominal",
    prompt: "[nominal] [metode]",
  },
  markExpense: {
    label: "Pengeluaran",
    prompt: "Pengeluaran",
  },
  markIncome: {
    label: "Pemasukan",
    prompt: "Pemasukan",
  },
} as const;
