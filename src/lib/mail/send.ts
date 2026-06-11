import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildHtml } from "./templates";

const MAIL_FROM = process.env.MAIL_FROM ?? "GigaChance <noreply@gigachance.ch>";
const DEV_MODE = !process.env.RESEND_API_KEY;

// Lazy so the constructor is never called at build time when the key is absent.
let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY!);
  return _resend;
}

/**
 * Render and send a mail_template by key.
 * Replaces {{token}} placeholders with vars.
 * Writes to mail_log regardless of outcome.
 */
export async function sendTemplate(
  toEmail: string,
  templateKey: string,
  vars: Record<string, string>,
  userId?: string
): Promise<void> {
  const admin = createAdminClient();

  // Fetch template
  const { data: tpl, error: tplErr } = await admin
    .from("mail_templates")
    .select("subject_fr, body_fr")
    .eq("key", templateKey)
    .single();

  if (tplErr || !tpl) {
    throw new Error(`Mail template not found: ${templateKey}`);
  }

  // Replace {{token}} placeholders
  const replace = (src: string) =>
    src.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);

  const subject = replace(tpl.subject_fr);
  const bodyText = replace(tpl.body_fr);

  let unsubscribeUrl: string | undefined;
  if (userId) {
    const { createHmac } = await import("crypto");
    const token = createHmac("sha256", process.env.CRON_SECRET ?? "secret")
      .update(userId)
      .digest("hex");
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gigachance.ch";
    unsubscribeUrl = `${siteUrl}/api/unsubscribe?uid=${userId}&token=${token}`;
  }
  const bodyHtml = buildHtml(subject, bodyText, unsubscribeUrl);

  let providerId: string | null = null;
  let status = "sent";
  let errorMsg: string | null = null;

  if (DEV_MODE) {
    // In development without API key, log to console and continue
    console.log(`[mail:dev] to=${toEmail} subject="${subject}"`);
    console.log(bodyText);
    status = "dev_skipped";
  } else {
    try {
      const result = await getResend().emails.send({
        from: MAIL_FROM,
        to: toEmail,
        subject,
        html: bodyHtml,
        text: bodyText,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      providerId = result.data?.id ?? null;
    } catch (err) {
      status = "failed";
      errorMsg = (err as Error).message;
    }
  }

  // Write mail_log — fire and forget; never block the caller on log failure
  admin
    .from("mail_log")
    .insert({
      user_id: userId ?? null,
      to_email: toEmail,
      template_key: templateKey,
      subject,
      status,
      provider_id: providerId,
      error: errorMsg,
      sent_at: status === "sent" ? new Date().toISOString() : null,
    })
    .then(({ error }) => {
      if (error) console.error("[mail_log] insert failed:", error.message);
    });

  if (status === "failed") {
    throw new Error(`Mail send failed: ${errorMsg}`);
  }
}

/**
 * Broadcast a template to multiple recipients.
 * Silently skips failures per user — caller gets a summary.
 */
export async function broadcastTemplate(
  recipients: { email: string; userId: string }[],
  templateKey: string,
  buildVars: (r: { email: string; userId: string }) => Record<string, string>
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;

  // Send in chunks of 10 to avoid rate limits
  const CHUNK = 10;
  for (let i = 0; i < recipients.length; i += CHUNK) {
    const chunk = recipients.slice(i, i + CHUNK);
    await Promise.allSettled(
      chunk.map(async (r) => {
        try {
          await sendTemplate(r.email, templateKey, buildVars(r), r.userId);
          sent++;
        } catch {
          failed++;
        }
      })
    );
  }

  return { sent, failed };
}
