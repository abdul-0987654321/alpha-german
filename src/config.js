import 'dotenv/config';
import crypto from 'crypto';

const port = Number(process.env.PORT) || 3000;
const nodeEnv = process.env.NODE_ENV || 'development';
const isRender =
  String(process.env.RENDER || '').toLowerCase() === 'true' ||
  Boolean(process.env.RENDER_EXTERNAL_URL);
const isProd = nodeEnv.toLowerCase() === 'production' || isRender;

function cleanEnvValue(val) {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/^['"]+|['"]+$/g, '');
}

function cleanEnvUrl(val) {
  return cleanEnvValue(val).replace(/\/+$/, '');
}

function isLocalhostUrl(urlStr) {
  if (!urlStr) return false;
  try {
    const { hostname } = new URL(urlStr);
    return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1';
  } catch {
    return /127\.0\.0\.1|localhost/i.test(urlStr);
  }
}

const envAppBaseUrl = cleanEnvUrl(process.env.APP_BASE_URL);
const envRenderUrl = cleanEnvUrl(process.env.RENDER_EXTERNAL_URL);
const envCanvaRedirectUri = cleanEnvUrl(process.env.CANVA_REDIRECT_URI);

const rawBaseUrl =
  (envAppBaseUrl && !(isProd && isLocalhostUrl(envAppBaseUrl)) ? envAppBaseUrl : '') ||
  (envRenderUrl && !(isProd && isLocalhostUrl(envRenderUrl)) ? envRenderUrl : '') ||
  (isProd ? '' : `http://127.0.0.1:${port}`);
const appBaseUrl = rawBaseUrl.replace(/\/+$/, '');

const resolvedCanvaRedirectUri =
  (envCanvaRedirectUri && !(isProd && isLocalhostUrl(envCanvaRedirectUri))
    ? envCanvaRedirectUri
    : '') ||
  (appBaseUrl ? `${appBaseUrl}/api/canva/callback` : '');

// Ephemeral fallback only for local dev when SESSION_SECRET is unset
const ephemeralSecret = crypto.randomBytes(32).toString('hex');
const hasConfiguredSecret = Boolean(
  process.env.SESSION_SECRET && process.env.SESSION_SECRET !== 'change-me-long-random-string'
);

export const config = {
  port,
  nodeEnv,
  isProd,
  appBaseUrl,
  timezone: 'Europe/Zurich',
  auth: {
    password: process.env.DASHBOARD_PASSWORD || '',
    sessionSecret: process.env.SESSION_SECRET || ephemeralSecret,
    usingEphemeralSecret: !process.env.SESSION_SECRET,
    hasWeakPassword:
      !process.env.DASHBOARD_PASSWORD || process.env.DASHBOARD_PASSWORD === 'change-me',
    hasConfiguredSecret,
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  },
  zernio: {
    apiKey: cleanEnvValue(process.env.ZERNIO_API_KEY),
    webhookSecret: cleanEnvValue(process.env.ZERNIO_WEBHOOK_SECRET),
    baseUrl: 'https://zernio.com/api/v1',
  },
  canva: {
    clientId: cleanEnvValue(process.env.CANVA_CLIENT_ID) || 'OC-AaKEL4TvHVgd',
    clientSecret: cleanEnvValue(process.env.CANVA_CLIENT_SECRET),
    redirectUri: resolvedCanvaRedirectUri,
    brandTemplateId: cleanEnvValue(process.env.CANVA_BRAND_TEMPLATE_ID) || 'EAHd_QML3bk',
    baseUrl: 'https://api.canva.com/rest/v1',
    authorizeUrl: 'https://www.canva.com/api/oauth/authorize',
    scopes:
      'asset:read asset:write brandtemplate:content:read brandtemplate:meta:read design:content:read design:content:write design:meta:read profile:read',
  },
  sheets: {
    scriptUrl: cleanEnvUrl(process.env.GOOGLE_SHEET_SCRIPT_URL),
    secret: cleanEnvValue(process.env.GOOGLE_SHEET_SECRET),
  },
  alerts: {
    emailjsServiceId: cleanEnvValue(process.env.EMAILJS_SERVICE_ID),
    emailjsTemplateId: cleanEnvValue(process.env.EMAILJS_TEMPLATE_ID),
    emailjsPublicKey: cleanEnvValue(process.env.EMAILJS_PUBLIC_KEY),
    emailjsPrivateKey: cleanEnvValue(process.env.EMAILJS_PRIVATE_KEY),
    resendApiKey: cleanEnvValue(process.env.RESEND_API_KEY),
    resendFrom:
      cleanEnvValue(process.env.RESEND_FROM) ||
      'Alpha Kosmetik Studio <onboarding@resend.dev>',
    smtpHost: cleanEnvValue(process.env.SMTP_HOST) || 'smtp.gmail.com',
    smtpPort: Number(process.env.SMTP_PORT) || 465,
    smtpUser: cleanEnvValue(process.env.SMTP_USER),
    smtpPass: cleanEnvValue(process.env.SMTP_PASS),
    emailTo: cleanEnvValue(process.env.ALERT_EMAIL_TO || process.env.ADMIN_EMAIL),
  },
};

export function resolveCanvaRedirectUri(req) {
  const host = req?.get?.('host') || req?.headers?.host || '';
  const protoHeader = req?.headers?.['x-forwarded-proto'];
  const proto =
    (typeof protoHeader === 'string' && protoHeader.split(',')[0].trim()) ||
    req?.protocol ||
    'https';
  const reqOrigin = host ? `${proto}://${host}` : '';
  const isNonLocalContext = isProd || Boolean(reqOrigin && !isLocalhostUrl(reqOrigin));

  // Prefer explicit CANVA_REDIRECT_URI when valid (and not localhost in production/public host)
  if (envCanvaRedirectUri && !(isNonLocalContext && isLocalhostUrl(envCanvaRedirectUri))) {
    return envCanvaRedirectUri;
  }

  // Fallback to APP_BASE_URL + /api/canva/callback (or RENDER_EXTERNAL_URL)
  const baseCandidate =
    (envAppBaseUrl && !(isNonLocalContext && isLocalhostUrl(envAppBaseUrl))
      ? envAppBaseUrl
      : '') || envRenderUrl;
  if (baseCandidate) {
    return `${baseCandidate}/api/canva/callback`;
  }

  // Derive from incoming request host if env vars were missing or left pointing to localhost
  if (reqOrigin && !(isProd && isLocalhostUrl(reqOrigin))) {
    return `${reqOrigin}/api/canva/callback`;
  }

  return resolvedCanvaRedirectUri;
}

export function resolvePostCallbackRedirectUrl(req, pathWithQuery) {
  const safePath = pathWithQuery.startsWith('/') ? pathWithQuery : `/${pathWithQuery}`;
  if (appBaseUrl && !isLocalhostUrl(appBaseUrl)) {
    return `${appBaseUrl}${safePath}`;
  }
  const host = req?.get?.('host') || req?.headers?.host || '';
  const protoHeader = req?.headers?.['x-forwarded-proto'];
  const proto =
    (typeof protoHeader === 'string' && protoHeader.split(',')[0].trim()) ||
    req?.protocol ||
    'https';
  const reqOrigin = host ? `${proto}://${host}` : '';
  if (reqOrigin && !isLocalhostUrl(reqOrigin)) {
    return `${reqOrigin}${safePath}`;
  }
  return safePath;
}

export function logStartupDiagnostics() {
  const status = (ok, label, detail = '') =>
    `  [${ok ? 'OK' : 'WARN'}] ${label}${detail ? ` — ${detail}` : ''}`;

  console.log(`\n=== Alpha Kosmetik Dashboard (${config.nodeEnv}) ===`);
  console.log(`  Port: ${config.port} | Zeitzone: ${config.timezone} | URL: ${config.appBaseUrl}`);
  console.log(
    status(
      !config.auth.hasWeakPassword && config.auth.hasConfiguredSecret,
      'Auth',
      config.auth.hasWeakPassword
        ? 'DASHBOARD_PASSWORD fehlt oder ist Standardwert'
        : config.auth.usingEphemeralSecret
          ? 'Temporäres SESSION_SECRET aktiv (nur lokal)'
          : 'Passwort & Session-Secret konfiguriert'
    )
  );
  console.log(
    status(
      Boolean(config.openai.apiKey),
      'OpenAI',
      config.openai.apiKey ? `Modell: ${config.openai.model}` : 'OPENAI_API_KEY fehlt'
    )
  );
  console.log(
    status(
      Boolean(config.zernio.apiKey),
      'Zernio',
      config.zernio.apiKey
        ? config.zernio.webhookSecret
          ? 'API-Key & Webhook-Secret gesetzt'
          : 'API-Key gesetzt (ZERNIO_WEBHOOK_SECRET fehlt)'
        : 'ZERNIO_API_KEY fehlt'
    )
  );
  console.log(
    status(
      Boolean(config.canva.clientId && config.canva.clientSecret),
      'Canva',
      config.canva.clientSecret
        ? `Client ${config.canva.clientId} | Vorlage ${config.canva.brandTemplateId} | Redirect ${config.canva.redirectUri || '(dynamisch aus Request-Host)'}`
        : 'CANVA_CLIENT_SECRET fehlt'
    )
  );
  console.log(
    status(
      Boolean(config.sheets.scriptUrl),
      'Speicher',
      config.sheets.scriptUrl
        ? 'Google Sheets (Apps Script Web App) aktiv'
        : 'Lokaler JSON-Fallback (nur Entwicklung)'
    )
  );
  const hasEmailJs = Boolean(
    config.alerts.emailjsServiceId &&
      config.alerts.emailjsTemplateId &&
      config.alerts.emailjsPublicKey
  );
  const hasEmailAlerts = Boolean(
    config.alerts.emailTo &&
      (hasEmailJs ||
        config.alerts.resendApiKey ||
        (config.alerts.smtpUser && config.alerts.smtpPass))
  );
  const emailProviderLabel = hasEmailJs
    ? 'EmailJS'
    : config.alerts.smtpUser
      ? 'SMTP'
      : 'Resend';
  console.log(
    status(
      hasEmailAlerts,
      'Admin-E-Mail',
      hasEmailAlerts
        ? `${emailProviderLabel} aktiv -> ${config.alerts.emailTo}`
        : 'Optional deaktiviert'
    )
  );
  console.log('====================================================\n');
}
