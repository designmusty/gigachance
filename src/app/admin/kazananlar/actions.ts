"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendTemplate } from "@/lib/mail/send";
import { assertAdmin } from "@/lib/auth/assertAdmin";


export async function createDraw(formData: FormData) {
  await assertAdmin("/admin/kazananlar");
  const admin = createAdminClient();

  const { error } = await admin.from("draws").insert({
    type: formData.get("type") as "weekly" | "monthly" | "special",
    title_fr: formData.get("title_fr") as string,
    prize_fr: formData.get("prize_fr") as string,
    prize_value_chf: formData.get("prize_value_chf")
      ? Number(formData.get("prize_value_chf"))
      : null,
    period_start: formData.get("period_start") as string,
    period_end: formData.get("period_end") as string,
    status: "open",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/kazananlar");
}

export async function performDraw(drawId: string) {
  await assertAdmin("/admin/kazananlar");
  const supabase = await createClient();

  const { error } = await supabase.rpc("perform_draw", { p_draw_id: drawId });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/kazananlar");
}

export async function approveDraw(drawId: string, validDays?: number) {
  await assertAdmin("/admin/kazananlar");
  const supabase = await createClient();

  const { error } = await supabase.rpc("approve_draw", {
    p_draw_id: drawId,
    p_valid_days: validDays ?? null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/kazananlar");
}

export async function announceDraw(drawId: string) {
  await assertAdmin("/admin/kazananlar");
  const admin = createAdminClient();

  // Update draw status
  const { error } = await admin
    .from("draws")
    .update({ status: "announced", announced_at: new Date().toISOString() })
    .eq("id", drawId);

  if (error) throw new Error(error.message);

  // Fetch draw + winner profile + coupon to send winner mail
  const { data: draw } = await admin
    .from("draws")
    .select("winner_user_id, prize_fr, title_fr")
    .eq("id", drawId)
    .single();

  if (draw?.winner_user_id) {
    const { data: profile } = await admin
      .from("profiles")
      .select("email, display_name")
      .eq("id", draw.winner_user_id)
      .single();

    const { data: coupon } = await admin
      .from("coupons")
      .select("code, expires_at")
      .eq("draw_id", drawId)
      .single();

    if (profile && coupon) {
      const expiresFormatted = new Date(coupon.expires_at).toLocaleDateString("fr-CH", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      // Fire-and-forget — don't block UI if mail fails
      sendTemplate(
        profile.email,
        "winner_congrats",
        {
          display_name: profile.display_name ?? profile.email,
          reward: draw.prize_fr,
          coupon_code: coupon.code,
          expires_at: expiresFormatted,
        },
        draw.winner_user_id
      ).catch((err) =>
        console.error("[announceDraw] mail error:", err.message)
      );
    }
  }

  revalidatePath("/admin/kazananlar");
}

export async function markDelivered(drawId: string) {
  await assertAdmin("/admin/kazananlar");
  const admin = createAdminClient();

  const { error } = await admin
    .from("draws")
    .update({
      delivered: true,
      delivered_at: new Date().toISOString(),
      status: "closed",
    })
    .eq("id", drawId);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/kazananlar");
}

export async function redeemCoupon(formData: FormData) {
  await assertAdmin("/admin/kazananlar");
  const supabase = await createClient();
  const code = (formData.get("code") as string).trim().toUpperCase();

  const { error } = await supabase.rpc("redeem_coupon", { p_code: code });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/kazananlar");
}
