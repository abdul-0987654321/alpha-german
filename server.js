import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';

import {
  config,
  logStartupDiagnostics,
  resolveCanvaRedirectUri,
  resolvePostCallbackRedirectUrl,
} from './src/config.js';
import { startSelfPing } from './src/keepalive.js';
import {
  requireAuth,
  isAuthenticated,
  handleLogin,
  handleLogout,
  parseCookies,
  signData,
  verifySignedData,
  formatCookie,
} from './src/auth.js';
import {
  getStorageStatus,
  listPosts,
  getPostById,
  findPostByZernioId,
  createPost,
  updatePost,
  deletePost,
  hasPersistedWebhookEvent,
  recordPersistedWebhookEvent,
  listSubscribers,
  upsertSubscribers,
  updateSubscriberStatus,
  deleteSubscriber,
  listCampaigns,
  createCampaign,
  updateCampaign,
} from './src/store.js';
import { generateCaption, generateEmailNewsletter } from './src/openai.js';
import {
  createPresignedUpload,
  getAccounts,
  createPostOnZernio,
  getPostFromZernio,
  extractPlatformLinks,
  extractZernioError,
  deletePostOnZernio,
  verifyWebhookSignature,
  isDuplicateWebhookEvent,
  markWebhookEventProcessed,
  sendFailureAlertEmail,
} from './src/zernio.js';
import {
  isBrevoConfigured,
  sendAdminPostNotification,
  sendTestAdminEmail,
  isEmailAlertsConfigured,
  escapeHtml,
} from './src/notify.js';
import {
  seedSubscribersFromCsv,
  parseSubscriberCsvText,
  isValidImportEmail,
  getCampaignRecipients,
  setCampaignFallbackAttachment,
  sendCampaignTestEmail,
  getTodayDailyStats,
  processDueEmailCampaigns,
  startEmailCampaignScheduler,
} from './src/emailCampaigns.js';
import {
  isCanvaConfigured,
  createPkcePair,
  buildAuthorizeUrl,
  exchangeAuthorizationCode,
  getCanvaStatus,
  listBrandTemplates,
  disconnectCanva,
  generateCanvaDesign,
  getCachedExportPreview,
} from './src/canva.js';
import {
  POSTER_TEMPLATES,
  generateBuiltInPoster,
  getCachedPosterPreview,
} from './src/poster.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const CANVA_OAUTH_COOKIE = 'alpha_canva_oauth';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max for Canva image asset upload
});

const app = express();
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// 1. Health Check (public)
// ---------------------------------------------------------------------------
app.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// 2. Zernio Webhook (MUST be mounted before express.json() for raw HMAC check)
// ---------------------------------------------------------------------------
app.post('/webhooks/zernio', express.raw({ type: 'application/json' }), async (req, res) => {
  const signature = req.headers['x-zernio-signature'];
  const eventId = req.headers['x-zernio-event-id'];
  const eventHeader = req.headers['x-zernio-event'];

  if (!verifyWebhookSignature(req.body, signature)) {
    return res.status(401).json({ error: 'Ungültige Webhook-Signatur.' });
  }

  if (eventId && isDuplicateWebhookEvent(String(eventId))) {
    return res.status(200).json({ received: true, duplicate: true });
  }

  let payload = {};
  try {
    payload = JSON.parse(req.body.toString('utf8') || '{}');
  } catch {
    return res.status(400).json({ error: 'Ungültiges JSON.' });
  }

  const eventType = String(eventHeader || payload.event || payload.type || '').toLowerCase();

  if (eventId) {
    try {
      const alreadyRecorded = await hasPersistedWebhookEvent(String(eventId));
      if (alreadyRecorded) {
        markWebhookEventProcessed(String(eventId));
        return res.status(200).json({ received: true, duplicate: true });
      }
    } catch (dedupErr) {
      console.warn('Webhook-Deduplizierung Warnung:', dedupErr.message);
    }
    markWebhookEventProcessed(String(eventId));
  }

  // Acknowledge within 5 seconds immediately, then process store update
  res.status(200).json({ received: true });

  if (eventId) {
    recordPersistedWebhookEvent(String(eventId), eventType).catch((err) => {
      console.warn('WebhookEvents Speichern fehlgeschlagen:', err.message);
    });
  }

  const postPayload = payload.post || payload.data?.post || payload.data || {};
  const zernioPostId = postPayload._id || postPayload.id || payload.postId || '';

  if (!zernioPostId) return;

  let newStatus = null;
  if (eventType === 'post.published') newStatus = 'published';
  else if (eventType === 'post.partial') newStatus = 'partial';
  else if (eventType === 'post.failed') newStatus = 'failed';

  if (!newStatus) return;

  try {
    const existing = await findPostByZernioId(String(zernioPostId));
    if (!existing) return;

    const errorMessage =
      newStatus === 'published'
        ? ''
        : extractZernioError(postPayload) ||
          (newStatus === 'partial'
            ? 'Beitrag wurde nur auf einem Teil der Plattformen veröffentlicht.'
            : 'Veröffentlichung fehlgeschlagen.');

    const incomingLinks = extractPlatformLinks(postPayload);
    const mergedLinks = {
      ...(existing.platformLinks || {}),
      ...incomingLinks,
    };

    const updated = await updatePost(existing.id, {
      status: newStatus,
      platformLinks: mergedLinks,
      ...(newStatus === 'published' ? { publishedAt: postPayload.publishedAt || new Date().toISOString() } : {}),
      errorMessage: typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage),
    });

    await sendAdminPostNotification({
      post: updated || { ...existing, status: newStatus, platformLinks: mergedLinks },
      eventKind: newStatus,
      errorMessage,
    });
  } catch (err) {
    console.error('Fehler beim Verarbeiten des Zernio-Webhooks:', err.message);
  }
});

