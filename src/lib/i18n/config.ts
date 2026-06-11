export const locales = ["fr-CH", "de-CH", "it-CH"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr-CH";

export const localeNames: Record<Locale, string> = {
  "fr-CH": "Français",
  "de-CH": "Deutsch",
  "it-CH": "Italiano",
};

// Map a browser language tag (e.g. "it", "it-IT", "de-AT") to our locale
export function matchLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;
  // Parse "it-IT,it;q=0.9,en;q=0.8" → ordered list of base languages
  const langs = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { base: tag.split("-")[0].toLowerCase(), q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { base } of langs) {
    if (base === "fr") return "fr-CH";
    if (base === "de") return "de-CH";
    if (base === "it") return "it-CH";
  }
  return defaultLocale;
}
