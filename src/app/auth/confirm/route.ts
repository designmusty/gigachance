import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processPostAuth } from "@/lib/auth/actions";

/**
 * Handles the link in confirmation / recovery e-mails. Supabase appends
 * ?token_hash=...&type=signup (or recovery, email_change). We verify the OTP,
 * which sets the session cookie, then grant the signup chance / claim referral.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/compte";

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      await processPostAuth();
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/connexion?error=lien_invalide_ou_expire`
  );
}
