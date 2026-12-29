import { config } from './config.js';

const sentNotifications = new Set();

export function isBrevoConfigured() {
  return Boolean(config.email.brevoApiKey);
}

export function isEmailAlertsConfigured() {
  return Boolean(config.email.brevoApiKey && config.email.alertEmailTo);
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatZurichTime(isoStr) {
  if (!isoStr) return '';
  try {
    return (
      new Intl.DateTimeFormat('de-CH', {
        timeZone: config.timezone,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(isoStr)) + ' Uhr'
    );
  } catch {
    return isoStr;
  }
}

export function buildBrandedEmailHtml({
  heading = '',
  bodyHtml = '',
  unsubscribeUrl = '',
}) {
  const logoBase = (config.appBaseUrl || 'https://alpha-german.onrender.com').replace(/\/+$/, '');
  const logoUrl = `${logoBase}/email-logo-a.png`;

  const safeHeading = heading
    ? `<h2 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#2F3337;font-weight:600;">${escapeHtml(heading)}</h2>`
    : '';

  const unsubBlock = unsubscribeUrl
    ? `<p style="margin:12px 0 0;font-size:12px;color:#6E7379;">Möchten Sie keine Mitteilungen mehr erhalten? <a href="${escapeHtml(unsubscribeUrl)}" style="color:#B8262E;text-decoration:underline;">Hier abmelden</a>.</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#F7F5F2;font-family:Arial,Helvetica,sans-serif;color:#2F3337;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F5F2;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E8E4DE;border-top:4px solid #B8262E;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #EFECE7;background-color:#FFFFFF;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="44" height="44" valign="middle" style="width:44px;height:44px;padding:0;vertical-align:middle;">
                    <img src="${escapeHtml(logoUrl)}" width="44" height="44" alt="Alpha Kosmetik" style="display:block;width:44px;height:44px;border:0;border-radius:50%;" />
                  </td>
                  <td style="padding-left:14px;">
                    <div style="font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:bold;color:#2F3337;line-height:1.15;">
                      Alpha Kosmetik
                    </div>
                    <div style="font-size:11px;color:#6E7379;letter-spacing:1.2px;text-transform:uppercase;margin-top:2px;">
                      Zürich Bellevue
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:15px;line-height:1.65;color:#2F3337;">
              ${safeHeading}
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background-color:#F7F5F2;border-top:1px solid #EFECE7;font-size:12px;line-height:1.6;color:#5B6066;text-align:center;">
              <div><strong>Alpha Kosmetik</strong> · Gottfried-Keller-Strasse 7, 8001 Zürich</div>
              <div style="margin-top:4px;">
                <a href="mailto:info@alpha-kosmetik.ch" style="color:#2F3337;text-decoration:none;">info@alpha-kosmetik.ch</a>
                &nbsp;·&nbsp;
                <a href="https://alpha-kosmetik.ch/online-termine/" style="color:#B8262E;text-decoration:underline;">Online Termin buchen</a>
              </div>
              ${unsubBlock}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Clean, minimal personal-email template for customer campaigns (Gmail Primary friendly).
 * Uses raw plain-text booking URL (not <a>) so Brevo does not rewrite it to sendibt3.com.
 * Returns both { htmlContent, textContent } with salon signature & Swiss DSG Abmelden link.
 */
export function buildPersonalCampaignEmail({
  rawBody = '',
  subscriberName = '',
  unsubscribeUrl = '',
  imageUrl = '',
} = {}) {
  const text = String(rawBody || '').trim();
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasBookingLink = /alpha-kosmetik\.ch\/online-termine/i.test(text);
  const greetingText = subscriberName ? `Guten Tag ${String(subscriberName).trim()},` : 'Guten Tag,';
  const greetingHtml = `<p style="margin:0 0 14px;font-weight:500;color:#2F3337;">${escapeHtml(greetingText)}</p>`;

  const bodyParagraphsHtml = paragraphs
    .map((p) => `<p style="margin:0 0 14px;color:#2F3337;">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const cleanImageUrl = String(imageUrl || '').trim();
  const imageHtml =
    /^https:\/\//i.test(cleanImageUrl)
      ? `<p style="margin:16px 0;"><img src="${escapeHtml(cleanImageUrl)}" alt="Alpha Kosmetik" style="display:block;max-width:100%;height:auto;border-radius:8px;margin:16px 0;" /></p>`
      : '';

  const inlineBookingHtml = hasBookingLink
    ? ''
    : '<p style="margin:0 0 14px;color:#2F3337;">Termine können Sie bei Bedarf jederzeit online vereinbaren: https://alpha-kosmetik.ch/online-termine/</p>';
  const inlineBookingText = hasBookingLink
    ? ''
    : 'Termine können Sie bei Bedarf jederzeit online vereinbaren: https://alpha-kosmetik.ch/online-termine/';

  const signatureHtml = `<div style="margin:24px 0 0;padding-top:16px;border-top:1px solid #EAE6DF;font-size:14.5px;color:#2F3337;line-height:1.6;">Herzliche Grüsse<br/><strong>Claudete</strong><br/><span style="font-size:13px;color:#5B6066;">Alpha Kosmetik · Gottfried-Keller-Strasse 7, 8001 Zürich · 078 626 09 88</span></div>`;
  const signatureText =
    'Herzliche Grüsse\nClaudete\nAlpha Kosmetik\nGottfried-Keller-Strasse 7, 8001 Zürich · 078 626 09 88';

  const igUrl = String(config.email.socialInstagramUrl || '').trim();
  const fbUrl = String(config.email.socialFacebookUrl || '').trim();
  const socialItems = [];
  if (/^https?:\/\//i.test(igUrl)) {
    socialItems.push({ label: 'Instagram', url: igUrl });
  }
  if (/^https?:\/\//i.test(fbUrl)) {
    socialItems.push({ label: 'Facebook', url: fbUrl });
  }

  const socialHtml =
    socialItems.length > 0
      ? `<p style="margin:8px 0 0;font-size:13px;color:#5A6066;">Folgen Sie uns: ${socialItems
          .map(
            (s) =>
              `<a href="${escapeHtml(s.url)}" style="color:#2F3337;text-decoration:underline;">${s.label}</a>`
          )
          .join(' &middot; ')}</p>`
      : '';
  const socialText =
    socialItems.length > 0
      ? `Folgen Sie uns:\n${socialItems.map((s) => `${s.label}: ${s.url}`).join('\n')}`
      : '';

  const unsubHtml = unsubscribeUrl
    ? `<p style="margin:16px 0 0;font-size:12px;color:#7A7F85;">Falls Sie keine weiteren Nachrichten wünschen, können Sie sich hier <a href="${escapeHtml(unsubscribeUrl)}" style="color:#7A7F85;text-decoration:underline;">abmelden</a>.</p>`
    : '';
  const unsubText = unsubscribeUrl
    ? `Falls Sie keine weiteren Nachrichten wünschen, können Sie sich hier abmelden: ${unsubscribeUrl}`
    : '';

  const htmlContent = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px 16px;background-color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15.5px;line-height:1.7;color:#2F3337;">
  <div style="max-width:580px;margin:0 auto;background-color:#FFFFFF;">
    <div style="border-left:2px solid #B8262E;padding-left:12px;margin:0 0 22px;">
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:600;color:#2F3337;line-height:1.2;">Alpha Kosmetik</div>
      <div style="font-size:11px;color:#7A7F85;letter-spacing:0.08em;text-transform:uppercase;margin-top:2px;">Zürich Bellevue</div>
    </div>
    ${greetingHtml}
    ${bodyParagraphsHtml}
    ${imageHtml}
    ${inlineBookingHtml}
    ${signatureHtml}
    ${socialHtml}
    ${unsubHtml}
  </div>
</body>
</html>`;

  const textContent = [
    greetingText,
    ...paragraphs,
    inlineBookingText,
    signatureText,
    socialText,
    unsubText,
  ]
    .filter(Boolean)
    .join('\n\n');

  return { htmlContent, textContent };
}

export async function sendBrevoEmail({
  toEmail,
  toName = '',
  fromEmail = '',
  subject,
  htmlContent,
  textContent = '',
  headers = null,
  attachment = null,
}) {
  if (!config.email.brevoApiKey) {
    const err = new Error('Brevo ist noch nicht konfiguriert (BREVO_API_KEY fehlt).');
    err.status = 400;
    throw err;
  }
  if (!toEmail) {
    const err = new Error('Empfänger-E-Mail-Adresse fehlt.');
    err.status = 400;
    throw err;
  }

  const payload = {
    sender: {
      name: config.email.emailFromName || 'Alpha Kosmetik',
      email: String(fromEmail || config.email.emailFrom || 'info@alpha-kosmetik.ch').trim(),
    },
    to: [
      {
        email: String(toEmail).trim(),
        ...(toName ? { name: String(toName).trim() } : {}),
      },
    ],
    subject: String(subject || 'Alpha Kosmetik'),
    htmlContent,
    ...(textContent ? { textContent } : {}),
    ...(headers && typeof headers === 'object' ? { headers } : {}),
    ...(Array.isArray(attachment) && attachment.length > 0 ? { attachment } : {}),
  };

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': config.email.brevoApiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    const raw = await res.text();
    let detail = raw;
    try {
      const parsed = JSON.parse(raw);
      detail = parsed.message || parsed.code || raw;
    } catch {
      // keep raw
    }
    const err = new Error(`Brevo-Fehler (${res.status}): ${detail}`);
    err.status = res.status;
    throw err;
  }

  return res.json().catch(() => ({ ok: true }));
}

function buildLinksHtml(platformLinks = {}) {
  const entries = Object.entries(platformLinks).filter(([, url]) => Boolean(url));
  if (entries.length === 0) return '';
  const items = entries
    .map(([plat, url]) => {
      const label =
        plat === 'instagram' ? 'Instagram' : plat === 'facebook' ? 'Facebook' : plat;
      return `<li><strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(url)}" style="color:#B8262E;">${escapeHtml(url)}</a></li>`;
    })
    .join('');
  return `<p style="margin:14px 0 6px;"><strong>Direktlinks zum Beitrag:</strong></p><ul style="margin:0 0 14px;padding-left:20px;">${items}</ul>`;
}

