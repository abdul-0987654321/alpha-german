import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { config } from './config.js';

const LOCAL_STORE_PATH = path.resolve(process.cwd(), 'data', 'store.json');
const tokenMemoryCache = new Map();
const campaignImageFallbackCache = new Map();

let writeQueue = Promise.resolve();
function withLock(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

function hasAppsScriptConfig() {
  return Boolean(config.sheets.scriptUrl);
}

// ============================================================================
// Google Apps Script Web App Client
// ============================================================================

async function callAppsScript(action, payload = {}) {
  if (!hasAppsScriptConfig()) {
    throw new Error('GOOGLE_SHEET_SCRIPT_URL is not configured.');
  }

  const res = await fetch(config.sheets.scriptUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      secret: config.sheets.secret || '',
      action,
      payload,
    }),
    signal: AbortSignal.timeout(20000),
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `Google Apps Script returned invalid JSON (HTTP ${res.status}): ${text.slice(0, 180)}`
    );
  }

  if (!res.ok || !data || data.ok === false) {
    throw new Error(
      data?.error || `Google Apps Script request failed (HTTP ${res.status}).`
    );
  }

  return data;
}

function normalizePost(raw) {
  if (!raw || !raw.id) return null;

  let platforms = [];
  if (Array.isArray(raw.platforms)) {
    platforms = raw.platforms;
  } else if (typeof raw.platforms === 'string' && raw.platforms.trim()) {
    try {
      const parsed = JSON.parse(raw.platforms);
      platforms = Array.isArray(parsed) ? parsed : [];
    } catch {
      platforms = raw.platforms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  let platformLinks = {};
  if (raw.platformLinks && typeof raw.platformLinks === 'object' && !Array.isArray(raw.platformLinks)) {
    platformLinks = raw.platformLinks;
  } else if (typeof raw.platformLinks === 'string' && raw.platformLinks.trim()) {
    try {
      const parsedLinks = JSON.parse(raw.platformLinks);
      if (parsedLinks && typeof parsedLinks === 'object' && !Array.isArray(parsedLinks)) {
        platformLinks = parsedLinks;
      }
    } catch {
      platformLinks = {};
    }
  }

  const errorText = raw.errorMessage || raw.error || '';
  return {
    id: String(raw.id),
    zernioPostId: String(raw.zernioPostId || ''),
    status: String(raw.status || 'scheduled'),
    caption: String(raw.caption || ''),
    mediaUrl: String(raw.mediaUrl || ''),
    mediaType: String(raw.mediaType || 'image'),
    platforms,
    platformLinks,
    scheduledFor: String(raw.scheduledFor || ''),
    publishedAt: String(raw.publishedAt || ''),
    createdAt: String(raw.createdAt || ''),
    updatedAt: String(raw.updatedAt || ''),
    errorMessage: String(errorText),
    error: String(errorText),
    canvaDesignId: String(raw.canvaDesignId || ''),
  };
}

// ============================================================================
// Local JSON Fallback (only when GOOGLE_SHEET_SCRIPT_URL is unset)
// ============================================================================

async function readLocalStore() {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      tokens: parsed.tokens && typeof parsed.tokens === 'object' ? parsed.tokens : {},
      webhookEvents: Array.isArray(parsed.webhookEvents) ? parsed.webhookEvents : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { posts: [], tokens: {}, webhookEvents: [], subscribers: [], campaigns: [] };
    }
    throw err;
  }
}

