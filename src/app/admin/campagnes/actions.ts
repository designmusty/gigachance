"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertAdmin } from "@/lib/auth/assertAdmin";

export async function createCampaign(formData: FormData) {
  const user = await assertAdmin("/admin/campagnes");
  const admin = createAdminClient();

  const { error } = await admin.from("campaigns").insert({
    name_fr: formData.get("name_fr") as string,
    description_fr: (formData.get("description_fr") as string) || null,
    starts_at: formData.get("starts_at") as string,
    ends_at: formData.get("ends_at") as string,
    game_id: formData.get("game_id") ? Number(formData.get("game_id")) : null,
    reward_fr: (formData.get("reward_fr") as string) || null,
    audience: (formData.get("audience") as "all" | "registered") ?? "all",
    status: "scheduled",
    created_by: user.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/campagnes");
}

export async function updateCampaignStatus(
  id: string,
  status: "draft" | "scheduled" | "active" | "ended"
) {
  await assertAdmin("/admin/campagnes");
  const admin = createAdminClient();

  const { error } = await admin
    .from("campaigns")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/campagnes");
}

export async function updateGameSchedule(formData: FormData) {
  await assertAdmin("/admin/campagnes");
  const admin = createAdminClient();

  const weekStart = formData.get("week_start") as string;
  const gameId = Number(formData.get("game_id"));

  // Upsert: week_start is unique key
  const { error } = await admin.from("game_schedule").upsert(
    {
      week_start: weekStart,
      game_id: gameId,
      is_manual_override: true,
    },
    { onConflict: "week_start" }
  );

  if (error) throw new Error(error.message);
  revalidatePath("/admin/campagnes");
}
