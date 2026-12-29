import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import {
  listSubscribers,
  upsertSubscribers,
  listCampaigns,
  updateCampaign,
} from './store.js';
import {
  isBrevoConfigured,
  sendBrevoEmail,
  buildBrandedEmailHtml,
  buildPersonalCampaignEmail,
  escapeHtml,
} from './notify.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_CSV_PATH = path.resolve(__dirname, '..', 'seed', 'alpha_kosmetik_subscribers_clean.csv');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const TEST_EMAIL_BLOCKLIST = new Set([
  'test1@stos.at',
  'test@test.com',
  'test@example.com',
]);

let seedPromise = null;
let campaignRunInFlight = false;
let pendingImmediateCampaignId = '';
const campaignFallbackAttachments = new Map();

export function setCampaignFallbackAttachment(campaignId, att) {
  if (!campaignId || !att?.content || !att?.name) return;
  if (campaignFallbackAttachments.size > 20) {
    const firstKey = campaignFallbackAttachments.keys().next().value;
    campaignFallbackAttachments.delete(firstKey);
  }
  campaignFallbackAttachments.set(campaignId, [{ name: att.name, content: att.content }]);
}

function getZurichDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function splitCsvLine(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === ',' || ch === ';') && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

export function isValidImportEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean || !EMAIL_REGEX.test(clean)) return false;
  if (TEST_EMAIL_BLOCKLIST.has(clean)) return false;
  if (/^test\d*@/i.test(clean) && /@(stos\.at|example\.(com|org|net)|test\.)/i.test(clean)) {
    return false;
  }
  return true;
}

export function parseSubscriberCsvText(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes('email') ||
    firstCols.includes('e-mail') ||
    firstCols[0] === 'email';

  const emailIdx = hasHeader
    ? Math.max(
        0,
        firstCols.findIndex((c) => c === 'email' || c === 'e-mail')
      )
    : 0;
  const nameIdx = hasHeader ? firstCols.findIndex((c) => c === 'name' || c === 'vorname') : 1;
  const statusIdx = hasHeader ? firstCols.findIndex((c) => c === 'status') : 2;
  const addedIdx = hasHeader ? firstCols.findIndex((c) => c === 'added_at' || c === 'datum') : 3;

  const startRow = hasHeader ? 1 : 0;
  const todayIso = new Date().toISOString().slice(0, 10);
  const seen = new Set();
  const rows = [];

  for (let i = startRow; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rawEmail = (cols[emailIdx] || '').trim().toLowerCase();
    if (!isValidImportEmail(rawEmail) || seen.has(rawEmail)) {
      continue;
    }
    seen.add(rawEmail);

    const rawName = nameIdx >= 0 && cols[nameIdx] ? cols[nameIdx].trim() : '';
    const rawStatus =
      statusIdx >= 0 && cols[statusIdx]
        ? cols[statusIdx].trim().toLowerCase()
        : 'active';
    const rawAdded =
      addedIdx >= 0 && cols[addedIdx] ? cols[addedIdx].trim() : todayIso;

    rows.push({
      email: rawEmail,
      name: rawName,
      status: rawStatus === 'unsubscribed' ? 'unsubscribed' : 'active',
      added_at: rawAdded || todayIso,
    });
  }

  return rows;
}

export async function seedSubscribersFromCsv() {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const csvText = await fs.readFile(SEED_CSV_PATH, 'utf8');
      const parsed = parseSubscriberCsvText(csvText);
      if (parsed.length === 0) return { added: 0, skipped: 0, total: 0 };

      const existing = await listSubscribers();
      const existingEmails = new Set(existing.map((s) => s.email.toLowerCase()));
      const missing = parsed.filter((row) => !existingEmails.has(row.email.toLowerCase()));

      if (missing.length === 0) {
        console.log(`[Subscribers] Seed verified (${existing.length} subscribers already synced).`);
        return { added: 0, skipped: parsed.length, total: parsed.length };
      }

      // Batch in chunks of 350 so Apps Script stays fast and well under limits
      let totalAdded = 0;
      let totalSkipped = 0;
      for (let i = 0; i < missing.length; i += 350) {
        const chunk = missing.slice(i, i + 350);
        const res = await upsertSubscribers(chunk, { preserveExisting: true });
        totalAdded += res.added;
        totalSkipped += res.skipped;
      }

      console.log(
        `[Subscribers] Seed sync complete: ${parsed.length} in CSV, ${totalAdded} added.`
      );
      return { added: totalAdded, skipped: totalSkipped, total: parsed.length };
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.warn('[Subscribers] Seed sync warning:', err.message);
      }
      return { added: 0, skipped: 0, total: 0 };
    }
  })();

  return seedPromise;
}

