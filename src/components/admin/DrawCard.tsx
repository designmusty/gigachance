"use client";

import { useState, useTransition } from "react";
import {
  performDraw,
  approveDraw,
  announceDraw,
  markDelivered,
} from "@/app/admin/kazananlar/actions";

type Draw = {
  id: string;
  type: string;
  title_fr: string;
  prize_fr: string;
  prize_value_chf: number | null;
  period_start: string;
  period_end: string;
  status: string;
  winner_user_id: string | null;
  drawn_at: string | null;
  approved_at: string | null;
  announced_at: string | null;
  delivered: boolean;
  delivered_at: string | null;
  created_at: string;
};

type Profile = { id: string; display_name: string | null; email: string };
type Coupon = {
  id: string;
  code: string;
  reward_fr: string;
  expires_at: string;
  is_used: boolean;
  used_at: string | null;
};

const STATUS_LABELS: Record<string, string> = {
  open: "En cours",
  drawn: "Gagnant sélectionné",
  approved: "Approuvé",
  announced: "Annoncé",
  closed: "Clôturé",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-700",
  drawn: "bg-yellow-100 text-yellow-700",
  approved: "bg-orange-100 text-orange-700",
  announced: "bg-purple-100 text-purple-700",
  closed: "bg-gray-100 text-gray-600",
};

const TYPE_LABELS: Record<string, string> = {
  weekly: "Hebdomadaire",
  monthly: "Mensuel",
  special: "Spécial",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("fr-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function DrawCard({
  draw,
  winner,
  coupon,
}: {
  draw: Draw;
  winner: Profile | null;
  coupon: Coupon | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function act(fn: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await fn();
      } catch (e) {
        setError((e as Error).message);
      }
    });
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {TYPE_LABELS[draw.type] ?? draw.type}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                STATUS_COLORS[draw.status] ?? "bg-gray-100 text-gray-600"
              }`}
            >
              {STATUS_LABELS[draw.status] ?? draw.status}
            </span>
            {draw.delivered && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                ✓ Remis
              </span>
            )}
          </div>
          <h3 className="mt-1 font-semibold text-giga-ink">{draw.title_fr}</h3>
          <p className="text-sm text-gray-600">{draw.prize_fr}</p>
          {draw.prize_value_chf && (
            <p className="text-xs text-gray-400">
              Valeur : CHF {draw.prize_value_chf.toFixed(2)}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            {fmt(draw.period_start)} — {fmt(draw.period_end)}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 shrink-0">
          {draw.status === "open" && (
            <button
              disabled={pending}
              onClick={() => act(() => performDraw(draw.id))}
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
            >
              Tirer le gagnant
            </button>
          )}
          {draw.status === "drawn" && (
            <button
              disabled={pending}
              onClick={() => act(() => approveDraw(draw.id))}
              className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              Approuver & générer coupon
            </button>
          )}
          {draw.status === "approved" && (
            <button
              disabled={pending}
              onClick={() => act(() => announceDraw(draw.id))}
              className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
            >
              Annoncer
            </button>
          )}
          {(draw.status === "announced" || draw.status === "approved") &&
            !draw.delivered && (
              <button
                disabled={pending}
                onClick={() => act(() => markDelivered(draw.id))}
                className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
              >
                Remis
              </button>
            )}
        </div>
      </div>

      {/* Winner info */}
      {winner && (
        <div className="mt-3 rounded-lg bg-giga-gold/10 border border-giga-gold/30 px-4 py-2">
          <p className="text-xs font-semibold text-giga-ink">
            🏆 Gagnant :{" "}
            <span className="text-giga-red">
              {winner.display_name ?? winner.email}
            </span>
          </p>
          {draw.drawn_at && (
            <p className="text-xs text-gray-500">
              Tiré le : {fmt(draw.drawn_at)}
            </p>
          )}
        </div>
      )}

      {/* Coupon info */}
      {coupon && (
        <div className="mt-2 rounded-lg bg-gray-50 border border-gray-200 px-4 py-2">
          <p className="text-xs font-mono font-bold text-giga-ink">
            Coupon : {coupon.code}
          </p>
          <p className="text-xs text-gray-500">
            Expire le : {fmt(coupon.expires_at)} •{" "}
            {coupon.is_used ? (
              <span className="text-green-600">Utilisé {coupon.used_at ? fmt(coupon.used_at) : ""}</span>
            ) : (
              <span className="text-orange-600">Non utilisé</span>
            )}
          </p>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
