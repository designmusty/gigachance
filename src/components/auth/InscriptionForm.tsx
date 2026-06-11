"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUpAction, type AuthState } from "@/lib/auth/actions";
import { Field } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Dictionary } from "@/lib/i18n";

const initial: AuthState = {};

export function InscriptionForm({
  refCode,
  dict,
}: {
  refCode?: string;
  dict: Dictionary["auth"];
}) {
  const [state, formAction] = useActionState(signUpAction, initial);

  return (
    <form action={formAction} noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      {refCode ? <Alert variant="info">{dict.referralNotice}</Alert> : null}

      <input type="hidden" name="ref" value={refCode ?? ""} />

      <Field
        label={dict.fieldDisplayName}
        name="display_name"
        autoComplete="nickname"
        placeholder={dict.fieldDisplayNamePlaceholder}
      />
      <Field
        label={dict.fieldEmail}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder={dict.fieldEmailPlaceholder}
      />
      <Field
        label={dict.fieldPassword}
        name="password"
        type="password"
        required
        autoComplete="new-password"
        hint={dict.fieldPasswordHint}
      />

      <label className="mb-5 mt-1 flex items-start gap-2.5 text-sm text-giga-ink/80">
        <input
          type="checkbox"
          name="consent_privacy"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-giga-red"
        />
        <span>
          {dict.consentBefore}
          <Link
            href="/confidentialite"
            className="font-semibold text-giga-red underline underline-offset-2"
          >
            {dict.consentLink}
          </Link>
          {dict.consentAfter}
        </span>
      </label>

      <SubmitButton pendingLabel={dict.signupPending}>
        {dict.signupSubmit}
      </SubmitButton>
    </form>
  );
}
