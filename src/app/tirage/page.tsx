import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/brand/Logo";
import { Countdown } from "./_components/Countdown";
import { DailyToast } from "./_components/DailyToast";
import { getDictionary, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.tirage.metaTitle,
    description: dict.tirage.metaDescription,
  };
}

export default async function TiragePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const countdownLabels = {
    days: dict.tirage.countdownDays,
    hours: dict.tirage.countdownHours,
    minutes: dict.tirage.countdownMinutes,
    seconds: dict.tirage.countdownSeconds,
    over: dict.tirage.countdownOver,
    ariaLabel: dict.tirage.countdownAriaLabel,
  };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch the nearest active draw
  const { data: draw } = await supabase
    .from("draws")
    .select(
      "id, title_fr, prize_fr, prize_value_chf, period_start, period_end, status"
    )
    .eq("status", "open")
    .order("period_end", { ascending: true })
    .limit(1)
    .maybeSingle();

  let chances = 0;
  let awardedToday = false;

  if (user) {
    // Award daily visit chance — idempotent, DB unique index handles dedup
    const { data: awarded } = await supabase.rpc("award_chance", {
      p_action_code: "daily_visit",
      p_dedup_suffix: null,
      p_metadata: {},
    });
    awardedToday = awarded !== null;

    // User's accumulated chances for this draw period
    if (draw) {
      const { data: total } = await supabase.rpc("user_chance_total", {
        p_user_id: user.id,
        p_from: draw.period_start,
        p_to: draw.period_end,
      });
      chances = typeof total === "number" ? total : 0;
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      {awardedToday && <DailyToast message={dict.tirage.toastChanceWon} />}

      <header className="mb-8 flex items-center justify-between">
        <Link href="/">
          <Logo size="md" />
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold text-giga-ink/70">
          <Link
            href="/jeux"
            className="transition hover:text-giga-red"
          >
            {dict.nav.jeux}
          </Link>
          <Link
            href="/gagnants"
            className="transition hover:text-giga-red"
          >
            {dict.nav.gagnants}
          </Link>
          {user ? (
            <Link
              href="/compte"
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs text-white transition hover:bg-giga-red-dark"
            >
              {dict.nav.compte}
            </Link>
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

      {draw ? (
        <div className="space-y-4">
          {/* Prize hero card */}
          <section className="rounded-2xl bg-giga-red px-6 py-8 text-white shadow-[0_18px_40px_-20px_rgba(204,20,20,0.5)]">
            <p className="text-xs uppercase tracking-[0.2em] text-white/65">
              {draw.title_fr}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight">
              {draw.prize_fr}
            </h1>
            {draw.prize_value_chf ? (
              <p className="mt-1 text-sm text-white/75">
                {dict.common.valueChf}&nbsp;{draw.prize_value_chf.toFixed(2)}
              </p>
            ) : null}

            <div className="mt-6 border-t border-white/20 pt-5">
              <p className="mb-3 text-xs uppercase tracking-widest text-white/60">
                {dict.tirage.drawIn}
              </p>
              <Countdown endDate={draw.period_end} labels={countdownLabels} />
            </div>
          </section>

          {/* Signed-in: chance counter */}
          {user ? (
            <section className="rounded-2xl border border-black/10 bg-white px-6 py-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-giga-ink/60">
                    {dict.tirage.yourChances}
                  </p>
                  <p className="mt-0.5 font-display text-4xl font-bold text-giga-ink">
                    {chances}&nbsp;
                    <span className="text-giga-gold">★</span>
                  </p>
                  <p className="mt-1 text-xs text-giga-ink/50">
                    {chances === 1
                      ? dict.tirage.oneChanceInUrn
                      : dict.tirage.manyChancesInUrn.replace(
                          "{count}",
                          String(chances)
                        )}
                  </p>
                </div>
                <Link
                  href="/jeux"
                  className="rounded-lg bg-giga-red px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
                >
                  {dict.tirage.playPlus}
                </Link>
              </div>
            </section>
          ) : (
            /* Guest: registration CTA */
            <section className="rounded-2xl border border-giga-red/20 bg-giga-red/5 px-6 py-7 text-center">
              <p className="font-display text-xl font-bold text-giga-ink">
                {dict.tirage.guestTitle}
              </p>
              <p className="mt-1 text-sm text-giga-ink/65">
                {dict.tirage.guestSubtitle}
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/inscription"
                  className="rounded-lg bg-giga-red px-6 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
                >
                  {dict.tirage.createAccount}
                </Link>
                <Link
                  href="/connexion"
                  className="rounded-lg border border-giga-ink/20 px-6 py-3 font-semibold uppercase tracking-wide text-giga-ink transition hover:border-giga-red hover:text-giga-red"
                >
                  {dict.tirage.login}
                </Link>
              </div>
            </section>
          )}

          {/* How to earn more chances */}
          <section className="rounded-2xl border border-black/10 bg-white px-6 py-5">
            <h2 className="font-display text-base font-bold text-giga-ink">
              {dict.tirage.howToEarnMore}
            </h2>
            <ul className="mt-3 divide-y divide-black/5 text-sm">
              {[
                {
                  label: dict.tirage.earnPlayGame,
                  reward: dict.tirage.earnPlayGameReward,
                  href: "/jeux",
                },
                {
                  label: dict.tirage.earnDailyVisit,
                  reward: dict.tirage.earnDailyVisitReward,
                  href: null,
                },
                {
                  label: dict.tirage.earnInvite,
                  reward: dict.tirage.earnInviteReward,
                  href: user ? "/compte" : null,
                },
                {
                  label: dict.tirage.earnHappyHour,
                  reward: dict.tirage.earnHappyHourReward,
                  href: null,
                },
                {
                  label: dict.tirage.earnReview,
                  reward: dict.tirage.earnReviewReward,
                  href: null,
                },
              ].map(({ label, reward, href }) => (
                <li
                  key={label}
                  className="flex items-center justify-between py-2.5"
                >
                  {href ? (
                    <Link
                      href={href}
                      className="text-giga-ink/80 underline underline-offset-2 transition hover:text-giga-red"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span className="text-giga-ink/80">{label}</span>
                  )}
                  <span className="ml-4 shrink-0 font-semibold text-giga-red">
                    {reward}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        /* No active draw */
        <div className="mt-16 text-center">
          <p className="font-display text-2xl font-bold text-giga-ink">
            {dict.tirage.noDrawTitle}
          </p>
          <p className="mt-2 text-sm text-giga-ink/60">
            {dict.tirage.noDrawSubtitle}
          </p>
          <Link
            href="/jeux"
            className="mt-6 inline-block rounded-lg bg-giga-red px-6 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
          >
            {dict.tirage.playAnyway}
          </Link>
        </div>
      )}
    </main>
  );
}