export async function sendTestAdminEmail(overrideEmail = '') {
  if (!isBrevoConfigured()) {
    const err = new Error('Bitte setzen Sie BREVO_API_KEY in Render.');
    err.status = 400;
    throw err;
  }
  const targetEmail = String(overrideEmail || config.email.alertEmailTo || '').trim();
  if (!targetEmail) {
    const err = new Error('Bitte geben Sie eine Empfänger-E-Mail-Adresse ein oder setzen Sie ALERT_EMAIL_TO in Render.');
    err.status = 400;
    throw err;
  }

  const dashboardUrl = config.appBaseUrl || 'https://alpha-german.onrender.com';
  const htmlContent = buildBrandedEmailHtml({
    heading: 'Brevo E-Mail-Benachrichtigung aktiv',
    bodyHtml: `
      <p style="margin:0 0 14px;">Ihre E-Mail-Zustellung über <strong>Brevo</strong> ist erfolgreich eingerichtet. Sie erhalten ab sofort automatisch eine Mitteilung, sobald ein Beitrag auf Instagram oder Facebook veröffentlicht wird oder ein Fehler auftritt.</p>
      <p style="margin:20px 0 0;">
        <a href="${escapeHtml(dashboardUrl)}" style="background:#2F3337;color:#FFFFFF;padding:11px 18px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:600;">
          Dashboard öffnen
        </a>
      </p>
    `,
  });

  await sendBrevoEmail({
    toEmail: targetEmail,
    fromEmail: config.email.alertEmailFrom,
    subject: 'Alpha Kosmetik: Test-E-Mail funktioniert',
    htmlContent,
    textContent: `Alpha Kosmetik: Ihre E-Mail-Zustellung über Brevo funktioniert. Dashboard: ${dashboardUrl}`,
  });
}

