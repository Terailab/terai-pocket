import { INVESTMENT_KEYWORDS } from "./keywords/investment-keywords";

export function isInvestmentQuestion(text: string): boolean {
  const lower = ` ${text.toLowerCase()} `;
  return INVESTMENT_KEYWORDS.some((kw) => lower.includes(kw));
}
