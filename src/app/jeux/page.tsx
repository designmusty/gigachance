import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/brand/Logo";
import { getZurichWeekStart } from "@/lib/utils/date";
import { GameWrapper } from "./_components/GameWrapper";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.jeux.metaTitle,
    description: dict.jeux.metaDescription,
  };
}

export default async function JeuxPage() {
  const dict = await getDictionary();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const weekStart = getZurichWeekStart();

  // Fetch this week's scheduled game
  const { data: schedule } = await supabase
    .from("game_schedule")
    .select("game_id")
    .eq("week_start", weekStart)
    .maybeSingle();

  const gameId = schedule?.game_id ?? 1; // fallback: attrape-tacos

  const { data: game } = await supabase
    .from("games")
    .select("id, name_fr, description_fr, difficulty_note_fr, slug")
    .eq("id", gameId)
    .single();

  // Best score this week for the current user
  let alreadyPlayed = false;
  let previousScore: number | null = null;

  if (user && game) {
    const { data: plays } = await supabase
      .from("game_plays")
      .select("score")
      .eq("user_id", user.id)
      .eq("game_id", game.id)
      .eq("week_start", weekStart)
      .eq("completed", true)
      .order("score", { ascending: false })
      .limit(1);

    if (plays && plays.length > 0) {
      alreadyPlayed = true;
      previousScore = plays[0].score;
    }
  }

  // Leaderboard (top 10)
  const { data: leaderboard } = game
    ? await supabase.rpc("get_leaderboard", {
        p_game_id: game.id,
        p_week_start: weekStart,
        p_limit: 10,
      })
    : { data: null };

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      {/* Header */}
      <header className="mb-8 flex items-center justify-between">
        <Link href="/">
          <Logo size="md" />
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold text-giga-ink/70">
          <Link href="/tirage" className="transition hover:text-giga-red">
            {dict.nav.tirage}
          </Link>
          {user ? (
            <Link
              href="/compte"
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs text-white transition hover:bg-giga-red-dark"
            >
              {dict.nav.compte}
            </Link>
          ) : (
            <Link
              href="/inscription"
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs text-white transition hover:bg-giga-red-dark"
            >
              {dict.nav.participer}
            </Link>
          )}
        </nav>
      </header>

      {game ? (
        <div className="space-y-6">
          {/* Game info */}
          <section>
            <p className="text-xs uppercase tracking-[0.18em] text-giga-ink/50">
              {dict.jeux.gameOfWeek}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-giga-ink">
              {game.name_fr}
            </h1>
            <p className="mt-1 text-sm text-giga-ink/65">
              {game.description_fr} —{" "}
              <span className="italic">{game.difficulty_note_fr}</span>
            </p>

            {/* Chance rewards */}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-giga-red/10 px-3 py-1 text-xs font-semibold text-giga-red">
                {dict.jeux.rewardPlay}
              </span>
              <span className="rounded-full bg-giga-gold/20 px-3 py-1 text-xs font-semibold text-giga-ink">
                {dict.jeux.rewardTop3}
              </span>
            </div>
          </section>

          {/* Game */}
          <GameWrapper
            gameId={game.id}
            gameSlug={game.slug}
            weekStart={weekStart}
            userId={user?.id ?? null}
            alreadyPlayed={alreadyPlayed}
            previousScore={previousScore}
          />

          {/* Leaderboard */}
          {leaderboard && leaderboard.length > 0 && (
            <section className="rounded-2xl border border-black/10 bg-white px-5 py-5">
              <h2 className="font-display text-base font-bold text-giga-ink">
                {dict.jeux.leaderboard}
              </h2>
              <ol className="mt-3 space-y-2">
                {leaderboard.map((entry, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-6 text-center font-bold ${
                          i === 0
                            ? "text-giga-gold"
                            : i === 1
                              ? "text-giga-ink/70"
                              : i === 2
                                ? "text-amber-700"
                                : "text-giga-ink/40"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="text-giga-ink/80">
                        {entry.display_name}
                      </span>
                    </span>
                    <span className="font-semibold text-giga-ink">
                      {entry.score} {dict.jeux.points}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      ) : (
        <div className="mt-16 text-center">
          <p className="font-display text-2xl font-bold text-giga-ink">
            {dict.jeux.noGameTitle}
          </p>
          <p className="mt-2 text-sm text-giga-ink/60">
            {dict.jeux.noGameSubtitle}
          </p>
        </div>
      )}
    </main>
  );
}
