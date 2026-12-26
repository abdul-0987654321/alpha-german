import crypto from 'crypto';
import { config } from './config.js';
import { getToken, saveToken, deleteToken } from './store.js';

const CANVA_PROVIDER = 'canva';
const exportedPreviewCache = new Map();
const MAX_PREVIEW_CACHE = 20;

function cacheExportPreview(designId, { buffer, contentType, exportUrl }) {
  if (exportedPreviewCache.size >= MAX_PREVIEW_CACHE) {
    const oldestKey = exportedPreviewCache.keys().next().value;
    exportedPreviewCache.delete(oldestKey);
  }
  exportedPreviewCache.set(designId, {
    buffer,
    contentType: contentType || 'image/png',
    exportUrl,
    createdAt: Date.now(),
  });
}

export function getCachedExportPreview(designId) {
  const item = exportedPreviewCache.get(designId);
  if (!item) return null;
  if (Date.now() - item.createdAt > 1000 * 60 * 60) {
    exportedPreviewCache.delete(designId);
    return null;
  }
  return item;
}

export function isCanvaConfigured() {
  return Boolean(config.canva.clientId && config.canva.clientSecret);
}

export function createPkcePair() {
  const codeVerifier = crypto.randomBytes(48).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  const state = crypto.randomBytes(24).toString('hex');
  return { codeVerifier, codeChallenge, state };
}

export function buildAuthorizeUrl({ codeChallenge, state, redirectUri }) {
  if (!isCanvaConfigured()) {
    throw new Error(
      'Canva ist noch nicht vollständig eingerichtet (CANVA_CLIENT_ID oder CANVA_CLIENT_SECRET fehlt).'
    );
  }

  const effectiveRedirectUri = redirectUri || config.canva.redirectUri;
  if (!effectiveRedirectUri) {
    throw new Error('Canva Redirect-URI ist nicht konfiguriert (CANVA_REDIRECT_URI / APP_BASE_URL).');
  }

  const queryPairs = [
    ['code_challenge_method', 's256'],
    ['response_type', 'code'],
    ['client_id', config.canva.clientId],
    ['redirect_uri', effectiveRedirectUri],
    ['scope', config.canva.scopes],
    ['state', state],
    ['code_challenge', codeChallenge],
  ]
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  return `${config.canva.authorizeUrl}?${queryPairs}`;
}

function getBasicAuthHeader() {
  const creds = `${config.canva.clientId}:${config.canva.clientSecret}`;
  return `Basic ${Buffer.from(creds, 'utf8').toString('base64')}`;
}

async function exchangeToken(formParams) {
  if (!isCanvaConfigured()) {
    throw new Error('Canva Client-Zugangsdaten fehlen.');
  }

  const body = new URLSearchParams(formParams);
  const res = await fetch(`${config.canva.baseUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(20000),
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const msg = data.error_description || data.message || data.error || `HTTP ${res.status}`;
    throw new Error(`Canva Token-Austausch fehlgeschlagen: ${msg}`);
  }

  const expiresIn = Number(data.expires_in || 14400);
  return saveToken(CANVA_PROVIDER, {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || formParams.refresh_token || '',
    expiresAt: Date.now() + expiresIn * 1000,
    scope: data.scope || config.canva.scopes,
  });
}

export async function exchangeAuthorizationCode({ code, codeVerifier, redirectUri }) {
  const effectiveRedirectUri = redirectUri || config.canva.redirectUri;
  return exchangeToken({
    grant_type: 'authorization_code',
    code,
    code_verifier: codeVerifier,
    redirect_uri: effectiveRedirectUri,
  });
}

export async function getValidCanvaAccessToken() {
  const token = await getToken(CANVA_PROVIDER);
  if (!token || !token.accessToken) {
    const err = new Error(
      'Canva ist noch nicht verbunden. Bitte öffnen Sie «Einstellungen» und klicken Sie auf «Mit Canva verbinden».'
    );
    err.status = 400;
    err.code = 'CANVA_NOT_CONNECTED';
    throw err;
  }

  const bufferMs = 60 * 1000;
  if (!token.expiresAt || Date.now() >= token.expiresAt - bufferMs) {
    if (!token.refreshToken) {
      const err = new Error(
        'Ihre Canva-Sitzung ist abgelaufen. Bitte verbinden Sie Canva unter «Einstellungen» erneut.'
      );
      err.status = 401;
      err.code = 'CANVA_NOT_CONNECTED';
      throw err;
    }
    try {
      const refreshed = await exchangeToken({
        grant_type: 'refresh_token',
        refresh_token: token.refreshToken,
      });
      return refreshed.accessToken;
    } catch (err) {
      const authErr = new Error(
        `Canva-Verbindung abgelaufen. Bitte verbinden Sie Canva unter «Einstellungen» erneut. (${err.message})`
      );
      authErr.status = 401;
      authErr.code = 'CANVA_NOT_CONNECTED';
      throw authErr;
    }
  }

  return token.accessToken;
}

export async function getCanvaStatus() {
  const configured = isCanvaConfigured();
  let token = await getToken(CANVA_PROVIDER);

  // Proactively refresh if token is nearing expiry so connection stays alive across refreshes
  if (
    configured &&
    token &&
    token.refreshToken &&
    (!token.expiresAt || Date.now() >= token.expiresAt - 10 * 60 * 1000)
  ) {
    try {
      await getValidCanvaAccessToken();
      token = await getToken(CANVA_PROVIDER);
    } catch (err) {
      console.warn('[Canva Status] Proactive refresh warning:', err.message);
    }
  }

  const connected = Boolean(token && (token.accessToken || token.refreshToken));

  return {
    configured,
    connected,
    brandTemplateId: config.canva.brandTemplateId,
    updatedAt: token?.updatedAt || '',
  };
}

export async function disconnectCanva() {
  await deleteToken(CANVA_PROVIDER);
}

async function canvaApiRequest(endpoint, { method = 'GET', headers = {}, body } = {}) {
  const accessToken = await getValidCanvaAccessToken();
  const res = await fetch(`${config.canva.baseUrl}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...headers,
    },
    body,
    signal: AbortSignal.timeout(30000),
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    if (res.status === 401) {
      const err = new Error(
        'Canva-Anmeldung ungültig. Bitte verbinden Sie Canva unter «Einstellungen» erneut.'
      );
      err.status = 401;
      err.code = 'CANVA_NOT_CONNECTED';
      throw err;
    }
    const msg = data.message || data.error?.message || data.error || `HTTP ${res.status}`;
    const err = new Error(`Canva-Fehler: ${msg}`);
    err.status = res.status;
    throw err;
  }

  return data;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollJob(endpoint, { maxAttempts = 30, intervalMs = 1200, label = 'Canva-Auftrag' } = {}) {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await canvaApiRequest(endpoint);
    const job = res.job || res;
    if (job.status === 'success') {
      return job;
    }
    if (job.status === 'failed') {
      const reason = job.error?.message || job.error?.code || 'Unbekannter Fehler';
      throw new Error(`${label} fehlgeschlagen: ${reason}`);
    }
    await sleep(intervalMs);
  }
  throw new Error(`${label} hat zu lange gedauert. Bitte versuchen Sie es erneut.`);
}

