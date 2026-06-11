import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, getLocale } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.confidentialite.metaTitle };
}

export default async function ConfidentialitePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const c = dict.confidentialite;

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

      <section className="mb-10">
        <h1 className="font-display text-3xl font-bold text-giga-ink">
          {c.title}
        </h1>
        <p className="mt-2 text-sm text-giga-ink/50">{c.lastUpdate}</p>
      </section>

      {/* Placeholder — contenu juridique à compléter */}
      <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-5">
        <p className="text-sm font-semibold text-amber-800">
          {c.draftWarningTitle}
        </p>
        <p className="mt-1 text-sm text-amber-700">{c.draftWarningBody}</p>
      </div>

      <div className="prose prose-sm max-w-none text-giga-ink/75 space-y-6">
        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s1Title}
          </h2>
          <p>
            {c.s1Body}
            <br />
            {c.s1Contact}{" "}
            <a
              href="https://instagram.com/gigatacos_morges"
              className="text-giga-red hover:underline"
            >
              @gigatacos_morges
            </a>
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s2Title}
          </h2>
          <p>{c.s2Intro}</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>{c.s2Item1}</li>
            <li>{c.s2Item2}</li>
            <li>{c.s2Item3}</li>
            <li>{c.s2Item4}</li>
            <li>{c.s2Item5}</li>
            <li>{c.s2Item6}</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s3Title}
          </h2>
          <p>{c.s3Intro}</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>{c.s3Item1}</li>
            <li>{c.s3Item2}</li>
            <li>{c.s3Item3}</li>
            <li>{c.s3Item4}</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s4Title}
          </h2>
          <p>{c.s4Body}</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s5Title}
          </h2>
          <p>{c.s5Body}</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s6Title}
          </h2>
          <p>{c.s6Intro}</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>{c.s6Item1}</li>
            <li>{c.s6Item2}</li>
            <li>{c.s6Item3}</li>
            <li>{c.s6Item4}</li>
            <li>{c.s6Item5}</li>
          </ul>
          <p className="mt-2">
            {c.s6Contact}{" "}
            <a
              href="https://instagram.com/gigatacos_morges"
              className="text-giga-red hover:underline"
            >
              @gigatacos_morges
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {c.s7Title}
          </h2>
          <p>{c.s7Intro}</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>
              <strong>{c.s7Item1Strong}</strong> {c.s7Item1Rest}
            </li>
            <li>
              <strong>{c.s7Item2Strong}</strong> {c.s7Item2Rest}
            </li>
            <li>
              <strong>{c.s7Item3Strong}</strong> {c.s7Item3Rest}
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-10 text-center">
        <Link href="/" className="text-sm text-giga-red hover:underline">
          ← {dict.common.backHome}
        </Link>
      </div>

      <SiteFooter dict={dict} />
    </main>
  );
}
