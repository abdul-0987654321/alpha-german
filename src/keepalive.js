import { config } from './config.js';

const FOUR_MINUTES_MS = 4 * 60 * 1000;

export function getSelfPingTargetUrl() {
  const base = (process.env.RENDER_EXTERNAL_URL || config.appBaseUrl || '').replace(/\/+$/, '');
  if (!base) return '';
  return `${base}/health`;
}

export function startSelfPing() {
  if (process.env.ENABLE_SELF_PING === 'false') {
    return null;
  }

  const targetUrl = getSelfPingTargetUrl();
  if (!targetUrl) {
    return null;
  }

  const ping = async () => {
    try {
      const res = await fetch(targetUrl, {
        method: 'GET',
        headers: { 'User-Agent': 'AlphaKosmetik-SelfPing/1.0' },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        console.warn(`[Keep-Alive] Self-Ping HTTP ${res.status} -> ${targetUrl}`);
      }
    } catch (err) {
      console.warn(`[Keep-Alive] Self-Ping fehlgeschlagen (${targetUrl}): ${err.message}`);
    }
  };

  console.log(`  [OK] Keep-Alive — Selbst-Ping alle 4 Minuten an ${targetUrl}`);
  const timer = setInterval(ping, FOUR_MINUTES_MS);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  return timer;
}