async function writeLocalStore(data) {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// ============================================================================
// Public Store API
// ============================================================================

export async function getStorageStatus() {
  if (!hasAppsScriptConfig()) {
    return {
      mode: 'local',
      connected: true,
      label: 'Local (Dev Mode)',
      detail: 'Google Sheets Web App URL not set – storing locally in data/store.json.',
    };
  }

  try {
    await callAppsScript('ping');
    return {
      mode: 'sheets',
      connected: true,
      label: 'Connected (Google Sheets)',
      detail: 'Posts, Canva tokens, and webhook events are persisted in Google Sheets.',
    };
  } catch (err) {
    return {
      mode: 'sheets',
      connected: false,
      label: 'Google Sheets Error',
      detail: err.message,
    };
  }
}

export async function listPosts() {
  if (!hasAppsScriptConfig()) {
    const store = await readLocalStore();
    return [...store.posts]
      .map(normalizePost)
      .filter(Boolean)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  const res = await callAppsScript('listPosts');
  return (res.posts || [])
    .map(normalizePost)
    .filter(Boolean)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function getPostById(id) {
  const posts = await listPosts();
  return posts.find((p) => p.id === id) || null;
}

export async function findPostByZernioId(zernioPostId) {
  if (!zernioPostId) return null;
  const posts = await listPosts();
  return posts.find((p) => p.zernioPostId === zernioPostId) || null;
}

export async function createPost(postInput) {
  return withLock(async () => {
    const now = new Date().toISOString();
    const status = postInput.status || 'scheduled';
    const post = {
      id: postInput.id || crypto.randomUUID(),
      zernioPostId: postInput.zernioPostId || '',
      status,
      caption: postInput.caption || '',
      mediaUrl: postInput.mediaUrl || '',
      mediaType: postInput.mediaType || 'image',
      platforms: postInput.platforms || [],
      platformLinks: postInput.platformLinks || {},
      scheduledFor: postInput.scheduledFor || '',
      publishedAt:
        postInput.publishedAt || (status === 'published' ? now : ''),
      createdAt: postInput.createdAt || now,
      updatedAt: now,
      errorMessage: postInput.errorMessage || postInput.error || '',
      error: postInput.errorMessage || postInput.error || '',
      canvaDesignId: postInput.canvaDesignId || '',
    };

    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      store.posts.push(post);
      await writeLocalStore(store);
      return normalizePost(post);
    }

    const res = await callAppsScript('savePost', {
      ...post,
      platforms: JSON.stringify(post.platforms || []),
      platformLinks: JSON.stringify(post.platformLinks || {}),
    });
    return normalizePost(res.post || post);
  });
}

export async function updatePost(id, updates) {
  return withLock(async () => {
    const now = new Date().toISOString();
    const errorVal =
      updates.errorMessage !== undefined ? updates.errorMessage : updates.error;

    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      const idx = store.posts.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const existing = store.posts[idx];
      const nextStatus = updates.status !== undefined ? updates.status : existing.status;
      store.posts[idx] = {
        ...existing,
        ...updates,
        ...(errorVal !== undefined ? { errorMessage: errorVal, error: errorVal } : {}),
        publishedAt:
          updates.publishedAt !== undefined
            ? updates.publishedAt
            : nextStatus === 'published' && !existing.publishedAt
              ? now
              : existing.publishedAt || '',
        updatedAt: now,
      };
      await writeLocalStore(store);
      return normalizePost(store.posts[idx]);
    }

    const payload = { id, ...updates };
    if (Array.isArray(payload.platforms)) {
      payload.platforms = JSON.stringify(payload.platforms);
    }
    if (payload.platformLinks && typeof payload.platformLinks === 'object') {
      payload.platformLinks = JSON.stringify(payload.platformLinks);
    }
    if (errorVal !== undefined) {
      payload.error = errorVal;
    }
    if (updates.status === 'published' && updates.publishedAt === undefined) {
      payload.publishedAt = now;
    }

    const res = await callAppsScript('updatePost', payload);
    return normalizePost(res.post);
  });
}

export async function deletePost(id) {
  return withLock(async () => {
    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      const before = store.posts.length;
      store.posts = store.posts.filter((p) => p.id !== id);
      if (store.posts.length === before) return false;
      await writeLocalStore(store);
      return true;
    }

    const res = await callAppsScript('deletePost', { id });
    return Boolean(res.deleted);
  });
}

export async function getToken(provider) {
  if (!hasAppsScriptConfig()) {
    const store = await readLocalStore();
    const localToken = store.tokens[provider] || null;
    if (localToken) tokenMemoryCache.set(provider, localToken);
    return localToken;
  }

  try {
    const res = await callAppsScript('getToken', { key: provider });
    if (!res.token || !res.token.value) {
      return tokenMemoryCache.get(provider) || null;
    }

    const parsed = JSON.parse(res.token.value);
    const tokenRecord = {
      provider,
      accessToken: parsed.accessToken || parsed.access_token || '',
      refreshToken: parsed.refreshToken || parsed.refresh_token || '',
      expiresAt: Number(parsed.expiresAt || parsed.expires_at || 0),
      scope: parsed.scope || '',
      updatedAt: res.token.updatedAt || '',
    };
    if (tokenRecord.accessToken || tokenRecord.refreshToken) {
      tokenMemoryCache.set(provider, tokenRecord);
    }
    return tokenRecord;
  } catch (err) {
    // Fall back to in-memory cache on transient Apps Script errors so UI doesn't flicker disconnected
    const cached = tokenMemoryCache.get(provider);
    if (cached) {
      console.warn(`[Store] getToken(${provider}) Apps Script warn, using memory cache:`, err.message);
      return cached;
    }
    throw err;
  }
}

