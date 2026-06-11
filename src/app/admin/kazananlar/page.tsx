import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DrawCard } from "@/components/admin/DrawCard";
import { NewDrawForm } from "@/components/admin/NewDrawForm";
import { RedeemCouponForm } from "@/components/admin/RedeemCouponForm";

export const dynamic = "force-dynamic";

export default async function KazananlarPage() {
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: draws } = await admin
    .from("draws")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  // For each draw with a winner, fetch profile info
  const winnerIds = (draws ?? [])
    .map((d) => d.winner_user_id)
    .filter(Boolean) as string[];

  const { data: profiles } =
    winnerIds.length > 0
      ? await admin
          .from("profiles")
          .select("id, display_name, email")
          .in("id", winnerIds)
      : { data: [] };

  const profileMap = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p])
  );

  // Fetch coupons for drawn/approved draws
  const drawIds = (draws ?? []).map((d) => d.id);
  const { data: coupons } =
    drawIds.length > 0
      ? await admin.from("coupons").select("*").in("draw_id", drawIds)
      : { data: [] };

  const couponMap = Object.fromEntries(
    (coupons ?? []).map((c) => [c.draw_id, c])
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-giga-ink">
            Gestion des gagnants
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Créez un tirage, sélectionnez le gagnant et remettez le prix.
          </p>
        </div>
      </div>

      {/* Kupon okuma */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Encaisser un coupon (QR / Code)
        </h2>
        <RedeemCouponForm />
      </div>

      {/* Nouveau tirage */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Créer un nouveau tirage
        </h2>
        <NewDrawForm />
      </div>

      {/* Liste des tirages */}
      <div className="space-y-4">
        {(draws ?? []).map((draw) => (
          <DrawCard
            key={draw.id}
            draw={draw}
            winner={draw.winner_user_id ? profileMap[draw.winner_user_id] : null}
            coupon={couponMap[draw.id] ?? null}
          />
        ))}
        {(!draws || draws.length === 0) && (
          <p className="text-center text-sm text-gray-400 py-8">
            Aucun tirage pour l'instant.
          </p>
        )}
      </div>
    </div>
  );
}