// ---------------------------------------------------------------------------
// 3. Body Parsers & Public Auth Routes
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: false }));

app.get('/styles.css', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'styles.css'));
});

app.get('/email-logo-a.png', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'email-logo-a.png'));
});

app.get('/login', (req, res) => {
  if (isAuthenticated(req)) {
    return res.redirect('/');
  }
  return res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.post('/api/login', handleLogin);
app.post('/api/logout', handleLogout);

// Public Swiss DSG / GDPR one-click unsubscribe endpoint
app.get('/api/email/unsubscribe', async (req, res) => {
  const email = String(req.query?.email || '').trim().toLowerCase();
  if (email && email.includes('@')) {
    try {
      await updateSubscriberStatus(email, 'unsubscribed');
    } catch (err) {
      console.error('[Unsubscribe] Fehler:', err.message);
    }
  }

  const safeEmailText = email ? `<p style="margin:0 0 16px;color:#5B6066;font-size:14px;">E-Mail-Adresse: <strong>${escapeHtml(email)}</strong></p>` : '';
  res.status(200).send(`<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Abmeldung bestätigt · Alpha Kosmetik</title>
</head>
<body style="margin:0;padding:40px 16px;background:#F7F5F2;font-family:Arial,Helvetica,sans-serif;color:#2F3337;">
  <main style="max-width:520px;margin:40px auto;background:#FFFFFF;border:1px solid #E8E4DE;border-top:4px solid #B8262E;border-radius:14px;padding:34px 28px;text-align:center;">
    <img src="/email-logo-a.png" width="48" height="48" alt="Alpha Kosmetik" style="display:block;width:48px;height:48px;border:0;border-radius:50%;margin:0 auto 16px;" />
    <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:28px;color:#2F3337;">Sie wurden erfolgreich abgemeldet.</h1>
    ${safeEmailText}
    <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#5B6066;">
      Sie erhalten ab sofort keine Newsletter-Mitteilungen mehr von Alpha Kosmetik.
    </p>
    <a href="https://alpha-kosmetik.ch/" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#2F3337;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;">
      Zur Website alpha-kosmetik.ch
    </a>
  </main>
</body>
</html>`);
});

// ---------------------------------------------------------------------------
// 4. Protected UI & Static Assets
// ---------------------------------------------------------------------------
app.use(requireAuth);

app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.use(express.static(PUBLIC_DIR, { index: false }));

// ---------------------------------------------------------------------------
// 5. Protected API Routes
// ---------------------------------------------------------------------------

// Dashboard Status (for Einstellungen tab)
app.get('/api/status', async (req, res) => {
  try {
    const [zernio, canva, storage] = await Promise.all([
      getAccounts(),
      getCanvaStatus(),
      getStorageStatus(),
    ]);

    res.json({
      timezone: config.timezone,
      zernio,
      canva,
      openai: {
        configured: Boolean(config.openai.apiKey),
        model: config.openai.model,
      },
      storage,
      alerts: {
        configured: isEmailAlertsConfigured(),
        brevoConfigured: isBrevoConfigured(),
        provider: 'brevo',
        emailFrom: config.email.emailFrom,
        dailyLimit: config.email.dailyLimit,
        emailTo: config.email.alertEmailTo || '',
      },
    });
  } catch (err) {
    res.status(500).json({ error: `Status konnte nicht geladen werden: ${err.message}` });
  }
});

app.post('/api/alerts/test', async (req, res) => {
  try {
    await sendTestAdminEmail(req.body?.email || '');
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Test-E-Mail konnte nicht gesendet werden.',
    });
  }
});

