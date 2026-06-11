"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import Link from "next/link";
import { submitGameScore, type ScoreResult } from "@/lib/games/actions";

// Lazy-load game — ssr: false because canvas/RAF don't exist server-side
const AttrapeTacos = dynamic(
  () =>
    import("@/games/attrape-tacos/Game").then((m) => ({ default: m.Game })),
  { ssr: false, loading: () => <GameSkeleton /> }
);

interface Props {
  gameId: number;
  gameSlug: string;
  weekStart: string;
  userId: string | null;
  alreadyPlayed: boolean;
  previousScore: number | null;
}

function GameSkeleton() {
  return (
    <div className="flex h-[520px] w-full max-w-sm animate-pulse items-center justify-center rounded-2xl border border-black/10 bg-giga-cream">
      <p className="text-sm text-giga-ink/40">Chargement du jeu…</p>
    </div>
  );
}

export function GameWrapper({
  gameId,
  gameSlug,
  weekStart,
  userId,
  alreadyPlayed,
  previousScore,
}: Props) {
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleComplete(score: number, durationSeconds: number) {
    startTransition(async () => {
      const res = await submitGameScore(gameId, weekStart, score, durationSeconds);
      setResult(res);
    });
  }

  // ── Not authenticated ────────────────────────────────────────────────────
  if (!userId) {
    return (
      <div className="rounded-2xl border border-giga-red/20 bg-giga-red/5 px-6 py-8 text-center">
        <p className="font-display text-xl font-bold text-giga-ink">
          Inscris-toi pour jouer
        </p>
        <p className="mt-1 text-sm text-giga-ink/65">
          Un compte gratuit suffit — et tu gagnes{" "}
          <strong>+1 chance</strong> dès l&apos;inscription.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/inscription"
            className="rounded-lg bg-giga-red px-6 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark"
          >
            Créer mon compte
          </Link>
          <Link
            href="/connexion"
            className="rounded-lg border border-giga-ink/20 px-6 py-3 font-semibold uppercase tracking-wide text-giga-ink transition hover:border-giga-red hover:text-giga-red"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  // ── Only attrape-tacos implemented for now ───────────────────────────────
  if (gameSlug !== "attrape-tacos") {
    return (
      <div className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center">
        <p className="font-display text-xl font-bold text-giga-ink">
          Bientôt disponible
        </p>
        <p className="mt-2 text-sm text-giga-ink/60">
          Ce jeu arrive très prochainement. Reviens la semaine prochaine !
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Already played notice (non-blocking) */}
      {alreadyPlayed && !result && (
        <div className="rounded-xl border border-giga-gold/40 bg-giga-gold/10 px-4 py-3 text-sm">
          <span className="font-semibold text-giga-ink">
            Déjà joué cette semaine
          </span>{" "}
          {previousScore !== null && (
            <span className="text-giga-ink/70">
              — meilleur score : {previousScore} pts
            </span>
          )}
          <br />
          <span className="text-giga-ink/60">
            Tu peux rejouer, mais les chances ne sont accordées qu&apos;une fois par
            semaine.
          </span>
        </div>
      )}

      {/* Score result card */}
      {result && (
        <div
          className={`rounded-xl border px-4 py-4 text-sm ${
            result.ok
              ? "border-giga-gold/40 bg-giga-gold/10"
              : "border-red-300 bg-red-50"
          }`}
        >
          {result.ok ? (
            <>
              <p className="font-semibold text-giga-ink">Score enregistré !</p>
              <ul className="mt-2 space-y-1 text-giga-ink/70">
                {result.playChanceAwarded && (
                  <li>
                    <span className="text-giga-gold font-bold">+1 chance</span>{" "}
                    — jeu de la semaine joué
                  </li>
                )}
                {result.highScoreChanceAwarded && (
                  <li>
                    <span className="text-giga-gold font-bold">+2 chances</span>{" "}
                    — top 3 du classement&nbsp;🏆
                  </li>
                )}
                {!result.playChanceAwarded && !result.highScoreChanceAwarded && (
                  <li>Chances déjà accordées pour cette semaine.</li>
                )}
              </ul>
              <Link
                href="/tirage"
                className="mt-3 inline-block text-giga-red underline underline-offset-2 hover:text-giga-red-dark"
              >
                Voir mon total de chances →
              </Link>
            </>
          ) : (
            <p className="text-red-700">{result.error}</p>
          )}
        </div>
      )}

      {/* The game itself */}
      <AttrapeTacos
        gameId={gameId}
        weekStart={weekStart}
        onComplete={handleComplete}
      />

      {isPending && (
        <p className="text-center text-sm text-giga-ink/50">
          Enregistrement du score…
        </p>
      )}
    </div>
  );
}