async function uploadImageAssetToCanva(imageBuffer, filename = 'alpha-kosmetik.jpg') {
  const safeBase = String(filename || 'alpha-kosmetik.jpg')
    .replace(/[^\w.\-]/g, '_')
    .slice(0, 48) || 'foto.jpg';

  const metadataHeader = JSON.stringify({
    name_base64: Buffer.from(safeBase, 'utf8').toString('base64'),
  });

  const startRes = await canvaApiRequest('/asset-uploads', {
    method: 'POST',
    headers: {
      'Asset-Upload-Metadata': metadataHeader,
      'Content-Type': 'application/octet-stream',
    },
    body: imageBuffer,
  });

  const jobId = startRes.job?.id;
  if (!jobId) {
    if (startRes.job?.asset?.id) return startRes.job.asset.id;
    throw new Error('Canva Asset-Upload konnte nicht gestartet werden.');
  }

  const finishedJob = await pollJob(`/asset-uploads/${encodeURIComponent(jobId)}`, {
    label: 'Bild-Upload zu Canva',
  });

  const assetId = finishedJob.asset?.id;
  if (!assetId) {
    throw new Error('Canva hat keine Asset-ID zurückgegeben.');
  }
  return assetId;
}

export async function listBrandTemplates() {
  if (!isCanvaConfigured()) {
    return { configured: false, connected: false, templates: [] };
  }

  await getValidCanvaAccessToken();
  const res = await canvaApiRequest('/brand-templates?dataset=non_empty');
  let items = Array.isArray(res.items) ? res.items : [];

  // Fallback without dataset filter if none returned with dataset=non_empty
  if (items.length === 0) {
    const allRes = await canvaApiRequest('/brand-templates');
    items = Array.isArray(allRes.items) ? allRes.items : [];
  }

  const templates = items
    .filter((item) => item && item.id && String(item.title || '').trim())
    .map((item) => ({
      id: String(item.id).trim(),
      title: String(item.title).trim(),
      thumbnailUrl: item.thumbnail?.url || '',
      viewUrl: item.view_url || '',
    }));

  return {
    configured: true,
    connected: true,
    templates,
  };
}

async function getBrandTemplateDataset(brandTemplateId) {
  try {
    const res = await canvaApiRequest(
      `/brand-templates/${encodeURIComponent(brandTemplateId)}/dataset`
    );
    return res.dataset || null;
  } catch (err) {
    console.warn(`[Canva] Dataset lookup skipped for ${brandTemplateId}:`, err.message);
    return null;
  }
}

