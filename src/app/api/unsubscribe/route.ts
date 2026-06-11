import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("uid");
  const token = req.nextUrl.searchParams.get("token");

  if (!userId || !token) {
    return new NextResponse("Lien invalide.", { status: 400 });
  }

  // Simple HMAC-like token: sha256(userId + CRON_SECRET)
  const { createHmac } = await import("crypto");
  const expected = createHmac("sha256", process.env.CRON_SECRET ?? "secret")
    .update(userId)
    .digest("hex");

  if (token !== expected) {
    return new NextResponse("Lien invalide.", { status: 400 });
  }

  const admin = createAdminClient();
  await admin
    .from("profiles")
    .update({ email_marketing: false } as never)
    .eq("id", userId);

  return new NextResponse(
    `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Désinscription</title></head>
    <body style="font-family:Georgia,serif;background:#FFF8F2;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0">
    <div style="text-align:center;max-width:400px;padding:2rem">
    <p style="font-size:2rem">✅</p>
    <h1 style="color:#1A0A0A">Désinscription confirmée</h1>
    <p style="color:#666">Tu ne recevras plus d'e-mails promotionnels de GigaChance.</p>
    <a href="/" style="color:#CC1414">Retour à l'accueil</a>
    </div></body></html>`,
    { headers: { "Content-Type": "text/html" } }
  );
}
