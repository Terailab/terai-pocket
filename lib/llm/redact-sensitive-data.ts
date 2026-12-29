export function redactSensitiveData(text: string): string {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[EMAIL]")
    .replace(/\b(?:\+62|62|08)\d{8,12}\b/g, "[NO_HP]")
    .replace(/\b\d{10,16}\b/g, "[NO_REKENING]");
}
