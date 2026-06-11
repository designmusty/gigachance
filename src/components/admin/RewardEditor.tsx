"use client";

import { useState, useTransition } from "react";
import { updateReward } from "@/app/admin/parametres/actions";

type Reward = {
  id: string;
  period: string;
  title_fr: string;
  description_fr: string | null;
  value_chf: number | null;
  is_active: boolean;
  sort_order: number;
};

function RewardRow({ reward }: { reward: Reward }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("id", reward.id);
    setError(null);
    startTransition(async () => {
      try {
        await updateReward(fd);
        setEditing(false);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  if (!editing) {
    return (
      <div className="flex items-center justify-between border-t border-gray-100 py-2.5 first:border-t-0">
        <div>
          <p className="text-sm font-medium text-giga-ink">{reward.title_fr}</p>
          <p className="text-xs text-gray-400">
            {reward.period}
            {reward.value_chf != null ? ` · CHF ${reward.value_chf.toFixed(2)}` : ""}
            {!reward.is_active && " · Inactif"}
          </p>
        </div>
        <button
          onClick={() => setEditing(true)}
          className="text-xs text-giga-red hover:underline"
        >
          Modifier
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-100 py-3 first:border-t-0 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label-xs">Titre (FR)</label>
          <input name="title_fr" defaultValue={reward.title_fr} required className="input" />
        </div>
        <div>
          <label className="label-xs">Valeur CHF</label>
          <input name="value_chf" type="number" step="0.01" defaultValue={reward.value_chf ?? ""} className="input" />
        </div>
      </div>
      <div>
        <label className="label-xs">Description (FR)</label>
        <input name="description_fr" defaultValue={reward.description_fr ?? ""} className="input" />
      </div>
      <div>
        <label className="label-xs">Actif ?</label>
        <select name="is_active" defaultValue={String(reward.is_active)} className="input w-28">
          <option value="true">Actif</option>
          <option value="false">Inactif</option>
        </select>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="rounded-lg bg-giga-red px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50">
          {pending ? "…" : "Enregistrer"}
        </button>
        <button type="button" onClick={() => setEditing(false)} className="text-xs text-gray-500 hover:text-gray-700">
          Annuler
        </button>
      </div>
    </form>
  );
}

export function RewardEditor({ rewards }: { rewards: Reward[] }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      {rewards.map((r) => (
        <RewardRow key={r.id} reward={r} />
      ))}
      {rewards.length === 0 && (
        <p className="text-sm text-gray-400">Aucune récompense trouvée.</p>
      )}
    </div>
  );
}