function buildUnsubscribeUrl(email) {
  const base = (config.appBaseUrl || 'https://alpha-german.onrender.com').replace(/\/+$/, '');
  return `${base}/api/email/unsubscribe?email=${encodeURIComponent(email)}`;
}

export async function sendCampaignTestEmail({ subject, body, testEmail, imageUrl = '' }) {
  const target = String(testEmail || config.email.alertEmailTo || '').trim();
  if (!target) {
    const err = new Error('Bitte geben Sie eine Test-E-Mail-Adresse ein oder setzen Sie ALERT_EMAIL_TO.');
    err.status = 400;
    throw err;
  }

  const unsubUrl = buildUnsubscribeUrl(target);
  const { htmlContent, textContent } = buildPersonalCampaignEmail({
    rawBody:
      body || 'Entdecken Sie unsere neuesten Behandlungen im Herzen von Zürich am Bellevue.',
    subscriberName: 'Test-Empfänger',
    unsubscribeUrl: unsubUrl,
    imageUrl,
  });

  await sendBrevoEmail({
    toEmail: target,
    subject: `[TEST] ${subject || 'Alpha Kosmetik Neuigkeiten'}`,
    htmlContent,
    textContent,
    ...(config.email.includeListUnsubscribe
      ? { headers: { 'List-Unsubscribe': `<${unsubUrl}>` } }
      : {}),
  });
}

