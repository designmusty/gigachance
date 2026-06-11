"use client";

import { useEffect, useState } from "react";

export function DailyToast({ message }: { message?: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), 350);
    const t2 = setTimeout(() => setShow(false), 4000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        transition: "opacity 0.35s ease, transform 0.35s ease",
        opacity: show ? 1 : 0,
        transform: show
          ? "translateX(-50%) translateY(0)"
          : "translateX(-50%) translateY(10px)",
      }}
      className="pointer-events-none fixed bottom-6 left-1/2 z-50 whitespace-nowrap rounded-full bg-giga-ink px-5 py-2.5 text-sm font-semibold text-white shadow-xl"
    >
      {message ?? "+1 chance gagnée aujourd'hui !"}&nbsp;{" "}
      <span className="text-giga-gold">★</span>
    </div>
  );
}
