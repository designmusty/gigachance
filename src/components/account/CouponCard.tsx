"use client";

import dynamic from "next/dynamic";

const QRCode = dynamic(() => import("react-qr-code"), { ssr: false });

type Coupon = {
  id: string;
  code: string;
  reward_fr: string;
  expires_at: string;
  is_used: boolean;
  used_at: string | null;
};

function msUntil(iso: string) {
  return new Date(iso).getTime() - Date.now();
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-CH", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function CouponCard({
  coupon,
  dim = false,
}: {
  coupon: Coupon;
  dim?: boolean;
}) {
  const expired = new Date(coupon.expires_at) <= new Date();
  const expiringSoon = !expired && msUntil(coupon.expires_at) < 48 * 60 * 60 * 1000;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gigachance.ch";
  const qrValue = `${siteUrl}/coupon/${coupon.code}`;

  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        dim
          ? "border-gray-200 bg-gray-50 opacity-60"
          : expiringSoon
          ? "border-amber-300 bg-amber-50 shadow-sm"
          : "border-giga-gold/40 bg-white shadow-chance"
      }`}
    >
      <div className="flex items-start gap-5">
        {/* QR code — only for active, non-expired */}
        {!dim && !expired && (
          <div className="shrink-0 rounded-xl border border-gray-200 bg-white p-2">
            <QRCode value={qrValue} size={96} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {coupon.is_used
              ? "Coupon utilisé"
              : expired
              ? "Coupon expiré"
              : "Coupon valide"}
          </p>

          <p className="mt-1 font-display text-base font-bold text-giga-ink leading-snug">
            {coupon.reward_fr}
          </p>

          {/* Big code */}
          {!dim && !expired && (
            <p className="mt-3 font-mono text-2xl font-bold tracking-widest text-giga-red">
              {coupon.code}
            </p>
          )}

          <div className="mt-2 space-y-0.5 text-xs text-gray-500">
            {coupon.is_used && coupon.used_at && (
              <p>Utilisé le {fmtDate(coupon.used_at)}</p>
            )}
            {!coupon.is_used && (
              <p>
                Expire le{" "}
                <span
                  className={
                    expiringSoon ? "font-semibold text-amber-700" : ""
                  }
                >
                  {fmtDate(coupon.expires_at)}
                </span>
              </p>
            )}
          </div>

          {expiringSoon && (
            <p className="mt-2 rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
              ⚠️ Expire dans moins de 48h — utilise-le vite !
            </p>
          )}
        </div>
      </div>

      {!dim && !expired && (
        <p className="mt-4 text-xs text-gray-400 text-center">
          Montre ce QR code ou le code <strong>{coupon.code}</strong> au restaurant pour récupérer ta récompense.
        </p>
      )}
    </div>
  );
}
