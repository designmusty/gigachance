"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/lib/i18n/actions";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";

export function LanguageSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function change(locale: Locale) {
    startTransition(async () => {
      await setLocale(locale);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-1 text-xs">
      {locales.map((loc) => (
        <button
          key={loc}
          onClick={() => change(loc)}
          disabled={pending}
          className={`px-2 py-1 rounded transition ${
            current === loc
              ? "bg-giga-red text-white font-semibold"
              : "text-giga-ink/60 hover:text-giga-red"
          }`}
          aria-label={localeNames[loc]}
        >
          {loc.split("-")[0].toUpperCase()}
        </button>
      ))}
    </div>
  );
}
