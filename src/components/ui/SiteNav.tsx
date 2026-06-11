import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";

export function SiteNav({
  userLoggedIn,
  isAdmin,
  dict,
  locale,
}: {
  userLoggedIn: boolean;
  isAdmin?: boolean;
  dict: Dictionary;
  locale: Locale;
}) {
  const links = [
    { href: "/tirage", label: dict.nav.tirage },
    { href: "/jeux", label: dict.nav.jeux },
    { href: "/recompenses", label: dict.nav.recompenses },
    { href: "/gagnants", label: dict.nav.gagnants },
    { href: "/a-propos", label: dict.nav.apropos },
  ] as const;

  return (
    <header className="flex items-center justify-between py-5">
      <Logo size="md" />

      <nav className="flex items-center gap-4 text-sm font-semibold text-giga-ink/70">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="hidden transition hover:text-giga-red sm:block"
          >
            {label}
          </Link>
        ))}

        <LanguageSwitcher current={locale} />

        {userLoggedIn ? (
          <>
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden text-xs text-giga-red sm:block hover:underline"
              >
                {dict.nav.admin}
              </Link>
            )}
            <Link
              href="/compte"
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs text-white transition hover:bg-giga-red-dark"
            >
              {dict.nav.compte}
            </Link>
          </>
        ) : (
          <Link
            href="/inscription"
            className="rounded-lg bg-giga-red px-3 py-1.5 text-xs text-white transition hover:bg-giga-red-dark"
          >
            {dict.nav.participer}
          </Link>
        )}
      </nav>
    </header>
  );
}
