"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string };

const REF_COOKIE = "gc_ref";

/** Map raw Supabase/auth errors to plain French the end user can act on. */
function frenchify(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "E-mail ou mot de passe incorrect.";
  if (m.includes("email not confirmed"))
    return "Confirme d'abord ton e-mail via le lien que nous t'avons envoyé.";
  if (m.includes("user already registered") || m.includes("already been registered"))
    return "Un compte existe déjà avec cet e-mail. Connecte-toi.";
  if (m.includes("password should be at least"))
    return "Le mot de passe doit contenir au moins 8 caractères.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Trop de tentatives. Réessaie dans quelques minutes.";
  return "Une erreur est survenue. Réessaie.";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * After any successful authentication (sign-up confirm OR login), grant the
 * one-time email_signup chance and, if a referral code was stashed at sign-up,
 * claim it for the referrer. Every call is idempotent (award_chance dedups on
 * 'once'; claim_referral guards already_referred), so it is safe to run on
 * every login.
 */
export async function processPostAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  // +1 chance for signing up by e-mail (brief §5, "une fois").
  await supabase.rpc("award_chance", {
    p_action_code: "email_signup",
    p_dedup_suffix: null,
    p_metadata: {},
  });

  const jar = await cookies();
  const ref = jar.get(REF_COOKIE)?.value;
  if (ref) {
    // Credits the REFERRER, not this user. Ignore expected guard errors
    // (invalid_referral_code / cannot_refer_yourself / already_referred).
    await supabase.rpc("claim_referral", { p_referral_code: ref });
    jar.delete(REF_COOKIE);
  }
}

export async function signUpAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const consent = formData.get("consent_privacy") === "on";
  const ref = String(formData.get("ref") ?? "").trim();

  if (!isValidEmail(email)) return { error: "Entre une adresse e-mail valide." };
  if (password.length < 8)
    return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  if (!consent)
    return {
      error:
        "Tu dois accepter la politique de confidentialité pour créer un compte.",
    };

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gigachance.ch";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: {
        display_name: displayName || null,
        consent_privacy: true, // recorded by handle_new_user() trigger
      },
    },
  });

  if (error) return { error: frenchify(error.message) };

  // Stash the inviter's code so it can be claimed once this account is active.
  if (ref) {
    const jar = await cookies();
    jar.set(REF_COOKIE, ref, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  }

  // Auto-confirm on → session already present. Confirmation on → no session.
  if (data.session) {
    await processPostAuth();
    redirect("/compte");
  }
  redirect("/inscription/verifiez");
}

export async function signInAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirect") ?? "/compte");

  if (!isValidEmail(email)) return { error: "Entre une adresse e-mail valide." };
  if (!password) return { error: "Entre ton mot de passe." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: frenchify(error.message) };

  await processPostAuth();
  redirect(redirectTo.startsWith("/") ? redirectTo : "/compte");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