// OpenAI Caption Generator
app.post('/api/caption', async (req, res) => {
  try {
    const { treatment, note, mediaType } = req.body || {};
    const result = await generateCaption({ treatment, note, mediaType });
    res.json(result);
  } catch (err) {
    res.status(err.status || 400).json({
      error: err.message || 'Text konnte nicht erstellt werden.',
    });
  }
});

// Zernio Presigned Upload URL
app.post('/api/media/presign', async (req, res) => {
  try {
    const { filename, contentType, size } = req.body || {};
    if (!filename || !contentType) {
      return res.status(400).json({ error: 'Dateiname und Dateityp sind erforderlich.' });
    }
    const result = await createPresignedUpload({ filename, contentType, size });
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Upload-Vorbereitung fehlgeschlagen.',
    });
  }
});

// Zernio Connected Accounts
app.get('/api/accounts', async (req, res) => {
  try {
    const result = await getAccounts();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Konten konnten nicht geladen werden.' });
  }
});

// Track whether any scheduled posts might need background Zernio sync
let pendingScheduledHint = true;

// List Posts (Geplant & Verlauf) with live Zernio status + platformLinks sync
async function syncPendingPostsWithZernio(posts) {
  if (!config.zernio.apiKey) return posts;

  const toSync = posts
    .filter((p) => {
      if (!p.zernioPostId) return false;
      if (p.status === 'scheduled') return true;
      if (p.status === 'published' || p.status === 'partial') {
        const expected = Array.isArray(p.platforms) ? p.platforms : [];
        const links = p.platformLinks || {};
        return expected.some((plat) => !links[plat]);
      }
      return false;
    })
    .slice(0, 12);

  pendingScheduledHint = posts.some((p) => p.status === 'scheduled');
  if (toSync.length === 0) return posts;

  const updatesById = new Map();
  await Promise.all(
    toSync.map(async (post) => {
      try {
        const live = await getPostFromZernio(post.zernioPostId);
        if (!live) return;

        const mergedLinks = {
          ...(post.platformLinks || {}),
          ...(live.platformLinks || {}),
        };
        const linksChanged =
          JSON.stringify(mergedLinks) !== JSON.stringify(post.platformLinks || {});
        const statusChanged = live.status !== post.status;
        const errorChanged = (live.errorMessage || '') !== (post.errorMessage || '');

        if (!statusChanged && !linksChanged && !errorChanged) return;

        const updated = await updatePost(post.id, {
          status: live.status,
          platformLinks: mergedLinks,
          errorMessage: live.status === 'published' ? '' : live.errorMessage || post.errorMessage,
          ...(live.status === 'published' && !post.publishedAt
            ? { publishedAt: live.publishedAt || new Date().toISOString() }
            : {}),
        });

        if (updated) {
          updatesById.set(post.id, updated);
          if (statusChanged && ['published', 'partial', 'failed'].includes(live.status)) {
            sendAdminPostNotification({
              post: updated,
              eventKind: live.status,
              errorMessage: updated.errorMessage,
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.warn(`[Zernio Sync] Post ${post.id} sync skipped:`, err.message);
      }
    })
  );

  const resultPosts = posts.map((p) => updatesById.get(p.id) || p);
  pendingScheduledHint = resultPosts.some((p) => p.status === 'scheduled');
  return resultPosts;
}

function startScheduledPostWatcher() {
  const intervalMs = 60 * 1000;
  const timer = setInterval(async () => {
    if (!config.zernio.apiKey || !pendingScheduledHint) return;
    try {
      const posts = await listPosts();
      const nowMs = Date.now();
      const hasDueOrMissingLinks = posts.some((p) => {
        if (!p.zernioPostId) return false;
        if (p.status === 'scheduled') {
          return !p.scheduledFor || new Date(p.scheduledFor).getTime() <= nowMs + 15000;
        }
        return false;
      });
      pendingScheduledHint = posts.some((p) => p.status === 'scheduled');
      if (hasDueOrMissingLinks) {
        await syncPendingPostsWithZernio(posts);
      }
    } catch (err) {
      console.warn('[Scheduled Watcher] Check skipped:', err.message);
    }
  }, intervalMs);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}

app.get('/api/posts', async (req, res) => {
  try {
    const posts = await listPosts();
    const synced = await syncPendingPostsWithZernio(posts);
    res.json({ posts: synced });
  } catch (err) {
    res.status(500).json({
      error: `Beiträge konnten nicht geladen werden: ${err.message}`,
    });
  }
});

// Create / Publish / Schedule Post
app.post('/api/posts', async (req, res) => {
  const {
    caption = '',
    mediaUrl = '',
    mediaType = 'image',
    platforms = [],
    mode = 'now',
    scheduledFor = '',
    canvaDesignId = '',
  } = req.body || {};

  const trimmedCaption = String(caption).trim();
  if (!trimmedCaption) {
    return res.status(400).json({ error: 'Bitte geben Sie einen Beitragstext ein.' });
  }
  if (!mediaUrl) {
    return res.status(400).json({ error: 'Bitte laden Sie zuerst ein Foto oder Video hoch.' });
  }
  if (!Array.isArray(platforms) || platforms.length === 0) {
    return res.status(400).json({ error: 'Bitte wählen Sie Instagram und/oder Facebook aus.' });
  }

  const publishNow = mode !== 'schedule';
  if (!publishNow && !scheduledFor) {
    return res.status(400).json({ error: 'Bitte wählen Sie Datum und Uhrzeit für die Planung aus.' });
  }

  try {
    const zernioRes = await createPostOnZernio({
      caption: trimmedCaption,
      mediaUrl,
      mediaType,
      platforms,
      scheduledFor: publishNow ? '' : scheduledFor,
      publishNow,
    });

    const mappedStatus =
      zernioRes.status === 'published'
        ? 'published'
        : zernioRes.status === 'partial'
          ? 'partial'
          : zernioRes.status === 'failed'
            ? 'failed'
            : publishNow
              ? 'published'
              : 'scheduled';

    const saved = await createPost({
      zernioPostId: zernioRes.zernioPostId,
      status: mappedStatus,
      caption: trimmedCaption,
      mediaUrl,
      mediaType,
      platforms,
      platformLinks: zernioRes.platformLinks || {},
      scheduledFor: publishNow ? '' : scheduledFor,
      canvaDesignId,
    });

    if (mappedStatus === 'scheduled') {
      pendingScheduledHint = true;
    } else {
      // Send admin email only once the post actually publishes (or partially/fails)
      sendAdminPostNotification({
        post: saved,
        eventKind: mappedStatus,
      }).catch(() => {});
    }

    return res.status(201).json({ post: saved });
  } catch (err) {
    // Save failed attempt to history (except 409 duplicate-prevention warning so user can tweak text)
    if (err.status !== 409) {
      try {
        const failedPost = await createPost({
          status: 'failed',
          caption: trimmedCaption,
          mediaUrl,
          mediaType,
          platforms,
          scheduledFor: publishNow ? '' : scheduledFor,
          errorMessage: err.message,
          canvaDesignId,
        });
        sendAdminPostNotification({
          post: failedPost,
          eventKind: 'failed',
          errorMessage: err.message,
        }).catch(() => {});
      } catch (storeErr) {
        console.error('Fehler beim Speichern des fehlgeschlagenen Beitrags:', storeErr.message);
      }
    }

    return res.status(err.status || 500).json({
      error: err.message || 'Beitrag konnte nicht gesendet werden.',
    });
  }
});

// Retry Failed Post
app.post('/api/posts/:id/retry', async (req, res) => {
  try {
    const existing = await getPostById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Beitrag nicht gefunden.' });
    }

    const publishNow = !existing.scheduledFor || new Date(existing.scheduledFor) <= new Date();
    const zernioRes = await createPostOnZernio({
      caption: existing.caption,
      mediaUrl: existing.mediaUrl,
      mediaType: existing.mediaType,
      platforms: existing.platforms,
      scheduledFor: publishNow ? '' : existing.scheduledFor,
      publishNow,
    });

    const mappedStatus =
      zernioRes.status === 'published'
        ? 'published'
        : publishNow
          ? 'published'
          : 'scheduled';

    const updated = await updatePost(existing.id, {
      zernioPostId: zernioRes.zernioPostId,
      status: mappedStatus,
      platformLinks: {
        ...(existing.platformLinks || {}),
        ...(zernioRes.platformLinks || {}),
      },
      errorMessage: '',
      scheduledFor: publishNow ? '' : existing.scheduledFor,
    });

    if (mappedStatus === 'scheduled') {
      pendingScheduledHint = true;
    } else {
      sendAdminPostNotification({
        post: updated,
        eventKind: mappedStatus,
      }).catch(() => {});
    }

    return res.json({ post: updated });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.message || 'Erneuter Versuch fehlgeschlagen.',
    });
  }
});

// Delete Post
app.delete('/api/posts/:id', async (req, res) => {
  try {
    const existing = await getPostById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Beitrag nicht gefunden.' });
    }

    if (existing.zernioPostId && existing.status === 'scheduled') {
      await deletePostOnZernio(existing.zernioPostId);
    }

    await deletePost(existing.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Beitrag konnte nicht gelöscht werden.',
    });
  }
});

