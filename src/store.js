import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { GoogleAuth } from 'google-auth-library';
import { config } from './config.js';

const LOCAL_STORE_PATH = path.resolve(process.cwd(), 'data', 'store.json');

const POST_HEADERS = [
  'id',
  'zernioPostId',
  'status',
  'caption',
  'mediaUrl',
  'mediaType',
  'platforms',
  'scheduledFor',
  'createdAt',
  'updatedAt',
  'errorMessage',
  'canvaDesignId',
  'rawMeta',
];

const TOKEN_HEADERS = [
  'provider',
  'accessToken',
  'refreshToken',
  'expiresAt',
  'scope',
  'updatedAt',
];

let writeQueue = Promise.resolve();
function withLock(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

// ============================================================================
// Google Sheets Client
// ============================================================================

let googleAuthClient = null;
let sheetsInitialized = false;

function hasSheetsConfig() {
  return Boolean(config.sheets.sheetId && config.sheets.serviceAccountJson);
}

function parseServiceAccountCredentials(raw) {
  let jsonText = raw.trim();
  if (!jsonText.startsWith('{')) {
    // Support base64-encoded service account JSON if provided on Render
    jsonText = Buffer.from(jsonText, 'base64').toString('utf8').trim();
  }
  const parsed = JSON.parse(jsonText);
  if (typeof parsed.private_key === 'string') {
    parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
  }
  return parsed;
}

async function getSheetsAccessToken() {
  if (!googleAuthClient) {
    const credentials = parseServiceAccountCredentials(config.sheets.serviceAccountJson);
    const auth = new GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    googleAuthClient = await auth.getClient();
  }
  const tokenRes = await googleAuthClient.getAccessToken();
  const token = typeof tokenRes === 'string' ? tokenRes : tokenRes?.token;
  if (!token) {
    throw new Error('Google Sheets Access-Token konnte nicht abgerufen werden.');
  }
  return token;
}

async function sheetsRequest(urlPath, { method = 'GET', body } = {}) {
  const token = await getSheetsAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.sheets.sheetId)}${urlPath}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Sheets Fehler (${res.status}): ${text.slice(0, 250)}`);
  }
  return res.json();
}

async function ensureSheetStructure() {
  if (sheetsInitialized) return;

  const meta = await sheetsRequest('?fields=sheets.properties(sheetId,title)');
  const existingTitles = new Set((meta.sheets || []).map((s) => s.properties?.title));

  const addRequests = [];
  if (!existingTitles.has('Posts')) {
    addRequests.push({ addSheet: { properties: { title: 'Posts' } } });
  }
  if (!existingTitles.has('Tokens')) {
    addRequests.push({ addSheet: { properties: { title: 'Tokens' } } });
  }
  if (addRequests.length > 0) {
    await sheetsRequest(':batchUpdate', { body: { requests: addRequests } });
  }

  // Ensure header rows exist
  const [postsHeaderRes, tokensHeaderRes] = await Promise.all([
    sheetsRequest(`/values/${encodeURIComponent('Posts!A1:M1')}`),
    sheetsRequest(`/values/${encodeURIComponent('Tokens!A1:F1')}`),
  ]);

  if (!postsHeaderRes.values || postsHeaderRes.values.length === 0) {
    await sheetsRequest(`/values/${encodeURIComponent('Posts!A1:M1')}?valueInputOption=RAW`, {
      method: 'PUT',
      body: { values: [POST_HEADERS] },
    });
  }
  if (!tokensHeaderRes.values || tokensHeaderRes.values.length === 0) {
    await sheetsRequest(`/values/${encodeURIComponent('Tokens!A1:F1')}?valueInputOption=RAW`, {
      method: 'PUT',
      body: { values: [TOKEN_HEADERS] },
    });
  }

  sheetsInitialized = true;
}

function rowToPost(row) {
  const get = (i) => (row[i] !== undefined ? row[i] : '');
  let platforms = [];
  try {
    platforms = get(6) ? JSON.parse(get(6)) : [];
  } catch {
    platforms = get(6) ? String(get(6)).split(',').map((s) => s.trim()).filter(Boolean) : [];
  }
  let rawMeta = {};
  try {
    rawMeta = get(12) ? JSON.parse(get(12)) : {};
  } catch {
    rawMeta = {};
  }
  return {
    id: get(0),
    zernioPostId: get(1),
    status: get(2) || 'scheduled',
    caption: get(3),
    mediaUrl: get(4),
    mediaType: get(5) || 'image',
    platforms,
    scheduledFor: get(7) || '',
    createdAt: get(8) || '',
    updatedAt: get(9) || '',
    errorMessage: get(10) || '',
    canvaDesignId: get(11) || '',
    rawMeta,
  };
}

function postToRow(post) {
  return [
    post.id || '',
    post.zernioPostId || '',
    post.status || 'scheduled',
    post.caption || '',
    post.mediaUrl || '',
    post.mediaType || 'image',
    JSON.stringify(post.platforms || []),
    post.scheduledFor || '',
    post.createdAt || '',
    post.updatedAt || '',
    post.errorMessage || '',
    post.canvaDesignId || '',
    JSON.stringify(post.rawMeta || {}),
  ];
}

function rowToToken(row) {
  const get = (i) => (row[i] !== undefined ? row[i] : '');
  return {
    provider: get(0),
    accessToken: get(1),
    refreshToken: get(2),
    expiresAt: get(3) ? Number(get(3)) : 0,
    scope: get(4),
    updatedAt: get(5),
  };
}

function tokenToRow(token) {
  return [
    token.provider || '',
    token.accessToken || '',
    token.refreshToken || '',
    token.expiresAt ? String(token.expiresAt) : '0',
    token.scope || '',
    token.updatedAt || '',
  ];
}

// ============================================================================
// Local JSON Fallback (only when Google Sheets env vars are absent)
// ============================================================================

async function readLocalStore() {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      tokens: parsed.tokens && typeof parsed.tokens === 'object' ? parsed.tokens : {},
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { posts: [], tokens: {} };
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
  if (!hasSheetsConfig()) {
    return {
      mode: 'local',
      connected: true,
      label: 'Lokaler Speicher (Entwicklung)',
      detail: 'Google Sheets nicht konfiguriert – Daten werden lokal in data/store.json gespeichert.',
    };
  }
  try {
    await ensureSheetStructure();
    return {
      mode: 'sheets',
      connected: true,
      label: 'Google Sheets verbunden',
      detail: 'Beiträge & Canva-Zugang werden dauerhaft in Google Sheets gespeichert.',
    };
  } catch (err) {
    return {
      mode: 'sheets',
      connected: false,
      label: 'Google Sheets Fehler',
      detail: err.message,
    };
  }
}

export async function listPosts() {
  if (!hasSheetsConfig()) {
    const store = await readLocalStore();
    return [...store.posts].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  await ensureSheetStructure();
  const res = await sheetsRequest(`/values/${encodeURIComponent('Posts!A2:M')}`);
  const rows = res.values || [];
  return rows
    .filter((row) => row && row[0])
    .map(rowToPost)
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
    const post = {
      id: postInput.id || crypto.randomUUID(),
      zernioPostId: postInput.zernioPostId || '',
      status: postInput.status || 'scheduled',
      caption: postInput.caption || '',
      mediaUrl: postInput.mediaUrl || '',
      mediaType: postInput.mediaType || 'image',
      platforms: postInput.platforms || [],
      scheduledFor: postInput.scheduledFor || '',
      createdAt: postInput.createdAt || now,
      updatedAt: now,
      errorMessage: postInput.errorMessage || '',
      canvaDesignId: postInput.canvaDesignId || '',
      rawMeta: postInput.rawMeta || {},
    };

    if (!hasSheetsConfig()) {
      const store = await readLocalStore();
      store.posts.push(post);
      await writeLocalStore(store);
      return post;
    }

    await ensureSheetStructure();
    await sheetsRequest(
      `/values/${encodeURIComponent('Posts!A:M')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        body: { values: [postToRow(post)] },
      }
    );
    return post;
  });
}

