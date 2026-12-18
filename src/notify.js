import nodemailer from 'nodemailer';
import { config } from './config.js';

let smtpTransporter = null;
const sentNotifications = new Set();

function getSmtpTransporter() {
  if (!config.alerts.smtpUser || !config.alerts.smtpPass) return null;
  if (!smtpTransporter) {
    smtpTransporter = nodemailer.createTransport({
      host: config.alerts.smtpHost || 'smtp.gmail.com',
      port: Number(config.alerts.smtpPort) || 465,
      secure: (Number(config.alerts.smtpPort) || 465) === 465,
      auth: {
        user: config.alerts.smtpUser,
        pass: config.alerts.smtpPass,
      },
    });
  }
  return smtpTransporter;
}

export function isEmailJsConfigured() {
  return Boolean(
    config.alerts.emailjsServiceId &&
      config.alerts.emailjsTemplateId &&
      config.alerts.emailjsPublicKey
  );
}

export function isEmailAlertsConfigured() {
  return Boolean(
    config.alerts.emailTo &&
      (isEmailJsConfigured() ||
        config.alerts.resendApiKey ||
        (config.alerts.smtpUser && config.alerts.smtpPass))
  );
}

function escapeHtml(str) {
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

function buildLinksHtml(platformLinks = {}) {
  const entries = Object.entries(platformLinks).filter(([, url]) => Boolean(url));
  if (entries.length === 0) return '';
  const items = entries
    .map(([plat, url]) => {
      const label =
        plat === 'instagram' ? 'Instagram' : plat === 'facebook' ? 'Facebook' : plat;
      return `<li><strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(url)}">${escapeHtml(url)}</a></li>`;
    })
    .join('');
  return `<p><strong>Direktlinks zum Beitrag:</strong></p><ul>${items}</ul>`;
}

async function deliverEmail({ subject, html, textMessage = '' }) {
  if (isEmailJsConfigured()) {
    const body = {
      service_id: config.alerts.emailjsServiceId,
      template_id: config.alerts.emailjsTemplateId,
      user_id: config.alerts.emailjsPublicKey,
      ...(config.alerts.emailjsPrivateKey
        ? { accessToken: config.alerts.emailjsPrivateKey }
        : {}),
      template_params: {
        to_email: config.alerts.emailTo,
        email: config.alerts.emailTo,
        subject,
        message: textMessage || subject,
        html_message: html,
        dashboard_url: config.appBaseUrl || 'https://alpha-german.onrender.com',
      },
    };

    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`EmailJS (${res.status}): ${errText}`);
    }
    return;
  }

  const transporter = getSmtpTransporter();
  if (transporter) {
    await transporter.sendMail({
      from: `Alpha Kosmetik Studio <${config.alerts.smtpUser}>`,
      to: config.alerts.emailTo,
      subject,
      html,
    });
    return;
  }

  if (config.alerts.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.alerts.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.alerts.resendFrom,
        to: [config.alerts.emailTo],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      const text = await res.text();
      let msg = text;
      try {
        const parsed = JSON.parse(text);
        msg = parsed.message || parsed.error || text;
      } catch {
        // keep raw
      }
      throw new Error(`Resend (${res.status}): ${msg}`);
    }
    return;
  }

  throw new Error('E-Mail-Versand ist noch nicht konfiguriert.');
}

export async function sendTestAdminEmail() {
  if (!isEmailAlertsConfigured()) {
    const err = new Error(
      'Bitte setzen Sie EmailJS (EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY) und ALERT_EMAIL_TO in Render.'
    );
    err.status = 400;
    throw err;
  }

  const dashboardUrl = config.appBaseUrl || 'https://alpha-german.onrender.com';
  const plain = `Alpha Kosmetik: Ihre E-Mail-Benachrichtigungen sind aktiv. Dashboard: ${dashboardUrl}`;
  await deliverEmail({
    subject: 'Alpha Kosmetik: Test-Benachrichtigung funktioniert',
    textMessage: plain,
    html: `
      <div style="font-family: Arial, sans-serif; color: #221E1B; line-height: 1.55; max-width: 600px;">
        <h2 style="color: #8B1A1A;">Alpha Kosmetik E-Mail-Benachrichtigung</h2>
        <p>Ihre Benachrichtigungen sind aktiv. Sie erhalten ab sofort automatisch eine kurze E-Mail, sobald ein Beitrag auf Instagram oder Facebook veröffentlicht wurde.</p>
        <p style="margin-top: 18px;">
          <a href="${escapeHtml(dashboardUrl)}" style="background:#8B1A1A;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block;">
            Dashboard öffnen
          </a>
        </p>
      </div>
    `,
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
  const preview = escapeHtml((post.caption || '').slice(0, 240));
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
      ? `<p style="color:#8B1A1A;"><strong>Hinweis:</strong> ${escapeHtml(errorMessage || post.errorMessage)}</p>`
      : '';

  const html = `
    <div style="font-family: Arial, sans-serif; color: #221E1B; line-height: 1.55; max-width: 600px;">
      <h2 style="color: #8B1A1A; margin-bottom: 8px;">${heading}</h2>
      <p>${intro}</p>
      <p><strong>Kanäle:</strong> ${escapeHtml(platformsText || 'Instagram / Facebook')}</p>
      ${linksHtml}
      ${errHtml}
      <p><strong>Textvorschau:</strong><br/>${preview}</p>
      <p style="margin-top: 20px;">
        <a href="${escapeHtml(dashboardUrl)}" style="background:#8B1A1A;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block;">
          Dashboard öffnen
        </a>
      </p>
    </div>
  `;

  const plainLinks = Object.entries(post.platformLinks || {})
    .filter(([, u]) => Boolean(u))
    .map(([p, u]) => `${p}: ${u}`)
    .join('\n');
  const plainText = [
    heading,
    `Kanäle: ${platformsText || 'Instagram / Facebook'}`,
    plainLinks,
    errorMessage || post.errorMessage || '',
    `Text: ${(post.caption || '').slice(0, 240)}`,
    `Dashboard: ${dashboardUrl}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    await deliverEmail({ subject, html, textMessage: plainText });
  } catch (err) {
    console.error('[Notify] Admin-E-Mail fehlgeschlagen:', err.message);
  }
}
