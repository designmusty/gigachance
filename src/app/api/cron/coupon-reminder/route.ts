import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTemplate } from "@/lib/mail/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isCronAuthorized(req: Request): boolean {
  const received = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${process.env.CRON_SECRET ?? ""}`;
  if (received.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
  } catch {
    return false;
  }
}

const fmt = new Intl.DateTimeFormat("fr-CH", {
  timeZone: "Europe/Zurich",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export async function GET(req: Request) {
  if (!isCronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // Find coupons that are:
  //   - not used
  //   - not yet reminded
  //   - still valid (expires_at > now)
  //   - created at least 3 days ago (brief: "3. günde otomatik hatırlatma")
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();

  const { data: coupons, error } = await admin
    .from("coupons")
    .select("id, code, user_id, reward_fr, expires_at, created_at")
    .eq("is_used", false)
    .eq("reminder_sent", false)
    .gt("expires_at", new Date().toISOString())
    .lte("created_at", threeDaysAgo);

  if (error) {
    console.error("[cron:coupon-reminder] query failed", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!coupons || coupons.length === 0) {
    return NextResponse.json({ ok: true, processed: 0 });
  }

  // Fetch profiles for all affected users in one query
  const userIds = [...new Set(coupons.map((c) => c.user_id))];
  const { data: profiles } = await admin
    .from("profiles")
    .select("id, email, display_name, is_blocked, consent_privacy")
    .in("id", userIds);

  const profileMap = new Map(profiles?.map((p) => [p.id, p]) ?? []);

  let sent = 0;
  let failed = 0;
  const reminded: string[] = [];

  for (const coupon of coupons) {
    const profile = profileMap.get(coupon.user_id);

    // Skip blocked users or those without FADP consent
    if (!profile || profile.is_blocked || !profile.consent_privacy) {
      // Still mark as reminded so we don't retry these on future runs
      reminded.push(coupon.id);
      continue;
    }

    try {
      await sendTemplate(
        profile.email,
        "delivery_reminder",
        {
          display_name: profile.display_name ?? "Joueur",
          reward: coupon.reward_fr,
          coupon_code: coupon.code,
          expires_at: fmt.format(new Date(coupon.expires_at)),
        },
        profile.id
      );
      sent++;
    } catch (err) {
      console.error(`[cron:coupon-reminder] mail failed coupon=${coupon.id}`, err);
      failed++;
    }

    reminded.push(coupon.id);
  }

  // Bulk-mark all processed coupons as reminded
  if (reminded.length > 0) {
    await admin
      .from("coupons")
      .update({ reminder_sent: true })
      .in("id", reminded);
  }

  console.log(`[cron:coupon-reminder] processed=${coupons.length} sent=${sent} failed=${failed}`);

  return NextResponse.json({ ok: true, processed: coupons.length, sent, failed });
}
