"use server";

import { createClient } from "@/lib/supabase/server";

// Server-side ceiling per game — blocks obviously spoofed scores.
// 60 s × ~4 tacos/s × speed multiplier ceiling ≈ 300; 999 is very generous.
const MAX_SCORE: Record<number, number> = {
  1: 999, // attrape-tacos
};

export type ScoreResult =
  | {
      ok: true;
      playChanceAwarded: boolean;
      highScoreChanceAwarded: boolean;
      inTop3: boolean;
    }
  | { ok: false; error: string };

export async function submitGameScore(
  gameId: number,
  weekStart: string,
  score: number,
  durationSeconds: number
): Promise<ScoreResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Non authentifié." };

  // Server-side sanity checks
  if (!Number.isInteger(score) || score < 0 || score > (MAX_SCORE[gameId] ?? 9999)) {
    return { ok: false, error: "Score invalide." };
  }
  if (durationSeconds < 3 || durationSeconds > 120) {
    return { ok: false, error: "Durée invalide." };
  }

  // Record the play (no unique constraint on game_plays — multiple plays allowed)
  await supabase.from("game_plays").insert({
    user_id: user.id,
    game_id: gameId,
    week_start: weekStart,
    score,
    duration_seconds: Math.round(durationSeconds),
    completed: true,
  });

  // Award play_weekly_game chance — deduped by ISO week in DB
  const { data: playAward } = await supabase.rpc("award_chance", {
    p_action_code: "play_weekly_game",
    p_dedup_suffix: null,
    p_metadata: {},
  });
  const playChanceAwarded = playAward !== null;

  // Award high_score if score qualifies for top-3 this week
  const { data: top3 } = await supabase.rpc("get_leaderboard", {
    p_game_id: gameId,
    p_week_start: weekStart,
    p_limit: 3,
  });

  const leaderboard = top3 ?? [];
  const inTop3 =
    leaderboard.length < 3 ||
    score >= (leaderboard[leaderboard.length - 1]?.score ?? 0);

  let highScoreChanceAwarded = false;
  if (inTop3) {
    const { data: hsAward } = await supabase.rpc("award_chance", {
      p_action_code: "high_score",
      p_dedup_suffix: null,
      p_metadata: {},
    });
    highScoreChanceAwarded = hsAward !== null;
  }

  return { ok: true, playChanceAwarded, highScoreChanceAwarded, inTop3 };
}
