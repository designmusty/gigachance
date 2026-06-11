"use client";

import { useEffect, useState } from "react";

function computeTimeLeft(endDate: string) {
  const diff = Math.max(0, new Date(endDate).getTime() - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

export type CountdownLabels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  over: string;
  ariaLabel: string;
};

const DEFAULT_LABELS: CountdownLabels = {
  days: "jours",
  hours: "h",
  minutes: "min",
  seconds: "sec",
  over: "Tirage terminé !",
  ariaLabel: "Temps restant avant le tirage",
};

export function Countdown({
  endDate,
  labels = DEFAULT_LABELS,
}: {
  endDate: string;
  labels?: CountdownLabels;
}) {
  const SEGMENTS = [labels.days, labels.hours, labels.minutes, labels.seconds];
  // null initial state avoids SSR/CSR hydration mismatch
  const [time, setTime] = useState<ReturnType<typeof computeTimeLeft> | null>(
    null
  );

  useEffect(() => {
    setTime(computeTimeLeft(endDate));
    const id = setInterval(() => setTime(computeTimeLeft(endDate)), 1000);
    return () => clearInterval(id);
  }, [endDate]);

  const pad = (n: number) => String(n).padStart(2, "0");

  if (!time) {
    return (
      <div className="flex items-end gap-4" aria-hidden="true">
        {SEGMENTS.map((label) => (
          <div key={label} className="flex flex-col items-center">
            <span className="font-display text-3xl font-bold tabular-nums leading-none">
              --
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-wider text-white/60">
              {label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const values = [time.days, time.hours, time.minutes, time.seconds];
  const isOver = values.every((v) => v === 0);

  if (isOver) {
    return <p className="font-display text-xl font-bold">{labels.over}</p>;
  }

  return (
    <div className="flex items-end gap-4" role="timer" aria-label={labels.ariaLabel}>
      {SEGMENTS.map((label, i) => (
        <div key={label} className="flex flex-col items-center">
          <span className="font-display text-3xl font-bold tabular-nums leading-none">
            {pad(values[i])}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-wider text-white/60">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
