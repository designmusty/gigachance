import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { Countdown } from "@/app/tirage/_components/Countdown";
import { getDictionary, getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.home.metaTitle,
    description: dict.home.metaDescription,
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  const STEPS = [
    { n: "1", icon: "📝", title: dict.home.step1Title, desc: dict.home.step1Desc },
    { n: "2", icon: "🎮", title: dict.home.step2Title, desc: dict.home.step2Desc },
    { n: "3", icon: "🏆", title: dict.home.step3Title, desc: dict.home.step3Desc },
  ] as const;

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

  // Active draw for hero countdown
  const { data: draw } = await supabase
    .from("draws")
    .select("id, title_fr, prize_fr, prize_value_chf, period_end")
    .eq("status", "open")
    .order("period_end", { ascending: true })
    .limit(1)
    .maybeSingle();

  // This week's game teaser — two queries (no FK join in TS types)
  const { data: schedule } = await supabase
    .from("game_schedule")
    .select("game_id")
    .order("week_start", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: weekGame } = schedule?.game_id
    ? await supabase
        .from("games")
        .select("name_fr, description_fr")
        .eq("id", schedule.game_id)
        .single()
    : { data: null };

  // Recent winners — admin client for profile name access
  const { data: recentWins } = await admin
    .from("draws")
    .select("id, prize_fr, prize_value_chf, winner_user_id, announced_at, type")
    .in("status", ["announced", "closed"])
    .order("announced_at", { ascending: false })
    .limit(3);

  const winnerIds = (recentWins ?? [])
    .map((d) => d.winner_user_id)
    .filter(Boolean) as string[];

  const { data: winnerProfiles } =
    winnerIds.length > 0
      ? await admin
          .from("profiles")
          .select("id, display_name")
          .in("id", winnerIds)
      : { data: [] };

  const nameMap: Record<string, string> = Object.fromEntries(
    (winnerProfiles ?? []).map((p) => [
      p.id,
      p.display_name ?? dict.common.winnerMystery,
    ])
  );

  // Total users count — social proof
  const { count: totalUsers } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true });

  const gameData = weekGame ?? null;

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4">
      <SiteNav userLoggedIn={!!user} isAdmin={isAdmin} dict={dict} locale={locale} />

      {/* ── HERO ── */}
      <section className="mb-10 rounded-3xl bg-giga-red px-8 py-10 text-white shadow-[0_24px_60px_-20px_rgba(204,20,20,0.55)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/65">
          {dict.home.heroEyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">
          {dict.home.heroTitleLine1}
          <br />
          {dict.home.heroTitleLine2}
          <span className="text-giga-gold"> ★</span>
        </h1>
        <p className="mt-3 text-white/80 leading-relaxed max-w-md">
          {dict.home.heroSubtitle}
        </p>

        {/* Countdown if active draw */}
        {draw && (
          <div className="mt-7 border-t border-white/20 pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/55">
              {dict.home.nextDraw} {draw.prize_fr}
            </p>
            <Countdown
              endDate={draw.period_end}
              labels={{
                days: dict.tirage.countdownDays,
                hours: dict.tirage.countdownHours,
                minutes: dict.tirage.countdownMinutes,
                seconds: dict.tirage.countdownSeconds,
                over: dict.tirage.countdownOver,
                ariaLabel: dict.tirage.countdownAriaLabel,
              }}
            />
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <>
              <Link
                href="/tirage"
                className="rounded-xl bg-white px-5 py-2.5 font-semibold uppercase tracking-wide text-giga-red transition hover:bg-giga-cream"
              >
                {dict.home.ctaSeeDraw}
              </Link>
              <Link
                href="/jeux"
                className="rounded-xl border border-white/30 px-5 py-2.5 font-semibold uppercase tracking-wide text-white transition hover:border-white"
              >
                {dict.home.ctaPlayNow}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/inscription"
                className="rounded-xl bg-white px-5 py-2.5 font-semibold uppercase tracking-wide text-giga-red transition hover:bg-giga-cream"
              >
                {dict.home.ctaParticipateFree}
              </Link>
              <Link
                href="/connexion"
                className="rounded-xl border border-white/30 px-5 py-2.5 font-semibold uppercase tracking-wide text-white transition hover:border-white"
              >
                {dict.home.ctaLogin}
              </Link>
            </>
          )}
        </div>

        {/* Social proof */}
        {totalUsers && totalUsers > 0 && (
          <p className="mt-5 text-xs text-white/50">
            {(totalUsers > 1
              ? dict.home.socialProofMany
              : dict.home.socialProofOne
            ).replace("{count}", String(totalUsers))}
          </p>
        )}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="mb-10">
        <h2 className="mb-5 text-center font-display text-xl font-bold text-giga-ink">
          {dict.home.howItWorks}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ n, icon, title, desc }) => (
            <div
              key={n}
              className="rounded-2xl border border-black/8 bg-white p-5 text-center"
            >
              <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-giga-red font-display text-base font-bold text-white">
                {n}
              </div>
              <div className="mb-2 text-2xl">{icon}</div>
              <h3 className="font-semibold text-giga-ink">{title}</h3>
              <p className="mt-1 text-xs text-giga-ink/60 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── GAME OF THE WEEK TEASER ── */}
      {gameData && (
        <section className="mb-10 rounded-2xl border border-black/8 bg-white px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {dict.home.gameOfWeek}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-giga-ink">
                {gameData.name_fr}
              </h2>
              <p className="mt-1 text-sm text-giga-ink/65">
                {gameData.description_fr}
              </p>
            </div>
            <Link
              href="/jeux"
              className="ml-4 shrink-0 rounded-xl bg-giga-red px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
            >
              {dict.home.playButton}
            </Link>
          </div>
          <p className="mt-4 text-xs text-giga-ink/40">
            {dict.home.gameRewards}
          </p>
        </section>
      )}

      {/* ── RECENT WINNERS ── */}
      {recentWins && recentWins.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-giga-ink">
              {dict.home.recentWinners}
            </h2>
            <Link
              href="/gagnants"
              className="text-sm text-giga-red hover:underline"
            >
              {dict.home.seeAll}
            </Link>
          </div>
          <div className="space-y-3">
            {recentWins.map((w) => {
              const name = w.winner_user_id ? nameMap[w.winner_user_id] : null;
              const date = w.announced_at
                ? new Date(w.announced_at).toLocaleDateString(locale, {
                    day: "2-digit",
                    month: "long",
                  })
                : "";

              return (
                <div
                  key={w.id}
                  className="flex items-center gap-4 rounded-xl border border-black/8 bg-white px-5 py-3.5"
                >
                  <span className="text-xl text-giga-gold">★</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-giga-ink">
                      {name ?? dict.common.winnerMystery}
                    </p>
                    <p className="text-xs text-giga-ink/50">
                      {w.prize_fr}
                      {w.prize_value_chf
                        ? ` · CHF ${w.prize_value_chf.toFixed(2)}`
                        : ""}
                    </p>
                  </div>
                  {date && (
                    <span className="shrink-0 text-xs text-giga-ink/40">
                      {date}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── INSTAGRAM CTA ── */}
      <section className="mb-10 rounded-2xl border border-black/8 bg-white px-6 py-6 text-center">
        <p className="font-display text-lg font-bold text-giga-ink">
          {dict.home.instagramTitle}
        </p>
        <p className="mt-1 text-sm text-giga-ink/65">
          {dict.home.instagramDesc}
        </p>
        <a
          href="https://instagram.com/gigatacos_morges"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-giga-ink/15 px-5 py-2.5 text-sm font-semibold text-giga-ink transition hover:border-giga-red hover:text-giga-red"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          @gigatacos_morges
        </a>
      </section>

      <SiteFooter dict={dict} />
    </main>
  );
}
