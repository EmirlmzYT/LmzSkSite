export function normalizePhone(value: string) {
  const digits = value.replace(/\D+/g, "");

  if (digits.startsWith("90") && digits.length === 12) {
    return `+${digits}`;
  }

  if (digits.startsWith("0") && digits.length === 11) {
    return `+90${digits.slice(1)}`;
  }

  if (digits.length === 10) {
    return `+90${digits}`;
  }

  return value.trim();
}

export function maskPhone(value: string) {
  const normalized = normalizePhone(value);
  if (normalized.length < 6) return normalized;
  return `${normalized.slice(0, 4)}***${normalized.slice(-3)}`;
}
