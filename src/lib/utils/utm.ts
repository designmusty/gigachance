/**
 * UTM capture helper (brief Mod.3 marketing stats).
 * Reads utm_* params and logs an anonymous/authed visit row. RLS allows
 * inserts from anyone; only admins can read the visits table back.
 */
import { createClient } from "@/lib/supabase/client";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  const KEY = "gc_session";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}

export async function logVisit(path: string): Promise<void> {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string | null> = {};
  for (const key of UTM_KEYS) utm[key] = params.get(key);

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  await supabase.from("visits").insert({
    user_id: user?.id ?? null,
    session_id: getOrCreateSessionId(),
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    path,
  });
}
