import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/brand/Logo";
import { CouponCard } from "@/components/account/CouponCard";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.couponsList.metaTitle };
}
export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  const dict = await getDictionary();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/compte/coupons");

  const now = new Date().toISOString();

  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const active = (coupons ?? []).filter(
    (c) => !c.is_used && c.expires_at > now
  );
  const past = (coupons ?? []).filter(
    (c) => c.is_used || c.expires_at <= now
  );

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <Logo size="md" />
        <Link
          href="/compte"
          className="text-sm font-medium text-giga-ink/60 hover:text-giga-red"
        >
          {dict.couponsList.backToAccount}
        </Link>
      </header>

      <h1 className="mb-6 font-display text-2xl font-bold text-giga-ink">
        {dict.couponsList.title}
      </h1>

      {active.length === 0 && past.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center">
          <p className="text-lg text-gray-400">{dict.couponsList.emptyTitle}</p>
          <p className="mt-2 text-sm text-gray-400">
            {dict.couponsList.emptySubtitle}
          </p>
          <Link
            href="/tirage"
            className="mt-4 inline-block rounded-lg bg-giga-red px-5 py-2 text-sm font-semibold text-white transition hover:bg-giga-red-dark"
          >
            {dict.couponsList.seeCurrentDraw}
          </Link>
        </div>
      )}

      {active.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {dict.couponsList.activeCoupons}
          </h2>
          <div className="space-y-4">
            {active.map((c) => (
              <CouponCard key={c.id} coupon={c} />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            {dict.couponsList.history}
          </h2>
          <div className="space-y-3">
            {past.map((c) => (
              <CouponCard key={c.id} coupon={c} dim />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