export async function saveToken(provider, tokenData) {
  return withLock(async () => {
    const record = {
      provider,
      accessToken: tokenData.accessToken || '',
      refreshToken: tokenData.refreshToken || '',
      expiresAt: Number(tokenData.expiresAt || 0),
      scope: tokenData.scope || '',
      updatedAt: new Date().toISOString(),
    };

    tokenMemoryCache.set(provider, record);

    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      store.tokens[provider] = record;
      await writeLocalStore(store);
      return record;
    }

    await callAppsScript('saveToken', {
      key: provider,
      value: JSON.stringify({
        accessToken: record.accessToken,
        refreshToken: record.refreshToken,
        expiresAt: record.expiresAt,
        scope: record.scope,
      }),
    });
    return record;
  });
}

export async function deleteToken(provider) {
  return withLock(async () => {
    tokenMemoryCache.delete(provider);
    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      delete store.tokens[provider];
      await writeLocalStore(store);
      return true;
    }

    await callAppsScript('deleteToken', { key: provider });
    return true;
  });
}

export async function hasPersistedWebhookEvent(eventId) {
  if (!eventId) return false;
  if (!hasAppsScriptConfig()) {
    const store = await readLocalStore();
    return store.webhookEvents.some((e) => e.eventId === eventId);
  }
  const res = await callAppsScript('hasWebhookEvent', { eventId });
  return Boolean(res.exists);
}

export async function recordPersistedWebhookEvent(eventId, eventType = '') {
  if (!eventId) return;
  return withLock(async () => {
    if (!hasAppsScriptConfig()) {
      const store = await readLocalStore();
      if (!store.webhookEvents.some((e) => e.eventId === eventId)) {
        store.webhookEvents.push({
          eventId,
          eventType,
          receivedAt: new Date().toISOString(),
        });
        if (store.webhookEvents.length > 1000) {
          store.webhookEvents = store.webhookEvents.slice(-1000);
        }
        await writeLocalStore(store);
      }
      return;
    }

    await callAppsScript('recordWebhookEvent', { eventId, eventType });
  });
}

// ============================================================================
// Subscribers & Email_Campaigns Store API
// ============================================================================

let appsScriptNeedsUpgradeWarningShown = false;

function isUnknownActionError(err) {
  return Boolean(err && typeof err.message === 'string' && /unknown action/i.test(err.message));
}

function warnAppsScriptUpgradeOnce() {
  if (appsScriptNeedsUpgradeWarningShown) return;
  appsScriptNeedsUpgradeWarningShown = true;
  console.warn(
    '[Store] Deployed Google Apps Script does not yet have Subscribers/Email_Campaigns actions. Using local fallback until Code.gs is updated.'
  );
}

function normalizeSubscriber(raw) {
  if (!raw || !raw.email) return null;
  return {
    email: String(raw.email).trim().toLowerCase(),
    name: String(raw.name || '').trim(),
    status: String(raw.status || 'active').trim().toLowerCase() === 'unsubscribed' ? 'unsubscribed' : 'active',
    added_at: String(raw.added_at || '').trim(),
  };
}

function normalizeCampaign(raw) {
  if (!raw || !raw.id) return null;
  const id = String(raw.id);
  const directImg = String(raw.imageUrl || raw.image_url || '').trim();
  const cachedImg = directImg || campaignImageFallbackCache.get(id) || '';
  return {
    id,
    subject: String(raw.subject || ''),
    body: String(raw.body || ''),
    imageUrl: cachedImg,
    scheduled_at: String(raw.scheduled_at || ''),
    status: String(raw.status || 'draft').toLowerCase(),
    total_recipients: Number(raw.total_recipients || 0),
    sent_count: Number(raw.sent_count || 0),
    last_sent_index: Number(raw.last_sent_index || 0),
    daily_sent_count: Number(raw.daily_sent_count || 0),
    daily_sent_date: String(raw.daily_sent_date || ''),
    lastError: String(raw.lastError || raw.last_error || ''),
    created_at: String(raw.created_at || ''),
    updated_at: String(raw.updated_at || ''),
  };
}

/**
 * NOTE: Calls callAppsScript('saveToken', ...) directly instead of saveToken()
 * so createCampaign's withLock() never deadlocks re-entrantly on writeQueue.
 */
