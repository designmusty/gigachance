"use client";

import { useRef, useEffect, useState } from "react";

export interface GameProps {
  gameId: number;
  weekStart: string;
  onComplete: (score: number, durationSeconds: number) => void;
}

// ─── Canvas dimensions (logical pixels) ─────────────────────────────────────
const W = 360;
const H = 520;

// ─── Game constants ───────────────────────────────────────────────────────────
const GAME_SECS = 60;
const MAX_LIVES = 3;
const TACO_R = 26;        // hit-test radius
const BASE_VY = 2.4;      // px/frame at 60 fps, score 0
const SPAWN_BASE_MS = 1350;
const SPEED_INC = 0.18;   // multiplier increase per 10 pts scored

interface TacoObj {
  id: number;
  x: number;
  y: number;
  vy: number;
}

type Phase = "ready" | "playing" | "done";

// ─── Mutable game state (never triggers re-renders) ──────────────────────────
interface GameState {
  tacos: TacoObj[];
  score: number;
  lives: number;
  timeLeft: number;
  lastSpawn: number;  // timestamp ms
  nextId: number;
  startTime: number;
  raf: number;
  phase: Phase;
}

export function Game({ onComplete }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const gs = useRef<GameState>({
    tacos: [],
    score: 0,
    lives: MAX_LIVES,
    timeLeft: GAME_SECS,
    lastSpawn: 0,
    nextId: 0,
    startTime: 0,
    raf: 0,
    phase: "ready",
  });

  // React state — only for mounting/unmounting UI overlay elements
  const [phase, setPhase] = useState<Phase>("ready");
  const [finalScore, setFinalScore] = useState(0);

  // Stable ref to the start function so the button can call it after re-renders
  const startRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;

    // ── Draw one frame ────────────────────────────────────────────────────────
    function draw() {
      const s = gs.current;

      // Background
      ctx.fillStyle = "#FFF8F2";
      ctx.fillRect(0, 0, W, H);

      // Vertical gradient overlay at bottom (danger zone visual)
      const grad = ctx.createLinearGradient(0, H - 60, 0, H);
      grad.addColorStop(0, "rgba(204,20,20,0)");
      grad.addColorStop(1, "rgba(204,20,20,0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, H - 60, W, 60);

      // Tacos
      ctx.font = `${TACO_R * 1.9}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const t of s.tacos) {
        ctx.fillText("🌮", t.x, t.y);
      }

      // ── HUD ──────────────────────────────────────────────────────────────────
      // Score — top left
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillStyle = "#1A0A0A";
      ctx.fillText(`${s.score} pts`, 14, 14);

      // Timer — top centre
      ctx.textAlign = "center";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillStyle = s.timeLeft <= 10 ? "#CC1414" : "#555";
      ctx.fillText(`${s.timeLeft}s`, W / 2, 16);

      // Lives — top right (filled/empty hearts)
      ctx.textAlign = "right";
      ctx.font = "17px serif";
      const hearts =
        "❤️".repeat(s.lives) +
        "🤍".repeat(MAX_LIVES - s.lives); // 🤍
      ctx.fillText(hearts, W - 12, 14);

      // Ready-screen overlay
      if (s.phase === "ready") {
        ctx.fillStyle = "rgba(26,10,10,0.45)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 26px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Attrape-Tacos", W / 2, H / 2 - 40);
        ctx.font = "15px system-ui";
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.fillText("Clique sur les tacos avant qu'ils tombent !", W / 2, H / 2);
        ctx.fillText("3 ratés = game over · 60 secondes", W / 2, H / 2 + 28);
      }

      // Done-screen overlay
      if (s.phase === "done") {
        ctx.fillStyle = "rgba(26,10,10,0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 32px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${s.score} pts`, W / 2, H / 2 - 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "15px system-ui";
        ctx.fillText("Score final", W / 2, H / 2 + 18);
      }
    }

    // ── Game loop ─────────────────────────────────────────────────────────────
    function loop(now: number) {
      const s = gs.current;
      if (s.phase !== "playing") return;

      const elapsed = (now - s.startTime) / 1000;
      s.timeLeft = Math.max(0, GAME_SECS - Math.floor(elapsed));

      const speedMul = 1 + Math.floor(s.score / 10) * SPEED_INC;
      const vy = BASE_VY * speedMul;
      const spawnInterval = SPAWN_BASE_MS / speedMul;

      // Spawn a new taco
      if (s.lastSpawn === 0 || now - s.lastSpawn > spawnInterval) {
        const pad = TACO_R + 12;
        s.tacos.push({
          id: s.nextId++,
          x: pad + Math.random() * (W - pad * 2),
          y: -TACO_R,
          vy,
        });
        s.lastSpawn = now;
      }

      // Move tacos; count misses
      const alive: TacoObj[] = [];
      for (const t of s.tacos) {
        t.y += t.vy;
        if (t.y > H + TACO_R) {
          s.lives = Math.max(0, s.lives - 1);
        } else {
          alive.push(t);
        }
      }
      s.tacos = alive;

      // End conditions
      if (s.lives <= 0 || s.timeLeft <= 0) {
        s.lives = Math.max(0, s.lives);
        s.phase = "done";
        const dur = Math.round((now - s.startTime) / 1000);
        draw();
        setFinalScore(s.score);
        setPhase("done");
        onCompleteRef.current(s.score, Math.max(1, dur));
        return;
      }

      draw();
      raf = requestAnimationFrame(loop);
    }

    // ── Start / restart ───────────────────────────────────────────────────────
    startRef.current = () => {
      const s = gs.current;
      s.tacos = [];
      s.score = 0;
      s.lives = MAX_LIVES;
      s.timeLeft = GAME_SECS;
      s.lastSpawn = 0;
      s.nextId = 0;
      s.startTime = performance.now();
      s.phase = "playing";
      cancelAnimationFrame(raf);
      setPhase("playing");
      setFinalScore(0);
      raf = requestAnimationFrame(loop);
    };

    // Initial idle frame
    draw();

    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Click / touch handler ─────────────────────────────────────────────────
  function handlePointer(
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>
  ) {
    const s = gs.current;
    if (s.phase !== "playing") return;
    e.preventDefault();

    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;

    let cx: number, cy: number;
    if ("touches" in e) {
      const touch = e.changedTouches[0];
      cx = (touch.clientX - rect.left) * scaleX;
      cy = (touch.clientY - rect.top) * scaleY;
    } else {
      cx = (e.clientX - rect.left) * scaleX;
      cy = (e.clientY - rect.top) * scaleY;
    }

    // Catch the closest taco within generous radius
    let bestIdx = -1;
    let bestDist = TACO_R * 2.8;
    for (let i = 0; i < s.tacos.length; i++) {
      const d = Math.hypot(s.tacos[i].x - cx, s.tacos[i].y - cy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      s.tacos.splice(bestIdx, 1);
      s.score++;
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onClick={handlePointer}
        onTouchStart={handlePointer}
        className="w-full max-w-sm touch-none cursor-pointer rounded-2xl border border-black/10 shadow-md"
        style={{ userSelect: "none" }}
        aria-label="Jeu Attrape-Tacos"
      />

      {phase === "ready" && (
        <button
          onClick={() => startRef.current()}
          className="rounded-xl bg-giga-red px-8 py-3 font-semibold uppercase tracking-wide text-white shadow-md transition hover:bg-giga-red-dark"
        >
          Jouer !
        </button>
      )}

      {phase === "done" && (
        <button
          onClick={() => startRef.current()}
          className="rounded-lg border border-giga-ink/20 px-6 py-2.5 text-sm font-semibold text-giga-ink transition hover:border-giga-red hover:text-giga-red"
        >
          Rejouer
        </button>
      )}
    </div>
  );
}