export async function updatePost(id, updates) {
  return withLock(async () => {
    const now = new Date().toISOString();

    if (!hasSheetsConfig()) {
      const store = await readLocalStore();
      const idx = store.posts.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      store.posts[idx] = {
        ...store.posts[idx],
        ...updates,
        updatedAt: now,
      };
      await writeLocalStore(store);
      return store.posts[idx];
    }

    await ensureSheetStructure();
    const res = await sheetsRequest(`/values/${encodeURIComponent('Posts!A2:M')}`);
    const rows = res.values || [];
    const rowOffset = rows.findIndex((r) => r && r[0] === id);
    if (rowOffset === -1) return null;

    const existing = rowToPost(rows[rowOffset]);
    const updated = {
      ...existing,
      ...updates,
      updatedAt: now,
    };
    const sheetRowNumber = rowOffset + 2;
    await sheetsRequest(
      `/values/${encodeURIComponent(`Posts!A${sheetRowNumber}:M${sheetRowNumber}`)}?valueInputOption=RAW`,
      {
        method: 'PUT',
        body: { values: [postToRow(updated)] },
      }
    );
    return updated;
  });
}

export async function deletePost(id) {
  return withLock(async () => {
    if (!hasSheetsConfig()) {
      const store = await readLocalStore();
      const before = store.posts.length;
      store.posts = store.posts.filter((p) => p.id !== id);
      if (store.posts.length === before) return false;
      await writeLocalStore(store);
      return true;
    }

    await ensureSheetStructure();
    const [meta, valuesRes] = await Promise.all([
      sheetsRequest('?fields=sheets.properties(sheetId,title)'),
      sheetsRequest(`/values/${encodeURIComponent('Posts!A2:A')}`),
    ]);
    const postsSheet = (meta.sheets || []).find((s) => s.properties?.title === 'Posts');
    if (!postsSheet) return false;

    const rows = valuesRes.values || [];
    const rowOffset = rows.findIndex((r) => r && r[0] === id);
    if (rowOffset === -1) return false;

    const startIndex = rowOffset + 1; // 0-based row index (header is 0)
    await sheetsRequest(':batchUpdate', {
      body: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: postsSheet.properties.sheetId,
                dimension: 'ROWS',
                startIndex,
                endIndex: startIndex + 1,
              },
            },
          },
        ],
      },
    });
    return true;
  });
}

