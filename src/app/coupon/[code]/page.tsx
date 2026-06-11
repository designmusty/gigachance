import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function CouponPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/connexion?redirect=/coupon/${code}`);

  const { data: coupon } = await supabase
    .from("coupons")
    .select("id, code, user_id, reward_fr, expires_at, is_used")
    .eq("code", code.toUpperCase())
    .maybeSingle();

  const isOwner = coupon && coupon.user_id === user.id;

  // Determine display state
  const now = new Date();
  const expired = coupon ? new Date(coupon.expires_at) <= now : false;
  const isActive = isOwner && !coupon!.is_used && !expired;
  const isUsed = isOwner && coupon!.is_used;
  const isExpired = isOwner && !coupon!.is_used && expired;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFF8F2" }}>
      {/* Simple header */}
      <header className="border-b border-orange-100 bg-white/80 backdrop-blur-sm px-4 py-4">
        <div className="mx-auto max-w-md flex items-center justify-between">
          <Link
            href="/compte/coupons"
            className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            {dict.coupon.myCoupons}
          </Link>
          <span className="text-lg font-bold tracking-tight text-[#CC1414]">
            GigaChance
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-10">
        {!isOwner && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-[#CC1414]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              {dict.coupon.notFoundTitle}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              {dict.coupon.notFoundBody}
            </p>
            <Link
              href="/compte/coupons"
              className="mt-6 inline-block rounded-xl bg-[#CC1414] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
            >
              {dict.coupon.backToCoupons}
            </Link>
          </div>
        )}

        {isActive && (
          <div className="rounded-2xl border-2 border-[#CC1414] bg-white p-8 shadow-sm text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#CC1414] mb-1">
              {dict.coupon.validLabel}
            </p>
            <h1 className="text-lg font-bold text-gray-900 mt-2">
              {coupon!.reward_fr}
            </h1>
            <div className="mt-6 rounded-xl border-2 border-[#CC1414] bg-[#FFF8F2] px-6 py-5 inline-block">
              <p className="font-mono text-3xl font-bold tracking-widest text-[#CC1414]">
                {coupon!.code}
              </p>
            </div>
            <p className="mt-6 text-sm font-semibold text-gray-700">
              {dict.coupon.presentInRestaurant}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {dict.coupon.expiresOn}{" "}
              {new Date(coupon!.expires_at).toLocaleDateString(locale, {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        )}

        {isUsed && (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm opacity-70">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-700">
              {dict.coupon.usedTitle}
            </h1>
            <p className="mt-2 text-sm text-gray-400">{coupon!.reward_fr}</p>
            <Link
              href="/compte/coupons"
              className="mt-6 inline-block rounded-xl bg-gray-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-700 transition-colors"
            >
              {dict.coupon.backToCoupons}
            </Link>
          </div>
        )}

        {isExpired && (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm opacity-70">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-700">
              {dict.coupon.expiredTitle}
            </h1>
            <p className="mt-2 text-sm text-gray-400">{coupon!.reward_fr}</p>
            <Link
              href="/compte/coupons"
              className="mt-6 inline-block rounded-xl bg-gray-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-700 transition-colors"
            >
              {dict.coupon.backToCoupons}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
