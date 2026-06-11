import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getDictionary, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.recompenses.metaTitle,
    description: dict.recompenses.metaDescription,
  };
}

export default async function RecompensesPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  const PERIOD_LABELS: Record<string, { label: string; color: string }> = {
    weekly: { label: dict.recompenses.periodWeekly, color: "bg-giga-red text-white" },
    monthly: { label: dict.recompenses.periodMonthly, color: "bg-giga-ink text-white" },
    special: { label: dict.recompenses.periodSpecial, color: "bg-giga-gold text-giga-ink" },
  };

  // How-to-earn steps — static, matches brief §5
  const HOW_TO_EARN = [
    { icon: "📧", label: dict.recompenses.earnEmailLabel, reward: "+1", freq: dict.recompenses.freqOnce },
    { icon: "📸", label: dict.recompenses.earnInstagramLabel, reward: "+1", freq: dict.recompenses.freqOnce },
    { icon: "👥", label: dict.recompenses.earnInviteLabel, reward: "+1", freq: dict.recompenses.freqPerInvite },
    { icon: "📅", label: dict.recompenses.earnDailyLabel, reward: "+1", freq: dict.recompenses.freqPerDay },
    { icon: "🎂", label: dict.recompenses.earnBirthdayLabel, reward: "+3", freq: dict.recompenses.freqPerYear },
    { icon: "⭐", label: dict.recompenses.earnReviewLabel, reward: "+2", freq: dict.recompenses.freqOnce },
    { icon: "📋", label: dict.recompenses.earnSurveyLabel, reward: "+2", freq: dict.recompenses.freqPerSurvey },
    { icon: "🎮", label: dict.recompenses.earnGameLabel, reward: "+1", freq: dict.recompenses.freqPerWeek },
    { icon: "🏆", label: dict.recompenses.earnTop3Label, reward: "+2", freq: dict.recompenses.freqPerWeek },
    { icon: "☕", label: dict.recompenses.earnHappyHourLabel, reward: "+2", freq: dict.recompenses.freqPerWeek },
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

  const { data: rewards } = await admin
    .from("rewards")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4">
      <SiteNav userLoggedIn={!!user} isAdmin={isAdmin} dict={dict} locale={locale} />

      <section className="mb-10">
        <h1 className="font-display text-3xl font-bold text-giga-ink">
          {dict.recompenses.title}
        </h1>
        <p className="mt-2 text-giga-ink/65">
          {dict.recompenses.subtitle}
        </p>
      </section>

      {/* Reward cards */}
      {rewards && rewards.length > 0 ? (
        <section className="mb-12 grid gap-4 sm:grid-cols-2">
          {rewards.map((r) => {
            const period = PERIOD_LABELS[r.period] ?? {
              label: r.period,
              color: "bg-gray-200 text-gray-700",
            };
            return (
              <div
                key={r.id}
                className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm"
              >
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${period.color}`}
                >
                  {period.label}
                </span>
                <h2 className="mt-3 font-display text-lg font-bold text-giga-ink leading-snug">
                  {r.title_fr}
                </h2>
                {r.description_fr && (
                  <p className="mt-1 text-sm text-giga-ink/65">
                    {r.description_fr}
                  </p>
                )}
                {r.value_chf != null && (
                  <p className="mt-3 text-sm font-semibold text-giga-red">
                    {dict.common.valueChf}&nbsp;{r.value_chf.toFixed(2)}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="mb-12 rounded-2xl border border-dashed border-gray-300 px-6 py-10 text-center">
          <p className="text-giga-ink/50">
            {dict.recompenses.emptyRewards}
          </p>
        </section>
      )}

      {/* How to earn */}
      <section className="mb-12">
        <h2 className="mb-5 font-display text-xl font-bold text-giga-ink">
          {dict.recompenses.howToEarnTitle}
        </h2>
        <div className="rounded-2xl border border-black/8 bg-white divide-y divide-black/5">
          {HOW_TO_EARN.map(({ icon, label, reward, freq }) => (
            <div
              key={label}
              className="flex items-center justify-between px-5 py-3.5"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <div>
                  <p className="text-sm font-medium text-giga-ink">{label}</p>
                  <p className="text-xs text-giga-ink/50">{freq}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-giga-red/10 px-2.5 py-0.5 text-sm font-bold text-giga-red">
                {reward}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="mb-12 rounded-2xl bg-giga-red px-6 py-8 text-center text-white">
          <h2 className="font-display text-2xl font-bold">
            {dict.recompenses.ctaTitle}
          </h2>
          <p className="mt-2 text-white/80">
            {dict.recompenses.ctaSubtitle}
          </p>
          <Link
            href="/inscription"
            className="mt-5 inline-block rounded-lg bg-white px-6 py-3 font-semibold uppercase tracking-wide text-giga-red transition hover:bg-giga-cream"
          >
            {dict.recompenses.ctaButton}
          </Link>
        </section>
      )}

      <SiteFooter dict={dict} />
    </main>
  );
}
