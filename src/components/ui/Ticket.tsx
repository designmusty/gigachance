import { Logo } from "@/components/brand/Logo";

/**
 * The signature element of GigaChance: a raffle-ticket card. The notches on
 * the left/right edges and the dashed perforation line are what make every
 * auth/coupon surface read as "a ticket" rather than a generic form card.
 * Built with layered radial-gradients so it stays crisp at any size and needs
 * no images.
 */
export function Ticket({
  eyebrow,
  title,
  children,
  footer,
  ticketLabel = "TICKET",
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  ticketLabel?: string;
}) {
  return (
    <div className="relative w-full max-w-md">
      {/* notches: two circles bitten out of the left & right edges */}
      <div
        className="absolute left-[-10px] top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-giga-cream"
        aria-hidden="true"
      />
      <div
        className="absolute right-[-10px] top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-giga-cream"
        aria-hidden="true"
      />

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_18px_40px_-20px_rgba(204,20,20,0.35)]">
        {/* stub header — red band, like a ticket counterfoil */}
        <div className="flex items-center justify-between bg-giga-red px-6 py-4 text-white">
          <Logo size="sm" className="[&_*]:!text-white" />
          <span className="font-display text-sm tracking-[0.2em] text-white/80">
            {ticketLabel}
          </span>
        </div>

        {/* perforation line */}
        <div
          className="h-0 border-t-2 border-dashed border-black/10"
          aria-hidden="true"
        />

        <div className="px-6 py-7">
          {eyebrow ? (
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-giga-red">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mb-6 font-display text-2xl font-bold text-giga-ink">
            {title}
          </h1>
          {children}
        </div>

        {footer ? (
          <div className="border-t border-black/5 bg-giga-cream/60 px-6 py-4 text-sm text-giga-ink/70">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