// ---------------------------------------------------------------------------
// 6. Canva Connect OAuth 2.0 + PKCE & Template Autofill Routes
// ---------------------------------------------------------------------------
app.get('/api/canva/auth', (req, res) => {
  if (!isCanvaConfigured()) {
    const msg = encodeURIComponent(
      'Canva Client-Secret fehlt auf dem Server (CANVA_CLIENT_SECRET).'
    );
    const errRedirect = resolvePostCallbackRedirectUrl(
      req,
      `/?tab=einstellungen&canva_error=${msg}`
    );
    return res.redirect(errRedirect);
  }

  const redirectUri = resolveCanvaRedirectUri(req);
  const { codeVerifier, codeChallenge, state } = createPkcePair();
  const signed = signData({
    state,
    codeVerifier,
    redirectUri,
    exp: Date.now() + 10 * 60 * 1000,
  });

  res.setHeader(
    'Set-Cookie',
    formatCookie(CANVA_OAUTH_COOKIE, signed, {
      maxAgeSeconds: 600,
      req,
    })
  );

  const authUrl = buildAuthorizeUrl({ codeChallenge, state, redirectUri });
  console.log(`[Canva OAuth] Authorize URL: ${authUrl}`);
  return res.redirect(authUrl);
});

app.get('/api/canva/callback', async (req, res) => {
  const clearCookie = formatCookie(CANVA_OAUTH_COOKIE, '', { maxAgeSeconds: 0, req });
  res.setHeader('Set-Cookie', clearCookie);

  const { code, state, error, error_description: errorDesc } = req.query;
  console.log(
    `[Canva Callback] code_present=${Boolean(code)} state_present=${Boolean(state)} error=${error || 'none'}`
  );

  if (error) {
    const msg = encodeURIComponent(
      error === 'access_denied'
        ? 'Canva-Verbindung wurde abgebrochen.'
        : `Canva-Fehler: ${errorDesc || error}`
    );
    const errRedirect = resolvePostCallbackRedirectUrl(
      req,
      `/?tab=einstellungen&canva_error=${msg}`
    );
    console.log(`[Canva Callback] Post-callback redirect -> ${errRedirect}`);
    return res.redirect(errRedirect);
  }

  const cookies = parseCookies(req);
  const stored = verifySignedData(cookies[CANVA_OAUTH_COOKIE]);

  if (!stored || !state || stored.state !== state || !code) {
    const msg = encodeURIComponent(
      'Canva-Anmeldung abgelaufen oder ungültig. Bitte versuchen Sie es erneut.'
    );
    const invalidRedirect = resolvePostCallbackRedirectUrl(
      req,
      `/?tab=einstellungen&canva_error=${msg}`
    );
    console.log(`[Canva Callback] Post-callback redirect (invalid/expired state) -> ${invalidRedirect}`);
    return res.redirect(invalidRedirect);
  }

  const redirectUri = stored.redirectUri || resolveCanvaRedirectUri(req);
  console.log(`[Canva Callback] Token exchange redirect_uri=${redirectUri}`);

  try {
    const savedToken = await exchangeAuthorizationCode({
      code: String(code),
      codeVerifier: stored.codeVerifier,
      redirectUri,
    });
    console.log(
      `[Canva Callback] Token saved (storage=${config.sheets.scriptUrl ? 'sheets' : 'local'}, hasRefresh=${Boolean(savedToken?.refreshToken)})`
    );
    const successRedirect = resolvePostCallbackRedirectUrl(
      req,
      '/?tab=einstellungen&canva_connected=1'
    );
    console.log(`[Canva Callback] Post-callback redirect -> ${successRedirect}`);
    return res.redirect(successRedirect);
  } catch (err) {
    const msg = encodeURIComponent(err.message || 'Canva-Verbindung fehlgeschlagen.');
    const failRedirect = resolvePostCallbackRedirectUrl(
      req,
      `/?tab=einstellungen&canva_error=${msg}`
    );
    console.log(`[Canva Callback] Post-callback redirect (exchange error) -> ${failRedirect}`);
    return res.redirect(failRedirect);
  }
});

