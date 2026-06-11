import "server-only";
import { cookies, headers } from "next/headers";
import { type Locale, locales, matchLocale } from "./config";

const dictionaries = {
  "fr-CH": () => import("./dictionaries/fr-CH.json").then((m) => m.default),
  "de-CH": () => import("./dictionaries/de-CH.json").then((m) => m.default),
  "it-CH": () => import("./dictionaries/it-CH.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["fr-CH"]>>;

// Resolve the active locale: explicit cookie wins, else Accept-Language auto-detect.
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
  if (cookieLocale && locales.includes(cookieLocale as Locale)) {
    return cookieLocale as Locale;
  }
  const headerStore = await headers();
  return matchLocale(headerStore.get("accept-language"));
}

export async function getDictionary(locale?: Locale): Promise<Dictionary> {
  const loc = locale ?? (await getLocale());
  return dictionaries[loc]();
}