export async function generateCanvaDesign({
  imageBuffer,
  filename,
  imageUrl,
  title = '',
  subtitle = '',
  brandTemplateId = '',
}) {
  if (!isCanvaConfigured()) {
    const err = new Error('Canva ist noch nicht auf dem Server eingerichtet.');
    err.status = 400;
    throw err;
  }

  const targetTemplateId = String(brandTemplateId || '').trim() || config.canva.brandTemplateId;

  // Ensure user is connected before doing extra work
  await getValidCanvaAccessToken();

  let bufferToUpload = imageBuffer;
  let effectiveFilename = filename || 'alpha-kosmetik.jpg';

  if (!bufferToUpload && imageUrl) {
    const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(20000) });
    if (!imgRes.ok) {
      throw new Error('Das ausgewählte Foto konnte für Canva nicht geladen werden.');
    }
    const arr = await imgRes.arrayBuffer();
    bufferToUpload = Buffer.from(arr);
  }

  const [datasetSchema, assetId] = await Promise.all([
    getBrandTemplateDataset(targetTemplateId),
    bufferToUpload && bufferToUpload.length > 0
      ? uploadImageAssetToCanva(bufferToUpload, effectiveFilename)
      : Promise.resolve(''),
  ]);

  const cleanTitle = String(title || '').trim();
  const cleanSubtitle = String(subtitle || '').trim();
  const datasetData = {};

  if (datasetSchema && typeof datasetSchema === 'object') {
    const entries = Object.entries(datasetSchema);
    const imageKeys = entries.filter(([, v]) => v?.type === 'image').map(([k]) => k);
    const textKeys = entries.filter(([, v]) => v?.type === 'text').map(([k]) => k);

    if (assetId && imageKeys.length > 0) {
      const imgKey = imageKeys.includes('image') ? 'image' : imageKeys[0];
      datasetData[imgKey] = { type: 'image', asset_id: assetId };
    }

    const titleKey = textKeys.includes('title') ? 'title' : textKeys[0];
    const remainingTextKeys = textKeys.filter((k) => k !== titleKey);
    const subtitleKey = remainingTextKeys.includes('subtitle')
      ? 'subtitle'
      : remainingTextKeys[0];

    if (cleanTitle && titleKey) {
      datasetData[titleKey] = { type: 'text', text: cleanTitle };
    }
    if (cleanSubtitle && subtitleKey) {
      datasetData[subtitleKey] = { type: 'text', text: cleanSubtitle };
    }
  } else {
    if (assetId) {
      datasetData.image = { type: 'image', asset_id: assetId };
    }
    if (cleanTitle) {
      datasetData.title = { type: 'text', text: cleanTitle };
    }
    if (cleanSubtitle) {
      datasetData.subtitle = { type: 'text', text: cleanSubtitle };
    }
  }

  if (Object.keys(datasetData).length === 0) {
    const err = new Error('Bitte laden Sie ein Foto hoch oder geben Sie mindestens einen Titel ein.');
    err.status = 400;
    throw err;
  }

  // Start autofill job
  const autofillStart = await canvaApiRequest('/autofills', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      brand_template_id: targetTemplateId,
      data: datasetData,
    }),
  });

  const autofillJobId = autofillStart.job?.id;
  if (!autofillJobId) {
    throw new Error('Canva-Vorlage konnte nicht befüllt werden.');
  }

  const autofillJob = await pollJob(`/autofills/${encodeURIComponent(autofillJobId)}`, {
    label: 'Canva-Vorlage erstellen',
  });

  const designId = autofillJob.result?.design?.id;
  if (!designId) {
    throw new Error('Canva hat kein Design erstellt.');
  }

  // Export design as PNG
  const exportStart = await canvaApiRequest('/exports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      design_id: designId,
      format: { type: 'png' },
    }),
  });

  const exportJobId = exportStart.job?.id;
  if (!exportJobId) {
    throw new Error('Canva-Export konnte nicht gestartet werden.');
  }

  const exportJob = await pollJob(`/exports/${encodeURIComponent(exportJobId)}`, {
    label: 'Canva-Design exportieren',
  });

  const exportUrl = Array.isArray(exportJob.urls) ? exportJob.urls[0] : '';
  if (!exportUrl) {
    throw new Error('Canva hat keine Export-URL geliefert.');
  }

  // Fetch PNG bytes once into bounded cache so preview + Zernio upload work cleanly without CORS issues
  try {
    const pngRes = await fetch(exportUrl, { signal: AbortSignal.timeout(25000) });
    if (pngRes.ok) {
      const buf = Buffer.from(await pngRes.arrayBuffer());
      cacheExportPreview(designId, {
        buffer: buf,
        contentType: pngRes.headers.get('content-type') || 'image/png',
        exportUrl,
      });
    }
  } catch (err) {
    console.warn('Canva Export-Cache Warnung:', err.message);
  }

  return {
    designId,
    exportUrl,
    previewUrl: `/api/canva/preview/${encodeURIComponent(designId)}`,
  };
}
