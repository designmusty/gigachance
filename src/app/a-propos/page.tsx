import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getDictionary, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.apropos.metaTitle,
    description: dict.apropos.metaDescription,
  };
}

export default async function AProposPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  const RULES = [
    dict.apropos.rule1,
    dict.apropos.rule2,
    dict.apropos.rule3,
    dict.apropos.rule4,
    dict.apropos.rule5,
    dict.apropos.rule6,
    dict.apropos.rule7,
  ];

  const supabase = await createClient();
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

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4">
      <SiteNav userLoggedIn={!!user} isAdmin={isAdmin} dict={dict} locale={locale} />

      {/* Hero */}
      <section className="mb-10">
        <h1 className="font-display text-3xl font-bold text-giga-ink">
          {dict.apropos.title}
        </h1>
        <p className="mt-3 text-giga-ink/65 leading-relaxed">
          {dict.apropos.introBefore}
          <strong>{dict.apropos.introRestaurant}</strong>
          {dict.apropos.introAfter}
        </p>
      </section>

      {/* Restaurant info */}
      <section className="mb-10 rounded-2xl border border-black/8 bg-white px-6 py-6">
        <h2 className="mb-4 font-display text-xl font-bold text-giga-ink">
          Giga Tacos Morges
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 text-sm text-giga-ink/75">
          <div className="flex items-start gap-3">
            <span className="text-xl">📍</span>
            <div>
              <p className="font-semibold text-giga-ink">{dict.apropos.addressLabel}</p>
              <p>{dict.apropos.addressLine1}</p>
              <p>{dict.apropos.addressLine2}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">📸</span>
            <div>
              <p className="font-semibold text-giga-ink">{dict.apropos.instagramLabel}</p>
              <a
                href="https://instagram.com/gigatacos_morges"
                target="_blank"
                rel="noopener noreferrer"
                className="text-giga-red hover:underline"
              >
                @gigatacos_morges
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">🌐</span>
            <div>
              <p className="font-semibold text-giga-ink">{dict.apropos.siteLabel}</p>
              <p>gigachance.ch</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">⏰</span>
            <div>
              <p className="font-semibold text-giga-ink">{dict.apropos.happyHourLabel}</p>
              <p>{dict.apropos.happyHourTime}</p>
              <p className="text-xs text-giga-ink/50">{dict.apropos.happyHourBonus}</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mb-10">
        <h2 className="mb-5 font-display text-xl font-bold text-giga-ink">
          {dict.apropos.howItWorks}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "1",
              icon: "📝",
              title: dict.apropos.step1Title,
              desc: dict.apropos.step1Desc,
            },
            {
              step: "2",
              icon: "🎮",
              title: dict.apropos.step2Title,
              desc: dict.apropos.step2Desc,
            },
            {
              step: "3",
              icon: "🏆",
              title: dict.apropos.step3Title,
              desc: dict.apropos.step3Desc,
            },
          ].map(({ step, icon, title, desc }) => (
            <div key={step} className="rounded-2xl border border-black/8 bg-white p-5 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-giga-red text-white font-display font-bold text-lg">
                {step}
              </div>
              <div className="text-2xl mb-2">{icon}</div>
              <h3 className="font-semibold text-giga-ink">{title}</h3>
              <p className="mt-1 text-xs text-giga-ink/60 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Règlement */}
      <section className="mb-10">
        <h2 className="mb-4 font-display text-xl font-bold text-giga-ink">
          {dict.apropos.rulesTitle}
        </h2>
        <div className="rounded-2xl border border-black/8 bg-white px-6 py-5">
          <ul className="space-y-3">
            {RULES.map((rule, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-giga-ink/75">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-giga-red/10 text-xs font-bold text-giga-red">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Mentions légales */}
      <section className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-5">
        <h2 className="mb-2 font-semibold text-amber-800">{dict.apropos.legalTitle}</h2>
        <p className="text-sm text-amber-700 leading-relaxed">
          {dict.apropos.legalBody1}{" "}
          <a
            href="https://instagram.com/gigatacos_morges"
            className="underline"
          >
            @gigatacos_morges
          </a>
          .
        </p>
        <p className="mt-3 text-sm text-amber-700">
          {dict.apropos.legalBody2Before}
          <Link href="/confidentialite" className="underline">
            {dict.apropos.legalBody2Link}
          </Link>
          {dict.apropos.legalBody2After}
        </p>
      </section>

      {/* CTA */}
      {!user && (
        <section className="mb-8 text-center">
          <Link
            href="/inscription"
            className="inline-block rounded-lg bg-giga-red px-8 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
          >
            {dict.apropos.ctaParticipate}
          </Link>
        </section>
      )}

      <SiteFooter dict={dict} />
    </main>
  );
}
