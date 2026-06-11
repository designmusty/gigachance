"use client";

import { useState, useTransition } from "react";
import { blockUser, unblockUser, awardManualChance } from "@/app/admin/parametres/actions";

type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  is_blocked: boolean;
  is_admin: boolean;
  created_at: string;
};

function UserRow({ user }: { user: Profile }) {
  const [pending, startTransition] = useTransition();
  const [chanceAmount, setChanceAmount] = useState(1);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function act(fn: () => Promise<void>) {
    setMessage(null);
    startTransition(async () => {
      try {
        await fn();
        setMessage({ type: "ok", text: "Succès" });
      } catch (err) {
        setMessage({ type: "err", text: (err as Error).message });
      }
    });
  }

  return (
    <tr className="border-t border-gray-100">
      <td className="py-2 pr-4">
        <p className="text-sm text-giga-ink font-medium">
          {user.display_name ?? user.email}
        </p>
        <p className="text-xs text-gray-400">{user.email}</p>
        {user.is_admin && (
          <span className="text-xs font-semibold text-giga-red">Admin</span>
        )}
      </td>
      <td className="py-2 pr-4">
        {user.is_blocked ? (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
            Bloqué
          </span>
        ) : (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
            Actif
          </span>
        )}
      </td>
      <td className="py-2 pr-4 text-right space-x-2">
        {!user.is_admin && (
          <>
            {user.is_blocked ? (
              <button
                disabled={pending}
                onClick={() => act(() => unblockUser(user.id))}
                className="rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-600 transition hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
              >
                {pending ? "…" : "Débloquer"}
              </button>
            ) : (
              <button
                disabled={pending}
                onClick={() => act(() => blockUser(user.id))}
                className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {pending ? "…" : "Bloquer"}
              </button>
            )}
          </>
        )}
      </td>
      <td className="py-2 text-right">
        <div className="flex items-center justify-end gap-1">
          <input
            type="number"
            min={1}
            max={100}
            value={chanceAmount}
            onChange={(e) => setChanceAmount(Number(e.target.value))}
            className="w-14 rounded-md border border-gray-200 px-2 py-1 text-xs text-center"
          />
          <button
            disabled={pending}
            onClick={() => act(() => awardManualChance(user.id, chanceAmount))}
            className="rounded-lg bg-giga-gold/20 px-2 py-1 text-xs font-semibold text-giga-ink transition hover:bg-giga-gold/40 disabled:opacity-50"
          >
            +Chances
          </button>
        </div>
        {message && (
          <p className={`mt-0.5 text-xs ${message.type === "ok" ? "text-green-600" : "text-red-600"}`}>
            {message.text}
          </p>
        )}
      </td>
    </tr>
  );
}

export function UserManager({ users }: { users: Profile[] }) {
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? users.filter(
        (u) =>
          u.email.toLowerCase().includes(query.toLowerCase()) ||
          (u.display_name ?? "").toLowerCase().includes(query.toLowerCase())
      )
    : users;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher un utilisateur…"
        className="input mb-4 max-w-xs"
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400">
              <th className="pb-2 font-medium">Utilisateur</th>
              <th className="pb-2 font-medium">Statut</th>
              <th className="pb-2 font-medium text-right">Actions</th>
              <th className="pb-2 font-medium text-right">Chances manuelles</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <UserRow key={u.id} user={u} />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-xs text-gray-400">
                  Aucun utilisateur trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
