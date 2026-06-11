import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/types/database";

// Simple in-process cache for maintenance mode (60s TTL)
let _settingsCache: { value: unknown; expiresAt: number } | null = null;

async function getCachedSettings(supabase: ReturnType<typeof createServerClient<Database>>) {
  const now = Date.now();
  if (_settingsCache && _settingsCache.expiresAt > now) {
    return _settingsCache.value;
  }
  const { data } = await supabase.rpc("get_public_settings");
  _settingsCache = { value: data, expiresAt: now + 60_000 };
  return data;
}

/**
 * Refreshes the Supabase auth session on every request, enforces maintenance
 * mode, and guards /admin. Parallel fetches keep latency low.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // i18n: set NEXT_LOCALE on first visit based on Accept-Language
  if (!request.cookies.get("NEXT_LOCALE")) {
    const { matchLocale } = await import("@/lib/i18n/config");
    const detected = matchLocale(request.headers.get("accept-language"));
    response.cookies.set("NEXT_LOCALE", detected, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  const path = request.nextUrl.pathname;

  // Parallelize auth + public settings to avoid sequential round-trips.
  const [{ data: { user } }, settings] = await Promise.all([
    supabase.auth.getUser(),
    getCachedSettings(supabase),
  ]);

  // Maintenance mode: block all non-admin, non-auth, non-api paths.
  const isMaintenance =
    settings != null &&
    typeof settings === "object" &&
    !Array.isArray(settings) &&
    (settings as Record<string, unknown>).site_open === false;

  const isExemptPath =
    path.startsWith("/admin") ||
    path.startsWith("/auth") ||
    path.startsWith("/api") ||
    path === "/maintenance";

  if (isMaintenance && !isExemptPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/maintenance";
    return NextResponse.redirect(url);
  }

  // Guard the patron panel: must be signed in AND flagged is_admin.
  if (path.startsWith("/admin")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/connexion";
      url.searchParams.set("redirect", path);
      return NextResponse.redirect(url);
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return response;
}
