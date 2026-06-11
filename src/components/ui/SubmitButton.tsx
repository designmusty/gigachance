"use client";

import { useFormStatus } from "react-dom";

/**
 * Primary submit button. Reads the parent <form> pending state so it disables
 * and relabels itself while the server action runs — keeping the action's name
 * consistent ("Créer mon compte" → "Création…") instead of a generic spinner.
 */
export function SubmitButton({
  children,
  pendingLabel,
}: {
  children: React.ReactNode;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-giga-red px-4 py-3 font-semibold uppercase tracking-wide text-white transition hover:bg-giga-red-dark focus:outline-none focus:ring-2 focus:ring-giga-red/40 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
