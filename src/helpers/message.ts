export function normalizeMessageText(value: string): string | null {
  const text = value.trim();

  return text === "" ? null : text;
}
