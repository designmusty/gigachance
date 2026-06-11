import { createAdminClient } from "@/lib/supabase/admin";
import { CampaignList } from "@/components/admin/CampaignList";
import { NewCampaignForm } from "@/components/admin/NewCampaignForm";
import { GameScheduleEditor } from "@/components/admin/GameScheduleEditor";

export const dynamic = "force-dynamic";

function getMonday(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export default async function CampagnesPage() {
  const admin = createAdminClient();

  const [{ data: campaigns }, { data: games }, { data: schedule }, { data: specialDays }] =
    await Promise.all([
      admin
        .from("campaigns")
        .select("*")
        .order("starts_at", { ascending: false })
        .limit(20),
      admin.from("games").select("id, name_fr").eq("is_active", true).order("id"),
      admin
        .from("game_schedule")
        .select("*")
        .gte("week_start", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10))
        .order("week_start"),
      admin
        .from("special_days")
        .select("*")
        .eq("is_active", true)
        .order("sort_order"),
    ]);

  const thisWeek = getMonday(new Date());

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-giga-ink">
          Campagnes & Jeux
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Créez des campagnes et gérez le calendrier des jeux.
        </p>
      </div>

      {/* Jours spéciaux */}
      <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-700">
          Jours spéciaux suisses (Vaud)
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(specialDays ?? []).map((sd) => (
            <div key={sd.id} className="rounded-lg bg-white border border-amber-100 px-3 py-2">
              <p className="text-xs font-semibold text-giga-ink">{sd.label_fr}</p>
              <p className="text-xs text-gray-500">
                {sd.month && sd.day
                  ? `${String(sd.day).padStart(2, "0")}/${String(sd.month).padStart(2, "0")}`
                  : sd.movable_note ?? "Variable"}
              </p>
              <p className="text-xs text-amber-700">{sd.suggestion_fr}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Éditeur de planning des jeux */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Planning hebdomadaire des jeux
        </h2>
        <GameScheduleEditor
          schedule={schedule ?? []}
          games={games ?? []}
          currentWeek={thisWeek}
        />
      </div>

      {/* Yeni kampanya */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Nouvelle campagne
        </h2>
        <NewCampaignForm games={games ?? []} specialDays={specialDays ?? []} />
      </div>

      {/* Kampanya listesi */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Campagnes
        </h2>
        <CampaignList campaigns={campaigns ?? []} />
      </div>
    </div>
  );
}
