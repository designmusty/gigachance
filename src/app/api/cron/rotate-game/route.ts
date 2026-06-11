import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { broadcastTemplate } from "@/lib/mail/send";
import { getZurichWeekStart } from "@/lib/utils/date";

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

export async function GET(req: Request) {
  if (!isCronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const weekStart = getZurichWeekStart();

  // Idempotent: skip if already scheduled (manual override or prior run)
  const { data: existing } = await admin
    .from("game_schedule")
    .select("id, game_id")
    .eq("week_start", weekStart)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ ok: true, skipped: true, weekStart, gameId: existing.game_id });
  }

  // Round-robin: game with fewest auto-schedule entries, break ties by ID
  const { data: gameId, error: fnErr } = await admin.rpc("next_game_for_week", {
    p_week_start: weekStart,
  });

  if (fnErr || !gameId) {
    console.error("[cron:rotate-game] next_game_for_week failed", fnErr);
    return NextResponse.json({ error: "No active game found" }, { status: 500 });
  }

  const { error: insertErr } = await admin.from("game_schedule").insert({
    week_start: weekStart,
    game_id: gameId,
    is_manual_override: false,
  });

  if (insertErr) {
    console.error("[cron:rotate-game] insert failed", insertErr);
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  // Auto-create weekly draw if none exists for this week
  const weekEnd = new Date(getZurichWeekStart());
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

  const { data: existingDraw } = await admin
    .from("draws")
    .select("id")
    .eq("type", "weekly")
    .gte("period_end", weekStart)
    .lt("period_end", weekEnd.toISOString())
    .maybeSingle();

  if (!existingDraw) {
    const weekEndStr = weekEnd.toISOString();
    await admin.from("draws").insert({
      type: "weekly",
      title_fr: `Tirage de la semaine du ${new Date(weekStart).toLocaleDateString("fr-CH", { day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Zurich" })}`,
      prize_fr: "Un menu offert",
      period_start: new Date(weekStart).toISOString(),
      period_end: weekEndStr,
      status: "open",
    });
  }

  // Fetch game name for email
  const { data: game } = await admin
    .from("games")
    .select("name_fr")
    .eq("id", gameId)
    .single();

  const gameName = game?.name_fr ?? "Jeu de la semaine";

  // Broadcast to all non-blocked users who gave FADP consent
  const { data: users } = await admin
    .from("profiles")
    .select("id, email, display_name")
    .eq("is_blocked", false)
    .eq("consent_privacy", true)
    .eq("email_marketing", true);

  let sent = 0;
  let failed = 0;

  if (users && users.length > 0) {
    const recipients = users.map((u) => ({
      email: u.email,
      userId: u.id,
    }));

    const result = await broadcastTemplate(recipients, "new_game", (r) => {
      const profile = users.find((u) => u.id === r.userId);
      return {
        display_name: profile?.display_name ?? "Joueur",
        game_name: gameName,
      };
    });

    sent = result.sent;
    failed = result.failed;
  }

  console.log(
    `[cron:rotate-game] week=${weekStart} game=${gameId} (${gameName}) mail sent=${sent} failed=${failed}`
  );

  return NextResponse.json({ ok: true, weekStart, gameId, gameName, mail: { sent, failed } });
}
