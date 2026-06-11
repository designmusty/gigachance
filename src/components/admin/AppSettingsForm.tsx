"use client";

import { useState, useTransition } from "react";
import { updateAppSetting } from "@/app/admin/parametres/actions";

type Setting = { key: string; value: unknown; updated_at: string };

const SETTING_META: Record<string, { label: string; type: "text" | "number" | "boolean"; desc?: string }> = {
  happy_hour_start: { label: "Début Happy Hour", type: "text", desc: "Format HH:MM, Europe/Zurich" },
  happy_hour_end: { label: "Fin Happy Hour", type: "text", desc: "Format HH:MM, Europe/Zurich" },
  site_open: { label: "Site ouvert ?", type: "boolean", desc: "false = mode maintenance" },
  coupon_validity_days: { label: "Validité coupon (jours)", type: "number" },
};

function SettingRow({ setting }: { setting: Setting }) {
  const meta = SETTING_META[setting.key];
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(String(setting.value));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function save() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        await updateAppSetting(setting.key, value);
        setSaved(true);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  return (
    <div className="flex items-center gap-4 border-t border-gray-100 py-3 first:border-t-0">
      <div className="w-48 shrink-0">
        <p className="text-sm font-medium text-giga-ink">
          {meta?.label ?? setting.key}
        </p>
        {meta?.desc && (
          <p className="text-xs text-gray-400">{meta.desc}</p>
        )}
      </div>
      <div className="flex flex-1 items-center gap-2">
        {meta?.type === "boolean" ? (
          <select
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="input w-32"
          >
            <option value="true">Ouvert</option>
            <option value="false">Fermé</option>
          </select>
        ) : (
          <input
            type={meta?.type === "number" ? "number" : "text"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="input w-40"
          />
        )}
        <button
          disabled={pending}
          onClick={save}
          className="rounded-lg bg-giga-red px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
        >
          {pending ? "…" : "Enregistrer"}
        </button>
        {saved && <span className="text-xs text-green-600">✓ Enregistré</span>}
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    </div>
  );
}

export function AppSettingsForm({ settings }: { settings: Setting[] }) {
  if (settings.length === 0) {
    return <p className="text-sm text-gray-400">Aucun réglage trouvé.</p>;
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      {settings.map((s) => (
        <SettingRow key={s.key} setting={s} />
      ))}
    </div>
  );
}