app.post('/api/canva/disconnect', async (req, res) => {
  try {
    await disconnectCanva();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/canva/templates', async (req, res) => {
  try {
    const result = await listBrandTemplates();
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Canva-Vorlagen konnten nicht geladen werden.',
      code: err.code || undefined,
    });
  }
});

app.post('/api/canva/generate', upload.single('file'), async (req, res) => {
  try {
    const title = req.body?.title || '';
    const subtitle = req.body?.subtitle || '';
    const imageUrl = req.body?.imageUrl || '';
    const brandTemplateId = req.body?.brandTemplateId || '';

    const result = await generateCanvaDesign({
      imageBuffer: req.file?.buffer || null,
      filename: req.file?.originalname || 'alpha-kosmetik.jpg',
      imageUrl,
      title,
      subtitle,
      brandTemplateId,
    });

    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Canva-Vorlage konnte nicht erstellt werden.',
      code: err.code || undefined,
    });
  }
});

app.get('/api/canva/preview/:designId', (req, res) => {
  const item = getCachedExportPreview(req.params.designId);
  if (!item) {
    return res.status(404).json({ error: 'Canva-Vorschau abgelaufen. Bitte neu erstellen.' });
  }
  res.setHeader('Content-Type', item.contentType || 'image/png');
  res.setHeader('Cache-Control', 'private, max-age=1800');
  return res.send(item.buffer);
});

