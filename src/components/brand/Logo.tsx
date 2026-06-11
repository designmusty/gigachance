import Link from "next/link";

/**
 * Typographic GIGA CHANCE wordmark (brief §10). The final ordered logo keeps
 * the beret + moustache; until that asset lands, this wordmark carries the
 * same identity rules: "GIGA" in brand red, "CHANCE" in ink, and the single
 * gold star (★) — the only place gold appears in the mark, reserved for the
 * "chance" idea exactly as the brief requires.
 */
export function Logo({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const scale =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-2xl";

  return (
    <Link
      href="/"
      aria-label="GigaChance — accueil"
      className={`inline-flex items-baseline gap-1 font-display font-bold tracking-tight ${scale} ${className}`}
    >
      <span className="text-giga-red">GIGA</span>
      <span className="relative text-giga-ink">
        CHANCE
        <span
          aria-hidden="true"
          className="absolute -right-3 -top-2 text-[0.55em] text-giga-gold"
        >
          ★
        </span>
      </span>
    </Link>
  );
}