async function persistCampaignImageFallback(campaignId, imageUrl) {
  if (!campaignId || !imageUrl) return;
  campaignImageFallbackCache.set(campaignId, imageUrl);
  if (!hasAppsScriptConfig()) return;
  try {
    await callAppsScript('saveToken', {
      key: `campaign_img_${campaignId}`,
      value: JSON.stringify({ url: imageUrl }),
    });
  } catch (err) {
    console.warn(`[Store] persistCampaignImageFallback(${campaignId}) warn:`, err.message);
  }
}

async function hydrateCampaignImageIfMissing(campaign) {
  if (!campaign || campaign.imageUrl) return campaign;
  if (campaignImageFallbackCache.has(campaign.id)) {
    return { ...campaign, imageUrl: campaignImageFallbackCache.get(campaign.id) || '' };
  }
  if ((campaign.status !== 'scheduled' && campaign.status !== 'sending') || !hasAppsScriptConfig()) {
    return campaign;
  }
  try {
    const res = await callAppsScript('getToken', { key: `campaign_img_${campaign.id}` });
    let resolved = '';
    if (res?.token?.value) {
      try {
        const parsed = JSON.parse(res.token.value);
        resolved = typeof parsed?.url === 'string' ? parsed.url : '';
      } catch {
        resolved = '';
      }
    }
    campaignImageFallbackCache.set(campaign.id, resolved);
    return { ...campaign, imageUrl: resolved };
  } catch (err) {
    console.warn(`[Store] hydrateCampaignImage(${campaign.id}) warn:`, err.message);
    return campaign;
  }
}

export async function listSubscribers() {
  if (!hasAppsScriptConfig()) {
    const store = await readLocalStore();
    return store.subscribers.map(normalizeSubscriber).filter(Boolean);
  }

  try {
    const res = await callAppsScript('listSubscribers');
    return (res.subscribers || []).map(normalizeSubscriber).filter(Boolean);
  } catch (err) {
    if (isUnknownActionError(err)) {
      warnAppsScriptUpgradeOnce();
      const store = await readLocalStore();
      return store.subscribers.map(normalizeSubscriber).filter(Boolean);
    }
    throw err;
  }
}

export async function upsertSubscribers(subscribers, { preserveExisting = true } = {}) {
  return withLock(async () => {
    const cleaned = [];
    const seen = new Set();
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const item of subscribers || []) {
      const email = String(item?.email || '').trim().toLowerCase();
      if (!email || !email.includes('@') || seen.has(email)) continue;
      seen.add(email);
      cleaned.push({
        email,
        name: String(item?.name || '').trim(),
        status: String(item?.status || 'active').toLowerCase() === 'unsubscribed' ? 'unsubscribed' : 'active',
        added_at: String(item?.added_at || todayIso),
      });
    }

    if (cleaned.length === 0) {
      return { added: 0, skipped: 0 };
    }

    const upsertLocal = async () => {
      const store = await readLocalStore();
      const byEmail = new Map(
        store.subscribers.map((s) => [String(s.email || '').trim().toLowerCase(), s])
      );
      let added = 0;
      let skipped = 0;
      for (const row of cleaned) {
        const existing = byEmail.get(row.email);
        if (existing) {
          if (!preserveExisting && existing.status !== 'unsubscribed') {
            existing.name = row.name || existing.name;
            existing.status = row.status;
          }
          skipped++;
        } else {
          store.subscribers.push(row);
          byEmail.set(row.email, row);
          added++;
        }
      }
      await writeLocalStore(store);
      return { added, skipped };
    };

    if (!hasAppsScriptConfig()) {
      return upsertLocal();
    }

    try {
      const res = await callAppsScript('upsertSubscribers', {
        subscribers: cleaned,
        preserveExisting,
      });
      return {
        added: Number(res.added || 0),
        skipped: Number(res.skipped || 0),
      };
    } catch (err) {
      if (isUnknownActionError(err)) {
        warnAppsScriptUpgradeOnce();
        return upsertLocal();
      }
      throw err;
    }
  });
}

export async function updateSubscriberStatus(email, status = 'unsubscribed') {
  return withLock(async () => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const nextStatus = status === 'active' ? 'active' : 'unsubscribed';
    if (!cleanEmail) return { updated: false };

    const updateLocal = async () => {
      const store = await readLocalStore();
      const target = store.subscribers.find(
        (s) => String(s.email || '').trim().toLowerCase() === cleanEmail
      );
      if (!target) return { updated: false };
      target.status = nextStatus;
      await writeLocalStore(store);
      return { updated: true, email: cleanEmail, status: nextStatus };
    };

    if (!hasAppsScriptConfig()) {
      return updateLocal();
    }

    try {
      const res = await callAppsScript('updateSubscriberStatus', {
        email: cleanEmail,
        status: nextStatus,
      });
      return { updated: Boolean(res.updated), email: cleanEmail, status: nextStatus };
    } catch (err) {
      if (isUnknownActionError(err)) {
        warnAppsScriptUpgradeOnce();
        return updateLocal();
      }
      throw err;
    }
  });
}

