"use client";

import { useState, useTransition } from "react";
import { updateGameSchedule } from "@/app/admin/campagnes/actions";

type ScheduleRow = {
  id: string;
  week_start: string;
  game_id: number;
  is_manual_override: boolean;
  campaign_id: string | null;
};

type Game = { id: number; name_fr: string };

function addWeeks(dateStr: string, n: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n * 7);
  return d.toISOString().slice(0, 10);
}

function fmtWeek(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-CH", { day: "2-digit", month: "short", year: "numeric" });
}

export function GameScheduleEditor({
  schedule,
  games,
  currentWeek,
}: {
  schedule: ScheduleRow[];
  games: Game[];
  currentWeek: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [selectedGame, setSelectedGame] = useState<number | "">(
    schedule.find((s) => s.week_start === currentWeek)?.game_id ?? ""
  );

  const weeks = [0, 1, 2, 3].map((n) => addWeeks(currentWeek, n));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedGame) return;
    setError(null);
    setSuccess(null);
    const fd = new FormData();
    fd.set("week_start", selectedWeek);
    fd.set("game_id", String(selectedGame));
    startTransition(async () => {
      try {
        await updateGameSchedule(fd);
        setSuccess(`Semaine du ${fmtWeek(selectedWeek)} mise à jour.`);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  return (
    <div>
      <div className="mb-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400">
              <th className="pb-2 font-medium">Semaine</th>
              <th className="pb-2 font-medium">Jeu</th>
              <th className="pb-2 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => {
              const row = schedule.find((s) => s.week_start === w);
              const game = games.find((g) => g.id === row?.game_id);
              return (
                <tr key={w} className="border-t border-gray-100">
                  <td className="py-2 font-mono text-xs text-gray-600">
                    {fmtWeek(w)}
                    {w === currentWeek && (
                      <span className="ml-1 rounded bg-giga-red px-1 text-white text-xs">
                        Cette semaine
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-giga-ink">
                    {game?.name_fr ?? <span className="text-gray-400 italic">Non assigné</span>}
                  </td>
                  <td className="py-2">
                    {row?.is_manual_override && (
                      <span className="text-xs text-orange-600 font-medium">Manuel</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div>
          <label className="label-xs">Semaine</label>
          <select
            value={selectedWeek}
            onChange={(e) => {
              setSelectedWeek(e.target.value);
              setSelectedGame(
                schedule.find((s) => s.week_start === e.target.value)?.game_id ?? ""
              );
            }}
            className="input"
          >
            {weeks.map((w) => (
              <option key={w} value={w}>
                {fmtWeek(w)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-xs">Jeu</label>
          <select
            value={selectedGame}
            onChange={(e) => setSelectedGame(Number(e.target.value))}
            className="input"
            required
          >
            <option value="">Choisir…</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                #{g.id} — {g.name_fr}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending || !selectedGame}
          className="rounded-lg bg-giga-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {success && <p className="mt-2 text-xs text-green-600">{success}</p>}
    </div>
  );
}
