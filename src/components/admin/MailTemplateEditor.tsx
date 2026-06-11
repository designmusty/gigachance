"use client";

import { useState, useTransition } from "react";
import { updateMailTemplate } from "@/app/admin/parametres/actions";

type Template = { key: string; subject_fr: string; body_fr: string; updated_at: string };

const TEMPLATE_NAMES: Record<string, string> = {
  winner_congrats: "Notification du gagnant",
  delivery_reminder: "Rappel coupon (jour 3)",
  new_game: "Notification nouveau jeu",
  new_campaign: "Notification nouvelle campagne",
  special_day_reminder: "Rappel jour spécial",
};

const TOKENS = ["{{display_name}}", "{{reward}}", "{{coupon_code}}", "{{expires_at}}", "{{game_name}}", "{{campaign_name}}"];

function TemplatePanel({ tpl }: { tpl: Template }) {
  const [subject, setSubject] = useState(tpl.subject_fr);
  const [body, setBody] = useState(tpl.body_fr);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function save() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        await updateMailTemplate(tpl.key, subject, body);
        setSaved(true);
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  return (
    <div className="border-t border-gray-100 first:border-t-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-3 text-left"
      >
        <span className="text-sm font-medium text-giga-ink">
          {TEMPLATE_NAMES[tpl.key] ?? tpl.key}
        </span>
        <span className="text-xs text-gray-400">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="pb-4 space-y-3">
          <div>
            <label className="label-xs">Objet (FR)</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label-xs">Contenu (FR)</label>
            <div className="mb-1 flex flex-wrap gap-1">
              {TOKENS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBody((b) => b + t)}
                  className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-mono text-gray-600 hover:bg-gray-200"
                >
                  {t}
                </button>
              ))}
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              className="input font-mono text-xs"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              disabled={pending}
              onClick={save}
              className="rounded-lg bg-giga-red px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-giga-red-dark disabled:opacity-50"
            >
              {pending ? "Enregistrement…" : "Enregistrer"}
            </button>
            {saved && <span className="text-xs text-green-600">✓ Enregistré</span>}
            {error && <span className="text-xs text-red-600">{error}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

export function MailTemplateEditor({ templates }: { templates: Template[] }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="mb-3 text-xs text-gray-400">
        Variables : {TOKENS.join(" · ")}
      </p>
      {templates.map((t) => (
        <TemplatePanel key={t.key} tpl={t} />
      ))}
      {templates.length === 0 && (
        <p className="text-sm text-gray-400">Aucun modèle trouvé.</p>
      )}
    </div>
  );
}
