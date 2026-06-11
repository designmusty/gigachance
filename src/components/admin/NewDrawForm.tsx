"use client";

import { useState, useTransition } from "react";
import { createDraw } from "@/app/admin/kazananlar/actions";

export function NewDrawForm() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        await createDraw(formData);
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
        + Nouveau tirage
      </button>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-lg">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-xs">Type</label>
          <select name="type" required className="input">
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuel</option>
            <option value="special">Spécial</option>
          </select>
        </div>
        <div>
          <label className="label-xs">Valeur CHF (optionnel)</label>
          <input name="prize_value_chf" type="number" step="0.01" min="0" className="input" placeholder="ex: 15.00" />
        </div>
      </div>

      <div>
        <label className="label-xs">Titre (FR)</label>
        <input name="title_fr" required className="input" placeholder="Tirage de la semaine" />
      </div>

      <div>
        <label className="label-xs">Prix (FR)</label>
        <input name="prize_fr" required className="input" placeholder="Un menu offert" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label-xs">Début de période</label>
          <input name="period_start" type="date" required defaultValue={today} className="input" />
        </div>
        <div>
          <label className="label-xs">Fin de période</label>
          <input name="period_end" type="date" required className="input" />
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-giga-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
        >
          {pending ? "Création en cours…" : "Créer"}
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
