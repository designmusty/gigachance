"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertAdmin } from "@/lib/auth/assertAdmin";

export async function updateAppSetting(key: string, value: string) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();

  const { error } = await admin
    .from("app_settings")
    .upsert({ key, value }, { onConflict: "key" });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}

export async function updateMailTemplate(
  key: string,
  subject_fr: string,
  body_fr: string
) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();

  const { error } = await admin
    .from("mail_templates")
    .update({ subject_fr, body_fr })
    .eq("key", key);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}

export async function updateReward(formData: FormData) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();
  const id = formData.get("id") as string;

  const { error } = await admin
    .from("rewards")
    .update({
      title_fr: formData.get("title_fr") as string,
      description_fr: (formData.get("description_fr") as string) || null,
      value_chf: formData.get("value_chf")
        ? Number(formData.get("value_chf"))
        : null,
      is_active: formData.get("is_active") === "true",
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}

export async function blockUser(userId: string) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();

  const { error } = await admin
    .from("profiles")
    .update({ is_blocked: true } as never)
    .eq("id", userId);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}

export async function unblockUser(userId: string) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();

  const { error } = await admin
    .from("profiles")
    .update({ is_blocked: false } as never)
    .eq("id", userId);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}

export async function awardManualChance(userId: string, amount: number) {
  await assertAdmin("/admin/parametres");
  const admin = createAdminClient();

  const dedup_key = `manual_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const { error } = await admin.from("chances").insert({
    user_id: userId,
    action_code: "manual_admin",
    amount,
    dedup_key,
    metadata: { source: "admin_panel" },
    earned_at: new Date().toISOString(),
  } as never);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/parametres");
}