// ---------------------------------------------------------------------------
// 7. Built-in Alpha Studio Poster Generator (Sharp + SVG, 1080x1080 PNG)
// ---------------------------------------------------------------------------
app.get('/api/poster/templates', (req, res) => {
  res.json({ templates: POSTER_TEMPLATES });
});

app.post('/api/poster/generate', upload.single('file'), async (req, res) => {
  try {
    const templateId = req.body?.templateId || '8';
    const title = req.body?.title || '';
    const subtitle = req.body?.subtitle || '';
    const imageUrl = req.body?.imageUrl || '';

    const result = await generateBuiltInPoster({
      templateId,
      title,
      subtitle,
      imageBuffer: req.file?.buffer || null,
      imageUrl,
    });

    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Poster konnte nicht erstellt werden.',
    });
  }
});

app.get('/api/poster/preview/:posterId', (req, res) => {
  const item = getCachedPosterPreview(req.params.posterId);
  if (!item) {
    return res.status(404).json({ error: 'Poster-Vorschau abgelaufen. Bitte neu erstellen.' });
  }
  res.setHeader('Content-Type', item.contentType || 'image/png');
  res.setHeader('Cache-Control', 'private, max-age=1800');
  return res.send(item.buffer);
});

// ---------------------------------------------------------------------------
// 8. Email Campaign & Subscribers Routes (Brevo 300/day Auto-Batch)
// ---------------------------------------------------------------------------
app.get('/api/email/subscribers', async (req, res) => {
  try {
    await seedSubscribersFromCsv();
    const subscribers = await listSubscribers();
    const activeCount = getCampaignRecipients(subscribers).length;
    const unsubscribedCount = subscribers.filter((s) => s.status === 'unsubscribed').length;
    res.json({
      subscribers,
      activeCount,
      unsubscribedCount,
      totalCount: subscribers.length,
    });
  } catch (err) {
    res.status(500).json({
      error: `Abonnenten konnten nicht geladen werden: ${err.message}`,
    });
  }
});