export async function sendAdminPostNotification({ post, eventKind, errorMessage = '' }) {
  if (!isEmailAlertsConfigured() || !post) return;

  const kind = eventKind || post.status || 'published';
  const dedupKey = `${post.id}:${kind}`;
  if (sentNotifications.has(dedupKey)) return;
  sentNotifications.add(dedupKey);
  if (sentNotifications.size > 2000) {
    const first = sentNotifications.values().next().value;
    sentNotifications.delete(first);
  }

  const platformsText = (post.platforms || [])
    .map((p) => (p === 'instagram' ? 'Instagram' : p === 'facebook' ? 'Facebook' : p))
    .join(', ');
  const preview = escapeHtml((post.caption || '').slice(0, 260));
  const dashboardUrl = config.appBaseUrl || 'https://alpha-german.onrender.com';

  let subject = 'Alpha Kosmetik: Aktualisierung zu Ihrem Beitrag';
  let heading = 'Beitrags-Update';
  let intro = '';

  if (kind === 'published') {
    subject = 'Alpha Kosmetik: Ihr Beitrag ist jetzt live';
    heading = 'Beitrag erfolgreich veröffentlicht';
    intro = 'Ein neuer Beitrag wurde soeben erfolgreich auf Ihren Social-Media-Kanälen veröffentlicht.';
  } else if (kind === 'scheduled') {
    const when = formatZurichTime(post.scheduledFor);
    subject = `Alpha Kosmetik: Beitrag geplant (${when})`;
    heading = 'Neuer Beitrag geplant';
    intro = `Ein neuer Beitrag wurde für <strong>${escapeHtml(when)}</strong> (${config.timezone}) eingeplant.`;
  } else if (kind === 'partial') {
    subject = 'Alpha Kosmetik: Beitrag nur teilweise veröffentlicht';
    heading = 'Hinweis zur Beitragsveröffentlichung';
    intro = 'Ein Beitrag wurde nur auf einem Teil der gewählten Kanäle veröffentlicht.';
  } else if (kind === 'failed') {
    subject = 'Alpha Kosmetik: Beitrag konnte nicht veröffentlicht werden';
    heading = 'Veröffentlichung fehlgeschlagen';
    intro = 'Ein Beitrag konnte leider nicht veröffentlicht werden.';
  }

  const linksHtml = buildLinksHtml(post.platformLinks || {});
  const errHtml =
    errorMessage || post.errorMessage
      ? `<p style="color:#B8262E;margin:12px 0;"><strong>Hinweis:</strong> ${escapeHtml(errorMessage || post.errorMessage)}</p>`
      : '';

  const htmlContent = buildBrandedEmailHtml({
    heading,
    bodyHtml: `
      <p style="margin:0 0 12px;">${intro}</p>
      <p style="margin:0 0 12px;"><strong>Kanäle:</strong> ${escapeHtml(platformsText || 'Instagram / Facebook')}</p>
      ${linksHtml}
      ${errHtml}
      <p style="margin:12px 0 6px;"><strong>Textvorschau:</strong></p>
      <p style="margin:0 0 18px;padding:12px 14px;background:#F7F5F2;border-radius:8px;color:#2F3337;">${preview}</p>
      <p style="margin:0;">
        <a href="${escapeHtml(dashboardUrl)}" style="background:#2F3337;color:#FFFFFF;padding:11px 18px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:600;">
          Dashboard öffnen
        </a>
      </p>
    `,
  });

  const plainLinks = Object.entries(post.platformLinks || {})
    .filter(([, u]) => Boolean(u))
    .map(([p, u]) => `${p}: ${u}`)
    .join('\n');
  const textContent = [
    heading,
    `Kanäle: ${platformsText || 'Instagram / Facebook'}`,
    plainLinks,
    errorMessage || post.errorMessage || '',
    `Text: ${(post.caption || '').slice(0, 260)}`,
    `Dashboard: ${dashboardUrl}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    await sendBrevoEmail({
      toEmail: config.email.alertEmailTo,
      fromEmail: config.email.alertEmailFrom,
      subject,
      htmlContent,
      textContent,
    });
  } catch (err) {
    console.error('[Brevo Notify] Admin-E-Mail fehlgeschlagen:', err.message);
  }
}
