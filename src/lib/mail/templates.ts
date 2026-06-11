import "server-only";

// Renders a full branded HTML email from a plain-text body.
// The body may contain {{token}} placeholders — callers replace them before passing here.
export function buildHtml(subject: string, body: string, unsubscribeUrl?: string): string {
  // Convert line-breaks to <br> and wrap paragraphs
  const html = body
    .split(/\n\n+/)
    .map((para) => `<p style="margin:0 0 16px">${para.replace(/\n/g, "<br>")}</p>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#FFF8F2;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="560" cellpadding="0" cellspacing="0" role="presentation"
               style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);">

          <!-- Header -->
          <tr>
            <td style="background:#CC1414;padding:28px 40px;text-align:center;">
              <p style="margin:0;font-family:Georgia,serif;font-size:26px;font-weight:bold;color:#ffffff;letter-spacing:1px;">
                GIGA CHANCE <span style="color:#FFD700;">★</span>
              </p>
              <p style="margin:4px 0 0;font-size:12px;color:rgba(255,255,255,.75);letter-spacing:2px;text-transform:uppercase;">
                Joue &amp; Gagne
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;color:#1A0A0A;font-size:15px;line-height:1.7;">
              ${html}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#FFF8F2;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
              <p style="margin:0;font-size:12px;color:#999;">
                Giga Tacos Morges &mdash; <a href="https://gigachance.ch" style="color:#CC1414;text-decoration:none;">gigachance.ch</a>
              </p>
              <p style="margin:6px 0 0;font-size:11px;color:#bbb;">
                Tu reçois cet e-mail car tu participes au jeu GigaChance.
                ${unsubscribeUrl ? ` · <a href="${unsubscribeUrl}" style="color:#bbb;text-decoration:underline;">Se désabonner</a>` : ""}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
