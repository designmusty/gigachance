"use client";

import { useTransition } from "react";
import { updateCampaignStatus } from "@/app/admin/campagnes/actions";

type CampaignStatus = "draft" | "scheduled" | "active" | "ended";

type Campaign = {
  id: string;
  name_fr: string;
  description_fr: string | null;
  starts_at: string;
  ends_at: string;
  game_id: number | null;
  reward_fr: string | null;
  audience: string;
  status: CampaignStatus;
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  scheduled: "Planifié",
  active: "Actif",
  ended: "Terminé",
};

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  scheduled: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  ended: "bg-gray-100 text-gray-400",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function CampaignRow({ c }: { c: Campaign }) {
  const [pending, startTransition] = useTransition();

  const next: Partial<Record<CampaignStatus, CampaignStatus>> = {
    draft: "scheduled",
    scheduled: "active",
    active: "ended",
  };

  const nextLabel: Record<string, string> = {
    draft: "Planifier",
    scheduled: "Activer",
    active: "Terminer",
  };

  return (
    <tr className="border-t border-gray-100">
      <td className="py-2 pr-4">
        <p className="font-medium text-giga-ink text-sm">{c.name_fr}</p>
        {c.reward_fr && (
          <p className="text-xs text-gray-500">{c.reward_fr}</p>
        )}
      </td>
      <td className="py-2 pr-4 text-xs text-gray-500 whitespace-nowrap">
        {fmtDate(c.starts_at)} — {fmtDate(c.ends_at)}
      </td>
      <td className="py-2 pr-4">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            STATUS_COLORS[c.status] ?? "bg-gray-100 text-gray-600"
          }`}
        >
          {STATUS_LABELS[c.status] ?? c.status}
        </span>
      </td>
      <td className="py-2 text-right">
        {next[c.status] && (
          <button
            disabled={pending}
            onClick={() => {
              const nextStatus = next[c.status];
              if (nextStatus) startTransition(() => updateCampaignStatus(c.id, nextStatus));
            }}
            className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-giga-red hover:text-white hover:border-giga-red disabled:opacity-50"
          >
            {pending ? "…" : nextLabel[c.status]}
          </button>
        )}
      </td>
    </tr>
  );
}

export function CampaignList({ campaigns }: { campaigns: Campaign[] }) {
  if (campaigns.length === 0) {
    return (
      <p className="text-sm text-gray-400 py-4 text-center">
        Aucune campagne pour l'instant.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-400">
            <th className="pb-2 font-medium">Campagne</th>
            <th className="pb-2 font-medium">Dates</th>
            <th className="pb-2 font-medium">Statut</th>
            <th className="pb-2 font-medium" />
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => (
            <CampaignRow key={c.id} c={c} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
