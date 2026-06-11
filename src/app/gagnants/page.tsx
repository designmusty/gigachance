import type { Metadata } from "next";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getDictionary, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.gagnants.metaTitle,
    description: dict.gagnants.metaDescription,
  };
}

export const dynamic = "force-dynamic";

export default async function GagnantsPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  const TYPE_LABELS: Record<string, string> = {
    weekly: dict.gagnants.typeWeekly,
    monthly: dict.gagnants.typeMonthly,
    special: dict.gagnants.typeSpecial,
  };

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const supabase = await createClient();
  const admin = createAdminClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data: p } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();
    isAdmin = p?.is_admin ?? false;
  }

  // Fetch completed draws — admin client bypasses RLS so we get all public data
  const { data: draws } = await admin
    .from("draws")
    .select(
      "id, type, title_fr, prize_fr, prize_value_chf, period_end, winner_user_id, delivered, announced_at"
    )
    .in("status", ["announced", "closed"])
    .order("announced_at", { ascending: false })
    .limit(30);

  // Fetch winner display names — profiles are not readable by others via RLS
  const winnerIds = [...new Set(
    (draws ?? []).map((d) => d.winner_user_id).filter(Boolean) as string[]
  )];

  const { data: profiles } =
    winnerIds.length > 0
      ? await admin
          .from("profiles")
          .select("id, display_name")
          .in("id", winnerIds)
      : { data: [] };

  const nameMap: Record<string, string> = Object.fromEntries(
    (profiles ?? []).map((p) => [
      p.id,
      p.display_name ?? dict.common.winnerMystery,
    ])
  );

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4">
      <SiteNav userLoggedIn={!!user} isAdmin={isAdmin} dict={dict} locale={locale} />

      <section className="mb-10">
        <h1 className="font-display text-3xl font-bold text-giga-ink">
          {dict.gagnants.title}
        </h1>
        <p className="mt-2 text-giga-ink/65">
          {dict.gagnants.subtitle}
        </p>
      </section>

      {(!draws || draws.length === 0) && (
        <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-14 text-center">
          <p className="text-xl font-display font-bold text-giga-ink">
            {dict.gagnants.emptyTitle}
          </p>
          <p className="mt-2 text-sm text-giga-ink/60">
            {dict.gagnants.emptySubtitle}
          </p>
          <Link
            href="/inscription"
            className="mt-5 inline-block rounded-lg bg-giga-red px-6 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
          >
            {dict.gagnants.participate}
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {(draws ?? []).map((draw) => {
          const winnerName = draw.winner_user_id
            ? nameMap[draw.winner_user_id]
            : null;

          return (
            <div
              key={draw.id}
              className="flex items-center gap-5 rounded-2xl border border-black/8 bg-white px-6 py-5 shadow-sm"
            >
              {/* Gold star accent */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-giga-gold/15 text-xl">
                ★
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-giga-red/10 px-2 py-0.5 text-xs font-semibold text-giga-red">
                    {TYPE_LABELS[draw.type] ?? draw.type}
                  </span>
                  {draw.delivered && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                      {dict.gagnants.delivered}
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-giga-ink leading-snug">
                  {draw.prize_fr}
                </h2>
                <p className="mt-0.5 text-xs text-giga-ink/50">
                  {draw.announced_at ? fmtDate(draw.announced_at) : ""}
                  {draw.prize_value_chf
                    ? ` · CHF ${draw.prize_value_chf.toFixed(2)}`
                    : ""}
                </p>
              </div>

              <div className="shrink-0 text-right">
                {winnerName ? (
                  <p className="font-semibold text-giga-ink">{winnerName}</p>
                ) : (
                  <p className="italic text-giga-ink/40 text-sm">—</p>
                )}
                <p className="text-xs text-giga-ink/40">{dict.common.winner}</p>
              </div>
            </div>
          );
        })}
      </div>

      {draws && draws.length > 0 && (
        <p className="mt-8 text-center text-xs text-giga-ink/40">
          {(draws.length > 1
            ? dict.gagnants.footerMany
            : dict.gagnants.footerOne
          ).replace("{count}", String(draws.length))}
        </p>
      )}

      <SiteFooter dict={dict} />
    </main>
  );
}
