"use client";

import { useActionState } from "react";
import { signInAction, type AuthState } from "@/lib/auth/actions";
import { Field } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Dictionary } from "@/lib/i18n";

const initial: AuthState = {};

export function ConnexionForm({
  redirectTo,
  dict,
}: {
  redirectTo?: string;
  dict: Dictionary["auth"];
}) {
  const [state, formAction] = useActionState(signInAction, initial);

  return (
    <form action={formAction} noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      <input type="hidden" name="redirect" value={redirectTo ?? "/compte"} />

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
        autoComplete="current-password"
      />

      <div className="mb-5 text-right">
        <a
          href="/mot-de-passe-oublie"
          className="text-sm font-semibold text-giga-red underline underline-offset-2"
        >
          {dict.forgotPassword}
        </a>
      </div>

      <SubmitButton pendingLabel={dict.loginPending}>
        {dict.loginSubmit}
      </SubmitButton>
    </form>
  );
}
