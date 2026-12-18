import crypto from 'crypto';
import { config } from './config.js';
import { sendAdminPostNotification } from './notify.js';

const processedEventIds = new Set();
const MAX_PROCESSED_EVENTS = 5000;

function ensureApiKey() {
  if (!config.zernio.apiKey) {
    const err = new Error('Zernio ist noch nicht eingerichtet (ZERNIO_API_KEY fehlt).');
    err.status = 400;
    throw err;
  }
}

async function zernioFetch(endpoint, { method = 'GET', body } = {}) {
  ensureApiKey();
  const url = `${config.zernio.baseUrl}${endpoint}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${config.zernio.apiKey}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(25000),
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    if (res.status === 409) {
      const err = new Error(
        'Dieser Beitrag wurde bereits in den letzten 24 Stunden gepostet. Bitte ändern Sie den Text leicht.'
      );
      err.status = 409;
      err.details = data;
      throw err;
    }
    const msg =
      data?.error?.message ||
      data?.message ||
      data?.error ||
      `Zernio-Fehler (${res.status})`;
    const err = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    err.status = res.status;
    err.details = data;
    throw err;
  }

  return data;
}

export async function createPresignedUpload({ filename, contentType, size }) {
  const data = await zernioFetch('/media/presign', {
    method: 'POST',
    body: {
      filename: filename || 'upload.jpg',
      contentType: contentType || 'application/octet-stream',
      ...(size ? { size: Number(size) } : {}),
    },
  });

  const uploadUrl = data.uploadUrl || data.presignedUrl || data.url;
  const publicUrl = data.publicUrl || data.fileUrl || data.mediaUrl;
  if (!uploadUrl || !publicUrl) {
    throw new Error('Zernio hat keine gültige Upload-URL zurückgegeben.');
  }

  return { uploadUrl, publicUrl };
}

function normalizeAccount(raw) {
  return {
    id: raw._id || raw.id || '',
    platform: String(raw.platform || raw.provider || raw.type || '').toLowerCase(),
    username: raw.username || raw.handle || '',
    displayName: raw.displayName || raw.name || raw.username || '',
    profilePicture: raw.profilePicture || raw.avatarUrl || '',
    isActive: raw.isActive !== false && raw.status !== 'disconnected',
  };
}

export async function getAccounts() {
  if (!config.zernio.apiKey) {
    return {
      configured: false,
      accounts: [],
      error: null,
    };
  }

  try {
    const data = await zernioFetch('/accounts');
    const rawList = Array.isArray(data)
      ? data
      : Array.isArray(data.accounts)
        ? data.accounts
        : Array.isArray(data.data)
          ? data.data
          : [];

    const accounts = rawList.map(normalizeAccount).filter((a) => a.id && a.platform);
    return {
      configured: true,
      accounts,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      accounts: [],
      error: err.message,
    };
  }
}

export function extractPlatformLinks(postObj) {
  const links = {};
  const list = Array.isArray(postObj?.platforms) ? postObj.platforms : [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const plat = String(item.platform || item.provider || '').toLowerCase();
    const url = item.platformPostUrl || item.postUrl || item.permalink || item.url || '';
    if (plat && url) {
      links[plat] = String(url);
    }
  }
  return links;
}

export function mapZernioPostStatus(postObj, publishNow = false) {
  const rawStatus = String(postObj?.status || '').toLowerCase();
  const list = Array.isArray(postObj?.platforms) ? postObj.platforms : [];

  if (rawStatus === 'published' || rawStatus === 'partial' || rawStatus === 'failed') {
    return rawStatus;
  }

  if (list.length > 0) {
    const statuses = list.map((p) => String(p?.status || '').toLowerCase()).filter(Boolean);
    if (statuses.length > 0) {
      const anyPublished = statuses.some((s) => s === 'published' || Boolean(list.find((p) => p.platformPostUrl)));
      const allPublished = statuses.every((s) => s === 'published');
      const allFailed = statuses.every((s) => s === 'failed');
      if (allPublished) return 'published';
      if (allFailed) return 'failed';
      if (anyPublished && statuses.some((s) => s === 'failed')) return 'partial';
    }
  }

  if (rawStatus === 'scheduled' || rawStatus === 'pending') return 'scheduled';
  return publishNow ? 'published' : 'scheduled';
}

export function extractZernioError(postObj) {
  if (!postObj) return '';
  if (postObj.errorMessage || postObj.error) {
    return String(postObj.errorMessage || postObj.error);
  }
  const list = Array.isArray(postObj.platforms) ? postObj.platforms : [];
  const errs = list
    .filter((p) => p && (p.errorMessage || p.error))
    .map((p) => `${p.platform || 'Plattform'}: ${p.errorMessage || p.error}`);
  return errs.join(' | ');
}

export async function getPostFromZernio(zernioPostId) {
  if (!zernioPostId || !config.zernio.apiKey) return null;
  const data = await zernioFetch(`/posts/${encodeURIComponent(zernioPostId)}`);
  const postObj = data.post || data.data || data;
  return {
    zernioPostId: postObj._id || postObj.id || zernioPostId,
    status: mapZernioPostStatus(postObj, false),
    platformLinks: extractPlatformLinks(postObj),
    errorMessage: extractZernioError(postObj),
    publishedAt: postObj.publishedAt || '',
    raw: postObj,
  };
}

export async function createPostOnZernio({
  caption,
  mediaUrl,
  mediaType = 'image',
  platforms = [],
  scheduledFor = '',
  publishNow = false,
}) {
  const { accounts, error } = await getAccounts();
  if (error) {
    throw new Error(`Verbundene Social-Media-Konten konnten nicht geladen werden: ${error}`);
  }

  const wanted = platforms.map((p) => String(p).toLowerCase());
  const resolvedPlatforms = [];

  for (const target of wanted) {
    const match = accounts.find((a) => a.platform === target && a.isActive);
    if (!match) {
      const label = target === 'instagram' ? 'Instagram' : target === 'facebook' ? 'Facebook' : target;
      const err = new Error(
        `${label} ist über Zernio noch nicht verbunden. Bitte prüfen Sie Ihre Konten in den Einstellungen.`
      );
      err.status = 400;
      throw err;
    }
    resolvedPlatforms.push({ platform: target, accountId: match.id });
  }

  if (resolvedPlatforms.length === 0) {
    const err = new Error('Bitte wählen Sie mindestens eine Plattform (Instagram oder Facebook) aus.');
    err.status = 400;
    throw err;
  }

  const payload = {
    content: caption,
    platforms: resolvedPlatforms,
    ...(mediaUrl
      ? {
          mediaItems: [
            {
              type: mediaType === 'video' ? 'video' : 'image',
              url: mediaUrl,
            },
          ],
        }
      : {}),
  };

  if (publishNow) {
    payload.publishNow = true;
  } else if (scheduledFor) {
    payload.scheduledFor = scheduledFor;
    payload.timezone = config.timezone;
  } else {
    payload.publishNow = true;
  }

  const data = await zernioFetch('/posts', {
    method: 'POST',
    body: payload,
  });

  const postObj = data.post || data.data || data;
  const zernioPostId = postObj._id || postObj.id || '';
  const zernioStatus = mapZernioPostStatus(postObj, publishNow);
  const platformLinks = extractPlatformLinks(postObj);

  return {
    zernioPostId,
    status: zernioStatus,
    platformLinks,
    errorMessage: extractZernioError(postObj),
    raw: postObj,
  };
}

export async function deletePostOnZernio(zernioPostId) {
  if (!zernioPostId || !config.zernio.apiKey) return;
  try {
    await zernioFetch(`/posts/${encodeURIComponent(zernioPostId)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    // If already deleted or published, ignore 404
    if (err.status !== 404) {
      throw err;
    }
  }
}

export function verifyWebhookSignature(rawBody, signatureHeader) {
  const secret = config.zernio.webhookSecret;
  if (!secret) {
    // If no secret configured yet, fail closed in production, warn in dev
    return !config.isProd;
  }
  if (!signatureHeader || !Buffer.isBuffer(rawBody)) {
    return false;
  }

  const cleanedHeader = String(signatureHeader).trim().replace(/^sha256=/i, '');
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  const sigBuf = Buffer.from(cleanedHeader, 'utf8');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export function isDuplicateWebhookEvent(eventId) {
  if (!eventId) return false;
  return processedEventIds.has(eventId);
}

export function markWebhookEventProcessed(eventId) {
  if (!eventId) return;
  if (processedEventIds.size >= MAX_PROCESSED_EVENTS) {
    const first = processedEventIds.values().next().value;
    processedEventIds.delete(first);
  }
  processedEventIds.add(eventId);
}

export async function sendFailureAlertEmail({ post, errorMessage }) {
  await sendAdminPostNotification({
    post,
    eventKind: post?.status === 'partial' ? 'partial' : 'failed',
    errorMessage,
  });
}
