import 'dotenv/config';
import crypto from 'crypto';

const port = Number(process.env.PORT) || 3000;
const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv.toLowerCase() === 'production';

const rawBaseUrl =
  process.env.APP_BASE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  `http://127.0.0.1:${port}`;
const appBaseUrl = rawBaseUrl.replace(/\/+$/, '');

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
    apiKey: process.env.ZERNIO_API_KEY || '',
    webhookSecret: process.env.ZERNIO_WEBHOOK_SECRET || '',
    baseUrl: 'https://zernio.com/api/v1',
  },
  canva: {
    clientId: process.env.CANVA_CLIENT_ID || 'OC-AaKEL4TvHVgd',
    clientSecret: process.env.CANVA_CLIENT_SECRET || '',
    redirectUri: process.env.CANVA_REDIRECT_URI || `${appBaseUrl}/api/canva/callback`,
    brandTemplateId: process.env.CANVA_BRAND_TEMPLATE_ID || 'EAHd_QML3bk',
    baseUrl: 'https://api.canva.com/rest/v1',
    authorizeUrl: 'https://www.canva.com/api/oauth/authorize',
    scopes:
      'asset:read asset:write brandtemplate:content:read brandtemplate:meta:read design:content:read design:content:write design:meta:read profile:read',
  },
  sheets: {
    sheetId: process.env.GOOGLE_SHEET_ID || '',
    serviceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '',
  },
  alerts: {
    resendApiKey: process.env.RESEND_API_KEY || '',
    emailTo: process.env.ALERT_EMAIL_TO || '',
  },
};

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
        ? `Client ${config.canva.clientId} | Vorlage ${config.canva.brandTemplateId}`
        : 'CANVA_CLIENT_SECRET fehlt'
    )
  );
  console.log(
    status(
      Boolean(config.sheets.sheetId && config.sheets.serviceAccountJson),
      'Speicher',
      config.sheets.sheetId && config.sheets.serviceAccountJson
        ? 'Google Sheets aktiv (Tabs: Posts, Tokens)'
        : 'Lokaler JSON-Fallback (nur Entwicklung)'
    )
  );
  console.log(
    status(
      Boolean(config.alerts.resendApiKey && config.alerts.emailTo),
      'Fehler-E-Mail',
      config.alerts.resendApiKey && config.alerts.emailTo
        ? `Resend aktiv -> ${config.alerts.emailTo}`
        : 'Optional deaktiviert'
    )
  );
  console.log('====================================================\n');
}
