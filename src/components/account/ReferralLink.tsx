"use client";

import { useState } from "react";

export function ReferralLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="min-w-0 flex-1 rounded-lg border border-black/15 bg-giga-cream px-3 py-2.5 text-sm text-giga-ink/80"
      />
      <button
        type="button"
        onClick={copy}
        className="rounded-lg bg-giga-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black"
      >
        {copied ? "Copié ✓" : "Copier le lien"}
      </button>
    </div>
  );
}