export function getTodayDailyStats(campaigns) {
  const today = getZurichDateString();
  const usedToday = (campaigns || []).reduce((sum, c) => {
    return c.daily_sent_date === today ? sum + Number(c.daily_sent_count || 0) : sum;
  }, 0);
  const limit = config.email.dailyLimit;
  return {
    date: today,
    limit,
    usedToday,
    remainingToday: Math.max(0, limit - usedToday),
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getCampaignRecipients(subscribers = []) {
  if (config.email.campaignTestEmail) {
    const testEmail = config.email.campaignTestEmail;
    const count = config.email.campaignTestCount || 30;
    return Array.from({ length: count }, (_, idx) => ({
      email: testEmail,
      name: `Test #${idx + 1}`,
      status: 'active',
    }));
  }
  return (subscribers || [])
    .filter((s) => s.status === 'active')
    .sort((a, b) => a.email.localeCompare(b.email));
}

export async function processDueEmailCampaigns({ targetCampaignId = '' } = {}) {
  if (!isBrevoConfigured()) {
    console.warn('[EmailCampaign] Skipped: BREVO_API_KEY missing.');
    return { skipped: true, reason: 'BREVO_API_KEY missing' };
  }
  if (campaignRunInFlight) {
    console.log(
      `[EmailCampaign] Run already in flight; queuing target=${targetCampaignId || 'ALL'}.`
    );
    if (targetCampaignId) {
      pendingImmediateCampaignId = targetCampaignId;
    }
    return { skipped: true, reason: 'Already processing' };
  }

  campaignRunInFlight = true;
  console.log(
    `[EmailCampaign] processDueEmailCampaigns started (target=${targetCampaignId || 'ALL'}).`
  );
  try {
    await seedSubscribersFromCsv();
    const [campaigns, subscribers] = await Promise.all([
      listCampaigns(),
      listSubscribers(),
    ]);

    const activeSubscribers = getCampaignRecipients(subscribers);
    const isTestCampaignMode = Boolean(config.email.campaignTestEmail);

    const stats = getTodayDailyStats(campaigns);
    let remainingDailyBudget = stats.remainingToday;

    console.log(
      `[EmailCampaign] Loaded ${campaigns.length} campaigns | mode=${
        isTestCampaignMode ? `TEST(${config.email.campaignTestEmail})` : 'LIVE'
      } | recipients=${activeSubscribers.length} | usedToday=${stats.usedToday}/${stats.limit} | remainingBudget=${remainingDailyBudget}`
    );

    const nowMs = Date.now();
    const dueCampaigns = campaigns
      .filter((c) => {
        if (targetCampaignId && c.id !== targetCampaignId) return false;
        if (c.status !== 'scheduled' && c.status !== 'sending') return false;
        if (c.scheduled_at && new Date(c.scheduled_at).getTime() > nowMs) return false;
        return true;
      })
      .sort((a, b) => (a.created_at || '').localeCompare(b.created_at || ''));

    if (dueCampaigns.length === 0) {
      console.log('[EmailCampaign] No due campaigns found.');
    }

    for (const campaign of dueCampaigns) {
      if (activeSubscribers.length === 0) {
        console.warn(`[EmailCampaign] Campaign ${campaign.id}: 0 active subscribers.`);
        await updateCampaign(campaign.id, {
          status: 'sent',
          total_recipients: 0,
          lastError: '',
        });
        continue;
      }

      const startIndex = Math.max(0, Number(campaign.last_sent_index || 0));
      if (startIndex >= activeSubscribers.length) {
        console.log(`[EmailCampaign] Campaign ${campaign.id} already completed.`);
        await updateCampaign(campaign.id, {
          status: 'sent',
          total_recipients: activeSubscribers.length,
          lastError: '',
        });
        continue;
      }

      if (remainingDailyBudget <= 0) {
        const limitMsg = `Tageslimit erreicht (${stats.usedToday}/${stats.limit}) – wird morgen fortgesetzt.`;
        console.warn(`[EmailCampaign] Campaign ${campaign.id}: ${limitMsg}`);
        await updateCampaign(campaign.id, {
          status: 'sending',
          total_recipients: activeSubscribers.length,
          lastError: limitMsg,
        });
        break;
      }

      await updateCampaign(campaign.id, {
        status: 'sending',
        total_recipients: activeSubscribers.length,
        lastError: '',
      });

      const endIndex = Math.min(activeSubscribers.length, startIndex + remainingDailyBudget);
      let cursor = startIndex;
      let sentCount = Number(campaign.sent_count || 0);
      let campaignDailySent =
        campaign.daily_sent_date === stats.date ? Number(campaign.daily_sent_count || 0) : 0;
      let lastBrevoError = '';

      const fallbackAtt =
        !campaign.imageUrl ? campaignFallbackAttachments.get(campaign.id) || null : null;

      console.log(
        `[EmailCampaign] Starting batch for ${campaign.id} ("${campaign.subject}") indices ${startIndex}..${
          endIndex - 1
        } | imageUrl=${campaign.imageUrl || 'none'} | fallbackAtt=${Boolean(fallbackAtt)}`
      );

      for (let idx = startIndex; idx < endIndex; idx++) {
        const sub = activeSubscribers[idx];
        const unsubUrl = buildUnsubscribeUrl(
          isTestCampaignMode ? 'test-preview@alpha-kosmetik.ch' : sub.email
        );
        const subjectLine = isTestCampaignMode
          ? `[TEST ${idx + 1}/${activeSubscribers.length}] ${campaign.subject}`
          : campaign.subject;
        const { htmlContent, textContent } = buildPersonalCampaignEmail({
          rawBody: campaign.body,
          subscriberName: sub.name,
          unsubscribeUrl: unsubUrl,
          imageUrl: campaign.imageUrl || '',
        });

        try {
          await sendBrevoEmail({
            toEmail: sub.email,
            toName: sub.name,
            subject: subjectLine,
            htmlContent,
            textContent,
            attachment: fallbackAtt,
            ...(config.email.includeListUnsubscribe
              ? { headers: { 'List-Unsubscribe': `<${unsubUrl}>` } }
              : {}),
          });
          sentCount += 1;
          campaignDailySent += 1;
          remainingDailyBudget -= 1;
          console.log(
            `[EmailCampaign] Sent ${idx + 1}/${activeSubscribers.length} to ${sub.email}`
          );
        } catch (err) {
          lastBrevoError = err.message || 'Brevo-Fehler';
          console.error(
            `[EmailCampaign] Failed sending ${idx + 1}/${activeSubscribers.length} to ${sub.email}:`,
            err.status || '',
            lastBrevoError
          );
          // Stop batch immediately if Brevo daily/quota limit is hit
          if (err.status === 402 || err.status === 429) {
            remainingDailyBudget = 0;
            break;
          }
        }

        cursor = idx + 1;

        // Checkpoint progress every 25 emails so restarts never duplicate sends
        if ((idx - startIndex + 1) % 25 === 0) {
          await updateCampaign(campaign.id, {
            status: 'sending',
            total_recipients: activeSubscribers.length,
            sent_count: sentCount,
            last_sent_index: cursor,
            daily_sent_count: campaignDailySent,
            daily_sent_date: stats.date,
            ...(lastBrevoError ? { lastError: lastBrevoError } : {}),
          });
        }

        await sleep(350 + Math.floor(Math.random() * 150));
      }

      const isComplete = cursor >= activeSubscribers.length;
      if (isComplete) {
        campaignFallbackAttachments.delete(campaign.id);
      }
      const finalError =
        sentCount === startIndex && lastBrevoError ? lastBrevoError : '';
      await updateCampaign(campaign.id, {
        status: isComplete ? 'sent' : 'sending',
        total_recipients: activeSubscribers.length,
        sent_count: sentCount,
        last_sent_index: cursor,
        daily_sent_count: campaignDailySent,
        daily_sent_date: stats.date,
        lastError: finalError,
      });

      console.log(
        `[EmailCampaign] Finished campaign ${campaign.id}: sent=${sentCount}/${activeSubscribers.length}, status=${
          isComplete ? 'sent' : 'sending'
        }${finalError ? `, lastError=${finalError}` : ''}`
      );

      // Notify ALERT_EMAIL_TO when a batch/campaign completes so admin has confirmation
      if (config.email.alertEmailTo && cursor > startIndex) {
        const remainingTotal = Math.max(0, activeSubscribers.length - cursor);
        const summarySubject = isComplete
          ? `Alpha Kosmetik: Newsletter komplett versendet (${sentCount} E-Mails)`
          : `Alpha Kosmetik: Tages-Versand abgeschlossen (${sentCount} / ${activeSubscribers.length})`;
        const summaryBody = isComplete
          ? `<p style="margin:0 0 12px;">Ihre E-Mail-Kampagne <strong>«${escapeHtml(campaign.subject)}»</strong> wurde erfolgreich an alle <strong>${sentCount}</strong> aktiven Kontakte versendet.</p>`
          : `<p style="margin:0 0 12px;">Für Ihre E-Mail-Kampagne <strong>«${escapeHtml(campaign.subject)}»</strong> wurden heute weitere E-Mails versendet.</p><p style="margin:0 0 12px;"><strong>Stand:</strong> ${sentCount} von ${activeSubscribers.length} gesendet (${remainingTotal} folgen automatisch am nächsten Tag).</p>`;
        const summaryHtml = buildBrandedEmailHtml({
          heading: isComplete ? 'Newsletter erfolgreich versendet' : 'Tages-Versand abgeschlossen',
          bodyHtml: `${summaryBody}<p style="margin:16px 0 0;"><a href="${escapeHtml(config.appBaseUrl || 'https://alpha-german.onrender.com')}" style="background:#2F3337;color:#FFFFFF;padding:11px 18px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:600;">Dashboard öffnen</a></p>`,
        });
        sendBrevoEmail({
          toEmail: config.email.alertEmailTo,
          fromEmail: config.email.alertEmailFrom,
          subject: summarySubject,
          htmlContent: summaryHtml,
        }).catch((err) => {
          console.warn('[Campaign Summary] Admin confirmation email failed:', err.message);
        });
      }

      if (remainingDailyBudget <= 0) break;
    }

    return { ok: true };
  } catch (err) {
    console.error('[EmailCampaign] Fatal batch error:', err);
    if (targetCampaignId) {
      await updateCampaign(targetCampaignId, {
        lastError: err.message || 'Unbekannter Fehler beim E-Mail-Versand.',
      }).catch(() => {});
    }
    throw err;
  } finally {
    campaignRunInFlight = false;
    if (pendingImmediateCampaignId) {
      const nextId = pendingImmediateCampaignId;
      pendingImmediateCampaignId = '';
      console.log(`[EmailCampaign] Triggering queued immediate campaign ${nextId}.`);
      setImmediate(() => {
        processDueEmailCampaigns({ targetCampaignId: nextId }).catch((err) => {
          console.error('[EmailCampaign] Queued run error:', err.message);
        });
      });
    }
  }
}

export function startEmailCampaignScheduler() {
  const intervalMs = 5 * 60 * 1000; // Every 5 minutes
  const timer = setInterval(() => {
    processDueEmailCampaigns().catch((err) => {
      console.warn('[Email Scheduler] Background check error:', err.message);
    });
  }, intervalMs);

  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  return timer;
}
