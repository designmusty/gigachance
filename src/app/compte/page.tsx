import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/lib/auth/actions";
import { Logo } from "@/components/brand/Logo";
import { ReferralLink } from "@/components/account/ReferralLink";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.compte.metaTitle };
}

export default async function ComptePage() {
  const dict = await getDictionary();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/compte");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, referral_code, instagram_handle, is_admin, is_blocked")
    .eq("id", user.id)
    .single();

  const { data: total } = await supabase.rpc("user_chance_total", {
    p_user_id: user.id,
  });

  const chances = typeof total === "number" ? total : 0;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gigachance.ch";
  const referralUrl = profile?.referral_code
    ? `${siteUrl}/inscription?ref=${profile.referral_code}`
    : "";

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <Logo size="md" />
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-lg border border-black/15 px-3 py-1.5 text-sm font-semibold text-giga-ink/70 transition hover:border-giga-red hover:text-giga-red"
          >
            {dict.compte.signOut}
          </button>
        </form>
      </header>

      {profile?.is_blocked ? (
        <div className="mb-6 rounded-lg border border-giga-red/30 bg-giga-red/5 px-4 py-3 text-sm text-giga-red-dark">
          {dict.compte.blockedNotice}
        </div>
      ) : null}

      <section className="mb-6 rounded-2xl bg-giga-red px-6 py-7 text-white shadow-[0_18px_40px_-20px_rgba(204,20,20,0.5)]">
        <p className="text-sm uppercase tracking-[0.18em] text-white/75">
          {dict.compte.greeting}{" "}
          {profile?.display_name ?? dict.compte.greetingFallback} 👋
        </p>
        <p className="mt-3 font-display text-5xl font-bold">
          {chances}{" "}
          <span className="text-giga-gold">★</span>
        </p>
        <p className="mt-1 text-white/85">
          {chances > 1
            ? dict.compte.chancesAccumulatedMany
            : dict.compte.chancesAccumulatedOne}{" "}
          {dict.compte.forNextDraw}
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/tirage"
          className="rounded-xl border border-black/10 bg-white p-5 transition hover:border-giga-red"
        >
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {dict.compte.seeCurrentDrawTitle}
          </h2>
          <p className="mt-1 text-sm text-giga-ink/65">
            {dict.compte.seeCurrentDrawDesc}
          </p>
        </Link>

        <Link
          href="/jeux"
          className="rounded-xl border border-black/10 bg-white p-5 transition hover:border-giga-red"
        >
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {dict.compte.playGameTitle}
          </h2>
          <p className="mt-1 text-sm text-giga-ink/65">{dict.compte.playGameDesc}</p>
        </Link>

        <Link
          href="/compte/coupons"
          className="rounded-xl border border-black/10 bg-white p-5 transition hover:border-giga-red"
        >
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {dict.compte.myCouponsTitle}
          </h2>
          <p className="mt-1 text-sm text-giga-ink/65">
            {dict.compte.myCouponsDesc}
          </p>
        </Link>

        <a
          href="https://instagram.com/gigatacos_morges"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-black/10 bg-white p-5 transition hover:border-giga-red"
        >
          <h2 className="font-display text-lg font-bold text-giga-ink">
            {dict.compte.instagramTitle}
          </h2>
          <p className="mt-1 text-sm text-giga-ink/65">
            {dict.compte.instagramDesc}
          </p>
        </a>
      </div>

      <section className="mt-6 rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-giga-ink">
          {dict.compte.inviteTitle}
        </h2>
        <p className="mb-4 mt-1 text-sm text-giga-ink/65">
          {dict.compte.inviteDescBefore}
          <strong>{dict.compte.inviteDescBold}</strong>
          {dict.compte.inviteDescAfter}
        </p>
        {referralUrl ? <ReferralLink url={referralUrl} /> : null}
      </section>

      {profile?.is_admin ? (
        <div className="mt-6 text-center">
          <Link
            href="/admin"
            className="text-sm font-semibold text-giga-red underline underline-offset-2"
          >
            {dict.compte.openAdmin}
          </Link>
        </div>
      ) : null}
    </main>
  );
}
