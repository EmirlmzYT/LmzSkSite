const TURKISH_REPLACEMENTS: Record<string, string> = {
  ı: "i",
  İ: "i",
  ğ: "g",
  Ğ: "g",
  ü: "u",
  Ü: "u",
  ş: "s",
  Ş: "s",
  ö: "o",
  Ö: "o",
  ç: "c",
  Ç: "c",
};

export function slugify(value: string) {
  const normalized = value
    .trim()
    .replace(/[ıİğĞüÜşŞöÖçÇ]/g, (char) => TURKISH_REPLACEMENTS[char] ?? char)
    .toLowerCase();

  return normalized
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