export async function deleteSubscriber(email) {
  return withLock(async () => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return false;

    const deleteLocal = async () => {
      const store = await readLocalStore();
      const before = store.subscribers.length;
      store.subscribers = store.subscribers.filter(
        (s) => String(s.email || '').trim().toLowerCase() !== cleanEmail
      );
      if (store.subscribers.length === before) return false;
      await writeLocalStore(store);
      return true;
    };

    if (!hasAppsScriptConfig()) {
      return deleteLocal();
    }

    try {
      const res = await callAppsScript('deleteSubscriber', { email: cleanEmail });
      return Boolean(res.deleted);
    } catch (err) {
      if (isUnknownActionError(err)) {
        warnAppsScriptUpgradeOnce();
        return deleteLocal();
      }
      throw err;
    }
  });
}

export async function listCampaigns() {
  const sortDesc = (arr) =>
    arr
      .map(normalizeCampaign)
      .filter(Boolean)
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));

  if (!hasAppsScriptConfig()) {
    const store = await readLocalStore();
    return sortDesc(store.campaigns);
  }

  try {
    const res = await callAppsScript('listCampaigns');
    const normalized = sortDesc(res.campaigns || []);
    // Hydrate sequentially so we do not trigger parallel Apps Script LockService contention
    const hydrated = [];
    for (const item of normalized) {
      hydrated.push(await hydrateCampaignImageIfMissing(item));
    }
    return hydrated;
  } catch (err) {
    if (isUnknownActionError(err)) {
      warnAppsScriptUpgradeOnce();
      const store = await readLocalStore();
      return sortDesc(store.campaigns);
    }
    throw err;
  }
}

export async function createCampaign(campInput) {
  return withLock(async () => {
    const now = new Date().toISOString();
    const camp = {
      id: campInput.id || crypto.randomUUID(),
      subject: String(campInput.subject || ''),
      body: String(campInput.body || ''),
      imageUrl: String(campInput.imageUrl || '').trim(),
      scheduled_at: String(campInput.scheduled_at || ''),
      status: String(campInput.status || 'draft'),
      total_recipients: Number(campInput.total_recipients || 0),
      sent_count: Number(campInput.sent_count || 0),
      last_sent_index: Number(campInput.last_sent_index || 0),
      daily_sent_count: Number(campInput.daily_sent_count || 0),
      daily_sent_date: String(campInput.daily_sent_date || ''),
      lastError: String(campInput.lastError || ''),
      created_at: campInput.created_at || now,
      updated_at: now,
    };

    const saveLocal = async () => {
      const store = await readLocalStore();
      store.campaigns.push(camp);
      await writeLocalStore(store);
      return normalizeCampaign(camp);
    };

    if (!hasAppsScriptConfig()) {
      return saveLocal();
    }

    try {
      const res = await callAppsScript('saveCampaign', camp);
      const saved = normalizeCampaign(res.campaign || camp);
      if (camp.imageUrl && (!res.campaign || !res.campaign.imageUrl)) {
        await persistCampaignImageFallback(saved.id, camp.imageUrl);
        return { ...saved, imageUrl: camp.imageUrl };
      }
      return saved;
    } catch (err) {
      if (isUnknownActionError(err)) {
        warnAppsScriptUpgradeOnce();
        return saveLocal();
      }
      throw err;
    }
  });
}

export async function updateCampaign(id, updates) {
  return withLock(async () => {
    const now = new Date().toISOString();

    const updateLocal = async () => {
      const store = await readLocalStore();
      const idx = store.campaigns.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      store.campaigns[idx] = {
        ...store.campaigns[idx],
        ...updates,
        updated_at: now,
      };
      await writeLocalStore(store);
      return normalizeCampaign(store.campaigns[idx]);
    };

    if (!hasAppsScriptConfig()) {
      return updateLocal();
    }

    try {
      const res = await callAppsScript('updateCampaign', { id, ...updates });
      return normalizeCampaign(res.campaign);
    } catch (err) {
      if (isUnknownActionError(err)) {
        warnAppsScriptUpgradeOnce();
        return updateLocal();
      }
      throw err;
    }
  });
}

