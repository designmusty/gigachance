import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";

export function SiteFooter({ dict }: { dict: Dictionary }) {
  return (
    <footer className="mt-16 border-t border-black/10 py-8 text-center text-xs text-giga-ink/50">
      <p className="font-semibold">
        <span className="text-giga-red">GIGA</span> CHANCE{" "}
        <span className="text-giga-gold">★</span>
      </p>
      <p className="mt-1">{dict.footer.tagline}</p>
      <nav className="mt-3 flex justify-center gap-5">
        <Link href="/a-propos" className="hover:text-giga-red transition">
          {dict.footer.apropos}
        </Link>
        <Link href="/confidentialite" className="hover:text-giga-red transition">
          {dict.footer.confidentialite}
        </Link>
        <Link href="/gagnants" className="hover:text-giga-red transition">
          {dict.footer.gagnants}
        </Link>
        <a
          href="https://instagram.com/gigatacos_morges"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-giga-red transition"
        >
          {dict.footer.instagram}
        </a>
      </nav>
      <p className="mt-3 text-giga-ink/30">
        © {new Date().getFullYear()} GigaChance.ch — {dict.footer.rights}
      </p>
    </footer>
  );
}