export async function getToken(provider) {
  if (!hasSheetsConfig()) {
    const store = await readLocalStore();
    return store.tokens[provider] || null;
  }

  await ensureSheetStructure();
  const res = await sheetsRequest(`/values/${encodeURIComponent('Tokens!A2:F')}`);
  const rows = res.values || [];
  const row = rows.find((r) => r && r[0] === provider);
  return row ? rowToToken(row) : null;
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

    if (!hasSheetsConfig()) {
      const store = await readLocalStore();
      store.tokens[provider] = record;
      await writeLocalStore(store);
      return record;
    }

    await ensureSheetStructure();
    const res = await sheetsRequest(`/values/${encodeURIComponent('Tokens!A2:F')}`);
    const rows = res.values || [];
    const rowOffset = rows.findIndex((r) => r && r[0] === provider);

    if (rowOffset === -1) {
      await sheetsRequest(
        `/values/${encodeURIComponent('Tokens!A:F')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          body: { values: [tokenToRow(record)] },
        }
      );
    } else {
      const sheetRowNumber = rowOffset + 2;
      await sheetsRequest(
        `/values/${encodeURIComponent(`Tokens!A${sheetRowNumber}:F${sheetRowNumber}`)}?valueInputOption=RAW`,
        {
          method: 'PUT',
          body: { values: [tokenToRow(record)] },
        }
      );
    }
    return record;
  });
}

export async function deleteToken(provider) {
  return withLock(async () => {
    if (!hasSheetsConfig()) {
      const store = await readLocalStore();
      delete store.tokens[provider];
      await writeLocalStore(store);
      return true;
    }

    await ensureSheetStructure();
    const [meta, valuesRes] = await Promise.all([
      sheetsRequest('?fields=sheets.properties(sheetId,title)'),
      sheetsRequest(`/values/${encodeURIComponent('Tokens!A2:A')}`),
    ]);
    const tokensSheet = (meta.sheets || []).find((s) => s.properties?.title === 'Tokens');
    if (!tokensSheet) return false;

    const rows = valuesRes.values || [];
    const rowOffset = rows.findIndex((r) => r && r[0] === provider);
    if (rowOffset === -1) return false;

    const startIndex = rowOffset + 1;
    await sheetsRequest(':batchUpdate', {
      body: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: tokensSheet.properties.sheetId,
                dimension: 'ROWS',
                startIndex,
                endIndex: startIndex + 1,
              },
            },
          },
        ],
      },
    });
    return true;
  });
}