app.post('/api/email/subscribers', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim();
    if (!isValidImportEmail(email)) {
      return res.status(400).json({ error: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' });
    }
    const result = await upsertSubscribers(
      [{ email, name, status: 'active', added_at: new Date().toISOString().slice(0, 10) }],
      { preserveExisting: false }
    );
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/email/subscribers/import', upload.single('file'), async (req, res) => {
  try {
    let rawText = '';
    if (req.file?.buffer) {
      rawText = req.file.buffer.toString('utf8');
    } else if (typeof req.body?.csvText === 'string') {
      rawText = req.body.csvText;
    }

    if (!rawText.trim()) {
      return res.status(400).json({ error: 'Bitte wählen Sie eine CSV-Datei aus oder fügen Sie E-Mail-Adressen ein.' });
    }

    const parsed = parseSubscriberCsvText(rawText);
    if (parsed.length === 0) {
      return res.status(400).json({ error: 'Keine gültigen E-Mail-Adressen gefunden.' });
    }

    let totalAdded = 0;
    let totalSkipped = 0;
    for (let i = 0; i < parsed.length; i += 350) {
      const chunk = parsed.slice(i, i + 350);
      const r = await upsertSubscribers(chunk, { preserveExisting: true });
      totalAdded += r.added;
      totalSkipped += r.skipped;
    }

    res.json({
      parsedCount: parsed.length,
      added: totalAdded,
      skipped: totalSkipped,
    });
  } catch (err) {
    res.status(500).json({ error: `Import fehlgeschlagen: ${err.message}` });
  }
});

app.delete('/api/email/subscribers', async (req, res) => {
  try {
    const email = String(req.body?.email || req.query?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'E-Mail-Adresse fehlt.' });
    }
    const deleted = await deleteSubscriber(email);
    res.json({ ok: true, deleted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/email/campaigns', async (req, res) => {
  try {
    await seedSubscribersFromCsv();
    const [campaigns, subscribers] = await Promise.all([
      listCampaigns(),
      listSubscribers(),
    ]);
    const activeCount = subscribers.filter((s) => s.status === 'active').length;
    res.json({
      campaigns,
      dailyStats: getTodayDailyStats(campaigns),
      activeSubscribersCount: activeCount,
      brevoConfigured: isBrevoConfigured(),
      defaultAlertEmail: config.email.alertEmailTo || '',
      testMode: config.email.campaignTestEmail
        ? {
            enabled: true,
            email: config.email.campaignTestEmail,
            count: config.email.campaignTestCount,
          }
        : { enabled: false },
    });
  } catch (err) {
    res.status(500).json({
      error: `Kampagnen konnten nicht geladen werden: ${err.message}`,
    });
  }
});

app.post('/api/email/campaigns/ai', async (req, res) => {
  try {
    const { topic, note } = req.body || {};
    const result = await generateEmailNewsletter({ topic, note });
    res.json(result);
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

app.post('/api/email/test', async (req, res) => {
  try {
    const { subject, body, testEmail, imageUrl } = req.body || {};
    await sendCampaignTestEmail({ subject, body, testEmail, imageUrl });
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || 'Test-E-Mail konnte nicht gesendet werden.',
    });
  }
});

app.post('/api/email/campaigns', async (req, res) => {
  try {
    if (!isBrevoConfigured()) {
      return res.status(400).json({
        error: 'Brevo ist noch nicht konfiguriert (BREVO_API_KEY fehlt).',
      });
    }

    const subject = String(req.body?.subject || '').trim();
    const body = String(req.body?.body || '').trim();
    const imageUrl = String(req.body?.imageUrl || req.body?.image_url || '').trim();
    const fallbackAtt = req.body?.fallbackAttachment || null;
    const mode = req.body?.mode === 'schedule' ? 'schedule' : 'now';
    const scheduledAt = mode === 'schedule' ? String(req.body?.scheduled_at || '').trim() : '';

    if (!subject) {
      return res.status(400).json({ error: 'Bitte geben Sie einen Betreff ein.' });
    }
    if (!body) {
      return res.status(400).json({ error: 'Bitte geben Sie eine Nachricht ein.' });
    }
    if (imageUrl) {
      let validHttps = false;
      try {
        validHttps = new URL(imageUrl).protocol === 'https:';
      } catch {
        validHttps = false;
      }
      if (!validHttps) {
        return res.status(400).json({ error: 'Bitte eine gültige HTTPS-Bildadresse verwenden.' });
      }
    }
    if (mode === 'schedule' && !scheduledAt) {
      return res.status(400).json({ error: 'Bitte wählen Sie Datum und Uhrzeit für den Versand.' });
    }

    await seedSubscribersFromCsv();
    const subscribers = await listSubscribers();
    const activeCount = getCampaignRecipients(subscribers).length;

    const campaign = await createCampaign({
      subject,
      body,
      imageUrl,
      scheduled_at: scheduledAt,
      status: mode === 'schedule' ? 'scheduled' : 'sending',
      total_recipients: activeCount,
      sent_count: 0,
      last_sent_index: 0,
      daily_sent_count: 0,
      daily_sent_date: '',
    });

    console.log(
      `[EmailCampaign] Created campaign ${campaign.id} (mode=${mode}, total=${activeCount}, imageUrl=${Boolean(
        imageUrl
      )}, fallbackAtt=${Boolean(!imageUrl && fallbackAtt?.content)})`
    );

    if (
      !imageUrl &&
      fallbackAtt &&
      typeof fallbackAtt.content === 'string' &&
      typeof fallbackAtt.name === 'string'
    ) {
      setCampaignFallbackAttachment(campaign.id, {
        name: fallbackAtt.name.slice(0, 120),
        content: fallbackAtt.content,
      });
    }

    if (mode === 'now') {
      // Trigger immediately on next tick so 300-email batch never blocks the HTTP response
      setImmediate(() => {
        processDueEmailCampaigns({ targetCampaignId: campaign.id }).catch((err) => {
          console.error('[EmailCampaign] Background send error:', err.message);
        });
      });
    }

    res.status(201).json({ campaign });
  } catch (err) {
    console.error('[EmailCampaign] Create error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/email/campaigns/:id/send', async (req, res) => {
  try {
    if (!isBrevoConfigured()) {
      return res.status(400).json({
        error: 'Brevo ist noch nicht konfiguriert (BREVO_API_KEY fehlt).',
      });
    }
    await updateCampaign(req.params.id, { status: 'sending', scheduled_at: '', lastError: '' });
    console.log(`[EmailCampaign] Manual trigger requested for ${req.params.id}`);
    setImmediate(() => {
      processDueEmailCampaigns({ targetCampaignId: req.params.id }).catch((err) => {
        console.error('[EmailCampaign] Manual trigger error:', err.message);
      });
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Error handler for Multer / unexpected errors
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: 'Die Bilddatei ist zu gross (maximal 20 MB für Canva-Vorlagen).',
    });
  }
  console.error('Unerwarteter Serverfehler:', err);
  return res.status(500).json({
    error: 'Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.',
  });
});

app.listen(config.port, () => {
  logStartupDiagnostics();
  startSelfPing();
  startScheduledPostWatcher();
  startEmailCampaignScheduler();
  seedSubscribersFromCsv().catch((err) => {
    console.warn('[Subscribers] Startup seed warning:', err.message);
  });
});
