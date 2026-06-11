import { createAdminClient } from "@/lib/supabase/admin";
import { StatCard } from "@/components/admin/StatCard";
import { getZurichWeekStart } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

function getZurichMonthStart(): string {
  const now = new Date();
  const zurichDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const [y, m] = zurichDate.split("-");
  return new Date(`${y}-${m}-01T00:00:00.000Z`).toISOString();
}

export default async function StatistiquesPage() {
  const admin = createAdminClient();
  const weekStart = new Date(getZurichWeekStart()).toISOString();
  const monthStart = getZurichMonthStart();

  const [
    { count: totalUsers },
    { count: weekUsers },
    { count: monthUsers },
    { data: topUsers },
    { data: gameStats },
    { data: drawStats },
    { data: utmStats },
    { count: referralStats },
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", weekStart),
    admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", monthStart),
    admin.rpc("admin_top_users", { p_limit: 5 }),
    admin.rpc("admin_game_stats", { p_from: monthStart }),
    admin.rpc("admin_draw_stats"),
    admin.rpc("admin_utm_stats", { p_from: monthStart }),
    admin.from("referrals").select("id", { count: "exact", head: true }).gte("created_at", monthStart),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-giga-ink">Statistiques</h1>
        <p className="mt-1 text-sm text-gray-500">
          Résumé de la plateforme — ce mois et cette semaine.
        </p>
      </div>

      {/* Statistiques utilisateurs */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Utilisateurs
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Total inscrits" value={totalUsers ?? 0} />
          <StatCard label="Nouveaux cette semaine" value={weekUsers ?? 0} />
          <StatCard label="Nouveaux ce mois" value={monthUsers ?? 0} />
        </div>

        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Utilisateurs les plus actifs (total chances)
          </h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400">
                <th className="pb-2 font-medium">#</th>
                <th className="pb-2 font-medium">Utilisateur</th>
                <th className="pb-2 font-medium text-right">Total chances</th>
              </tr>
            </thead>
            <tbody>
              {(topUsers ?? []).map((u, i) => (
                <tr key={u.user_id} className="border-t border-gray-100">
                  <td className="py-1.5 text-gray-400">{i + 1}</td>
                  <td className="py-1.5 text-giga-ink">
                    {u.display_name ?? u.email}
                  </td>
                  <td className="py-1.5 text-right font-bold text-giga-red">
                    {u.total_chances}
                  </td>
                </tr>
              ))}
              {(!topUsers || topUsers.length === 0) && (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-gray-400 text-xs">
                    Aucune donnée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Oyun istatistikleri */}
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Jeux (ce mois)
        </h2>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400">
                <th className="pb-2 font-medium">Jeu</th>
                <th className="pb-2 font-medium text-right">Parties</th>
                <th className="pb-2 font-medium text-right">Taux compl.</th>
                <th className="pb-2 font-medium text-right">Score moy.</th>
              </tr>
            </thead>
            <tbody>
              {(gameStats ?? []).map((u) => (
                <tr key={u.game_id} className="border-t border-gray-100">
                  <td className="py-1.5 text-gray-600">{u.game_name}</td>
                  <td className="py-1.5 text-right text-giga-ink font-medium">
                    {u.plays}
                  </td>
                  <td className="py-1.5 text-right text-gray-600">
                    {u.plays > 0
                      ? Math.round((Number(u.completions) / Number(u.plays)) * 100)
                      : 0}
                    %
                  </td>
                  <td className="py-1.5 text-right text-gray-600">
                    {u.avg_score != null ? Math.round(Number(u.avg_score)) : 0}
                  </td>
                </tr>
              ))}
              {(!gameStats || gameStats.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-gray-400 text-xs">
                    Aucune donnée de jeu ce mois
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tirages & Marketing */}
      <div className="grid grid-cols-2 gap-6">
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Tirages
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-2">
            {(drawStats ?? []).map(({ status, cnt }) => (
              <div key={status} className="flex justify-between text-sm">
                <span className="capitalize text-gray-600">
                  {status === "open" ? "En cours" :
                   status === "drawn" ? "Gagnant sélectionné" :
                   status === "approved" ? "Approuvé" :
                   status === "announced" ? "Annoncé" : "Clôturé"}
                </span>
                <span className="font-semibold text-giga-ink">{cnt}</span>
              </div>
            ))}
            {(!drawStats || drawStats.length === 0) && (
              <p className="text-xs text-gray-400">Aucune donnée</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Sources de trafic (ce mois)
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-2">
            {(utmStats ?? []).map(({ utm_source, visit_count }) => (
              <div key={utm_source} className="flex justify-between text-sm">
                <span className="text-gray-600 font-mono">{utm_source}</span>
                <span className="font-semibold text-giga-ink">{visit_count}</span>
              </div>
            ))}
            {(!utmStats || utmStats.length === 0) && (
              <p className="text-xs text-gray-400">Aucune donnée de visite</p>
            )}
          </div>
        </section>
      </div>

      {/* Referral */}
      <div className="mt-6">
        <StatCard
          label="Parrainages ce mois"
          value={referralStats ?? 0}
        />
      </div>
    </div>
  );
}
