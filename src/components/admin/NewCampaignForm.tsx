"use client";

import { useState, useTransition } from "react";
import { createCampaign } from "@/app/admin/campagnes/actions";

type Game = { id: number; name_fr: string };
type SpecialDay = { id: string; label_fr: string };

export function NewCampaignForm({
  games,
  specialDays,
}: {
  games: Game[];
  specialDays: SpecialDay[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        await createCampaign(fd);
        setOpen(false);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border-2 border-dashed border-gray-300 px-4 py-2 text-sm font-medium text-gray-500 transition hover:border-giga-red hover:text-giga-red"
      >
        + Nouvelle campagne
      </button>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-lg">
      <div>
        <label className="label-xs">Nom de la campagne (FR)</label>
        <input name="name_fr" required className="input" placeholder="Halloween Spécial" />
      </div>

      <div>
        <label className="label-xs">Description (FR, optionnel)</label>
        <textarea name="description_fr" rows={2} className="input" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-xs">Début</label>
          <input name="starts_at" type="date" required defaultValue={today} className="input" />
        </div>
        <div>
          <label className="label-xs">Fin</label>
          <input name="ends_at" type="date" required className="input" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-xs">Jeu associé (optionnel)</label>
          <select name="game_id" className="input">
            <option value="">—</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                #{g.id} {g.name_fr}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-xs">Public cible</label>
          <select name="audience" className="input">
            <option value="all">Tout le monde</option>
            <option value="registered">Utilisateurs inscrits</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label-xs">Récompense (FR, optionnel)</label>
        <input name="reward_fr" className="input" placeholder="Un menu spécial Halloween" />
      </div>

      <div>
        <label className="label-xs">Jour spécial associé (optionnel)</label>
        <select name="special_day_id" className="input">
          <option value="">—</option>
          {specialDays.map((sd) => (
            <option key={sd.id} value={sd.id}>
              {sd.label_fr}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-giga-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
