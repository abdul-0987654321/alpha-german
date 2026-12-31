import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '..', 'fonts');

// Ensure Linux Fontconfig (Render) discovers our bundled fonts before sharp initializes
function ensureFontconfigSetup() {
  try {
    if (!fs.existsSync(FONTS_DIR)) return;
    const confPath = path.join(FONTS_DIR, 'fonts.conf');
    const confXml = `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${FONTS_DIR.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</dir>
  <cachedir>/tmp/fontconfig-alpha</cachedir>
</fontconfig>
`;
    fs.writeFileSync(confPath, confXml, 'utf8');
    if (!process.env.FONTCONFIG_FILE) {
      process.env.FONTCONFIG_FILE = confPath;
    }
    if (!process.env.FONTCONFIG_PATH) {
      process.env.FONTCONFIG_PATH = FONTS_DIR;
    }
  } catch (err) {
    console.warn('[Poster] Fontconfig setup warning:', err.message);
  }
}

ensureFontconfigSetup();
const { default: sharp } = await import('sharp');

const COLORS = {
  graphite: '#2F3337',
  offWhite: '#F7F5F2',
  white: '#FFFFFF',
  red: '#B8262E',
  mutedText: '#5B6066',
};

export const POSTER_TEMPLATES = [
  {
    id: '8',
    name: 'Vorlage 8 – Zitat & Review',
    requiresImage: false,
    description: 'Elfenbein-Karte mit rotem Zitatzeichen & zentrierter Typografie',
  },
  {
    id: '1',
    name: 'Vorlage 1 – Minimaler Rahmen',
    requiresImage: true,
    description: 'Weisser Rahmen mit grossem Foto & Graphit-Fusszeile',
  },
  {
    id: '9',
    name: 'Vorlage 9 – Magazin-Stil',
    requiresImage: true,
    description: 'Vollbild-Foto mit rotem Rahmen, Schlagzeile oben & Badge unten',
  },
  {
    id: '3',
    name: 'Vorlage 3 – Dunkler Luxus (Graphit)',
    requiresImage: true,
    description: 'Tiefes Graphit mit weisser Typografie links & Foto rechts unten',
  },
];

// Bounded in-memory cache so generated posters preview cleanly without CORS/expiry issues
const posterPreviewCache = new Map();
const MAX_POSTER_CACHE = 25;

function cachePosterPreview(posterId, buffer) {
  if (posterPreviewCache.size >= MAX_POSTER_CACHE) {
    const oldest = posterPreviewCache.keys().next().value;
    posterPreviewCache.delete(oldest);
  }
  posterPreviewCache.set(posterId, {
    buffer,
    contentType: 'image/png',
    createdAt: Date.now(),
  });
}

export function getCachedPosterPreview(posterId) {
  const item = posterPreviewCache.get(posterId);
  if (!item) return null;
  if (Date.now() - item.createdAt > 1000 * 60 * 60) {
    posterPreviewCache.delete(posterId);
    return null;
  }
  return item;
}

const SERIF_STACK =
  "'Cormorant Garamond', 'DejaVu Serif', 'Liberation Serif', Georgia, serif";
const SANS_STACK =
  "'Inter', 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Conservative character-width estimator calibrated for both Cormorant Garamond/Inter
 * AND Linux/Windows fallback fonts (DejaVu/Georgia/Arial) so text NEVER clips or overflows.
 */
function estimateTextWidth(text, fontSize, { isSerif = true, fontWeight = 600, letterSpacing = 0 } = {}) {
  const boldBoost = fontWeight >= 700 ? 1.08 : 1.0;
  const familyScale = isSerif ? 1.05 : 1.0;
  let units = 0;

  for (const ch of text) {
    if (ch === ' ') {
      units += 0.30;
    } else if ("iIljft1.,:;!'|°".includes(ch)) {
      units += 0.38;
    } else if ('MWÄÖÜ@#%&'.includes(ch)) {
      units += 1.04;
    } else if ('mw'.includes(ch)) {
      units += 0.88;
    } else if (ch >= 'A' && ch <= 'Z') {
      units += 0.82;
    } else if ('äöüß'.includes(ch)) {
      units += 0.62;
    } else if (ch >= '0' && ch <= '9') {
      units += 0.64;
    } else {
      units += 0.58;
    }
  }

  const spacingTotal = Math.max(0, text.length - 1) * letterSpacing;
  return units * fontSize * boldBoost * familyScale + spacingTotal;
}

/**
 * Word-wrap and dynamically scale font size so long German words (e.g. CRYOLIPOLYSE, BEHANDLUNG)
 * NEVER break mid-word and NEVER exceed maxWidth or maxLines.
 */
function layoutTextBlock(
  rawText,
  {
    maxWidth,
    maxLines = 3,
    startFontSize = 64,
    minFontSize = 22,
    lineHeight = 1.18,
    isSerif = true,
    fontWeight = 600,
    letterSpacing = 0,
  }
) {
  const clean = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) {
    return { lines: [], fontSize: startFontSize, lineHeightPx: Math.round(startFontSize * lineHeight) };
  }

  const words = clean.split(' ');
  const safeMaxWidth = maxWidth * 0.94;

  for (let size = startFontSize; size >= minFontSize; size -= 2) {
    // Ensure NO single word overflows the container
    const longestWordWidth = Math.max(
      ...words.map((w) =>
        estimateTextWidth(w, size, { isSerif, fontWeight, letterSpacing })
      )
    );
    if (longestWordWidth > safeMaxWidth) {
      continue;
    }

    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (
        estimateTextWidth(candidate, size, { isSerif, fontWeight, letterSpacing }) <=
        safeMaxWidth
      ) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);

    if (lines.length <= maxLines) {
      return {
        lines,
        fontSize: size,
        lineHeightPx: Math.round(size * lineHeight),
      };
    }
  }

  // Fallback at minFontSize: never split inside a word
  const size = minFontSize;
  const lines = [];
  let currentLine = '';
  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (
      estimateTextWidth(candidate, size, { isSerif, fontWeight, letterSpacing }) <=
      safeMaxWidth
    ) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);

  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    const last = trimmed[maxLines - 1];
    trimmed[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1)}…` : last;
    return { lines: trimmed, fontSize: size, lineHeightPx: Math.round(size * lineHeight) };
  }

  return { lines, fontSize: size, lineHeightPx: Math.round(size * lineHeight) };
}

function renderSvgTextLines(
  lines,
  {
    x,
    startY,
    lineHeightPx,
    fontSize,
    fontFamily,
    fontWeight = 600,
    fill = '#2F3337',
    anchor = 'middle',
    letterSpacing = '0',
  }
) {
  return lines
    .map((line, i) => {
      const y = Math.round(startY + i * lineHeightPx);
      return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${fontWeight}" letter-spacing="${letterSpacing}" fill="${fill}">${escapeXml(line)}</text>`;
    })
    .join('\n  ');
}

async function preparePhotoBuffer(imageBuffer, width, height) {
  if (!imageBuffer || imageBuffer.length === 0) return null;
  return sharp(imageBuffer)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'attention' })
    .png()
    .toBuffer();
}

function buildFallbackStudioTile(width, height) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="${width}" height="${height}" fill="${COLORS.offWhite}"/>
    <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${COLORS.red}" stroke-width="1.5" stroke-opacity="0.45"/>
    <text x="${width / 2}" y="${height / 2}" text-anchor="middle" font-family="${SERIF_STACK}" font-size="38" font-weight="600" fill="${COLORS.graphite}" fill-opacity="0.4">ALPHA KOSMETIK</text>
  </svg>`);
}

/**
 * Vorlage 8 – Zitat & Review
 */
function buildTemplate8Svg({ title, subtitle }) {
  const quoteText = title || 'Strahlende Haut beginnt mit ruhiger, professioneller Pflege.';
  const subText = subtitle || 'Kundenerlebnis · Alpha Kosmetik Zürich';

  const headline = layoutTextBlock(quoteText, {
    maxWidth: 880,
    maxLines: 5,
    startFontSize: 78,
    minFontSize: 38,
    lineHeight: 1.2,
    isSerif: true,
    fontWeight: 600,
  });

  // Dynamically choose starting review/subtitle size based on length & remaining vertical canvas
  const subLen = String(subText).trim().length;
  const subStartFontSize = subLen <= 55 ? 38 : subLen <= 160 ? 34 : 30;

  let sub = layoutTextBlock(subText, {
    maxWidth: 860,
    maxLines: 8,
    startFontSize: subStartFontSize,
    minFontSize: 24,
    lineHeight: 1.34,
    isSerif: false,
    fontWeight: 500,
  });

  const calcHeights = (hBlock, sBlock) => {
    const hHeight =
      hBlock.lines.length > 0
        ? (hBlock.lines.length - 1) * hBlock.lineHeightPx + hBlock.fontSize * 0.9
        : 0;
    const sHeight =
      sBlock.lines.length > 0
        ? (sBlock.lines.length - 1) * sBlock.lineHeightPx + sBlock.fontSize * 0.9
        : 0;
    const gap = hBlock.lines.length > 0 && sBlock.lines.length > 0 ? 34 : 0;
    return { hHeight, sHeight, gap, total: hHeight + gap + sHeight };
  };

  let metrics = calcHeights(headline, sub);
  // If both headline and review are very long, step subtitle font down slightly so it never touches the red footer line
  while (metrics.total > 625 && sub.fontSize > 24) {
    sub = layoutTextBlock(subText, {
      maxWidth: 860,
      maxLines: 8,
      startFontSize: sub.fontSize - 2,
      minFontSize: 24,
      lineHeight: 1.32,
      isSerif: false,
      fontWeight: 500,
    });
    metrics = calcHeights(headline, sub);
  }

  const blockTop = Math.max(225, Math.min(460, Math.round(545 - metrics.total / 2)));
  const headlineStartY = Math.round(blockTop + headline.fontSize * 0.8);
  const subStartY = Math.round(blockTop + metrics.hHeight + metrics.gap + sub.fontSize * 0.8);
  const quoteMarkY = Math.max(175, blockTop - 34);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
  <rect width="1080" height="1080" fill="${COLORS.offWhite}"/>
  <rect x="44" y="44" width="992" height="992" fill="none" stroke="${COLORS.graphite}" stroke-opacity="0.12" stroke-width="1.5"/>
  <text x="540" y="${quoteMarkY}" text-anchor="middle" font-family="${SERIF_STACK}" font-size="156" font-weight="700" fill="${COLORS.red}" fill-opacity="0.88">“</text>
  ${renderSvgTextLines(headline.lines, {
    x: 540,
    startY: headlineStartY,
    lineHeightPx: headline.lineHeightPx,
    fontSize: headline.fontSize,
    fontFamily: SERIF_STACK,
    fontWeight: 600,
    fill: COLORS.graphite,
    anchor: 'middle',
  })}
  ${renderSvgTextLines(sub.lines, {
    x: 540,
    startY: subStartY,
    lineHeightPx: sub.lineHeightPx,
    fontSize: sub.fontSize,
    fontFamily: SANS_STACK,
    fontWeight: 500,
    fill: COLORS.mutedText,
    anchor: 'middle',
  })}
  <rect x="460" y="892" width="160" height="4" fill="${COLORS.red}"/>
  <text x="540" y="960" text-anchor="middle" font-family="${SANS_STACK}" font-size="28" font-weight="700" letter-spacing="6" fill="${COLORS.graphite}">ALPHA KOSMETIK</text>
</svg>`;
}

/**
 * Vorlage 1 – Minimaler Rahmen
 */
function buildTemplate1OverlaySvg({ title, subtitle }) {
  const headlineText = title || 'PowerShape 3-MAX Plus';
  const subText = subtitle || 'Zürich · Bellevue';

  const headline = layoutTextBlock(headlineText, {
    maxWidth: 936,
    maxLines: 2,
    startFontSize: 72,
    minFontSize: 36,
    lineHeight: 1.14,
    isSerif: true,
    fontWeight: 700,
  });

  const sub = layoutTextBlock(subText, {
    maxWidth: 575,
    maxLines: 2,
    startFontSize: 32,
    minFontSize: 20,
    lineHeight: 1.22,
    isSerif: false,
    fontWeight: 400,
  });

  const headlineStartY = headline.lines.length === 1 ? 884 : 860;
  const lastHeadlineBaseline =
    headlineStartY + Math.max(0, headline.lines.length - 1) * headline.lineHeightPx;
  const subStartY = Math.min(1002, lastHeadlineBaseline + 50);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
  <!-- White outer frame borders around central photo (56, 56, 968, 728) -->
  <rect x="0" y="0" width="1080" height="56" fill="${COLORS.white}"/>
  <rect x="0" y="0" width="56" height="790" fill="${COLORS.white}"/>
  <rect x="1024" y="0" width="56" height="790" fill="${COLORS.white}"/>
  <rect x="0" y="784" width="1080" height="6" fill="${COLORS.white}"/>
  <!-- Thin Deep Red accent bar directly above Graphite footer -->
  <rect x="0" y="784" width="1080" height="6" fill="${COLORS.red}"/>
  <!-- Solid Deep Graphite footer bar (~27% of canvas) -->
  <rect x="0" y="790" width="1080" height="290" fill="${COLORS.graphite}"/>
  ${renderSvgTextLines(headline.lines, {
    x: 72,
    startY: headlineStartY,
    lineHeightPx: headline.lineHeightPx,
    fontSize: headline.fontSize,
    fontFamily: SERIF_STACK,
    fontWeight: 700,
    fill: COLORS.white,
    anchor: 'start',
  })}
  ${renderSvgTextLines(sub.lines, {
    x: 72,
    startY: subStartY,
    lineHeightPx: sub.lineHeightPx,
    fontSize: sub.fontSize,
    fontFamily: SANS_STACK,
    fontWeight: 400,
    fill: '#DCD9D4',
    anchor: 'start',
  })}
  <text x="1008" y="1018" text-anchor="end" font-family="${SANS_STACK}" font-size="25" font-weight="700" letter-spacing="4.5" fill="${COLORS.white}">ALPHA KOSMETIK</text>
</svg>`;
}

/**
 * Vorlage 9 – Magazin-Stil
 */
function buildTemplate9OverlaySvg({ title, subtitle }) {
  const headlineText = title || 'Straffe Konturen & neue Leichtigkeit';
  const badgeRaw = (subtitle || 'ZÜRICH · BELLEVUE').trim();

  const headline = layoutTextBlock(headlineText, {
    maxWidth: 890,
    maxLines: 3,
    startFontSize: 78,
    minFontSize: 38,
    lineHeight: 1.16,
    isSerif: true,
    fontWeight: 700,
  });

  // Auto-fit pill badge width accurately for any subtitle
  const upperBadge = badgeRaw.toUpperCase();
  let badgeDisplay = upperBadge;
  let badgeFontSize = 24;
  const badgeLetterSpacing = 2.0;
  const maxBadgeWidth = 880;

  while (
    badgeFontSize > 16 &&
    estimateTextWidth(badgeDisplay, badgeFontSize, {
      isSerif: false,
      fontWeight: 700,
      letterSpacing: badgeLetterSpacing,
    }) +
      72 >
      maxBadgeWidth
  ) {
    badgeFontSize -= 1;
  }

  while (
    badgeDisplay.length > 10 &&
    estimateTextWidth(badgeDisplay, badgeFontSize, {
      isSerif: false,
      fontWeight: 700,
      letterSpacing: badgeLetterSpacing,
    }) +
      72 >
      maxBadgeWidth
  ) {
    badgeDisplay = `${badgeDisplay.slice(0, -2)}…`;
  }

  const badgeTextW = estimateTextWidth(badgeDisplay, badgeFontSize, {
    isSerif: false,
    fontWeight: 700,
    letterSpacing: badgeLetterSpacing,
  });
  const badgeWidth = Math.min(maxBadgeWidth, Math.max(250, Math.round(badgeTextW + 72)));
  const badgeX = Math.round((1080 - badgeWidth) / 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
  <defs>
    <linearGradient id="topGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${COLORS.graphite}" stop-opacity="0.84"/>
      <stop offset="65%" stop-color="${COLORS.graphite}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${COLORS.graphite}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="botGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${COLORS.graphite}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${COLORS.graphite}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${COLORS.graphite}" stop-opacity="0.88"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1080" height="480" fill="url(#topGrad)"/>
  <rect x="0" y="700" width="1080" height="380" fill="url(#botGrad)"/>
  <!-- Thin inset Deep Red border frame -->
  <rect x="38" y="38" width="1004" height="1004" fill="none" stroke="${COLORS.red}" stroke-width="2.5"/>
  <!-- Bold crisp white serif headline at top -->
  ${renderSvgTextLines(headline.lines, {
    x: 540,
    startY: 148,
    lineHeightPx: headline.lineHeightPx,
    fontSize: headline.fontSize,
    fontFamily: SERIF_STACK,
    fontWeight: 700,
    fill: COLORS.white,
    anchor: 'middle',
  })}
  <!-- Pill badge above ALPHA KOSMETIK -->
  <rect x="${badgeX}" y="874" width="${badgeWidth}" height="54" rx="27" fill="${COLORS.red}"/>
  <text x="540" y="909" text-anchor="middle" font-family="${SANS_STACK}" font-size="${badgeFontSize}" font-weight="700" letter-spacing="${badgeLetterSpacing}" fill="${COLORS.white}">${escapeXml(badgeDisplay)}</text>
  <text x="540" y="986" text-anchor="middle" font-family="${SANS_STACK}" font-size="28" font-weight="700" letter-spacing="6" fill="${COLORS.white}">ALPHA KOSMETIK</text>
</svg>`;
}

/**
 * Vorlage 3 – Dunkler Luxus (Graphit)
 */
function buildTemplate3Svg({ title, subtitle }) {
  const headlineText = title || 'Ästhetische Kosmetik mit Präzision';
  const subText =
    subtitle || 'BAG-zertifizierte Behandlungen im Herzen von Zürich am Bellevue.';

  const headline = layoutTextBlock(headlineText, {
    maxWidth: 936,
    maxLines: 3,
    startFontSize: 76,
    minFontSize: 36,
    lineHeight: 1.15,
    isSerif: true,
    fontWeight: 700,
  });

  const sub = layoutTextBlock(subText, {
    maxWidth: 400,
    maxLines: 8,
    startFontSize: 34,
    minFontSize: 21,
    lineHeight: 1.32,
    isSerif: false,
    fontWeight: 400,
  });

  const headlineStartY = 126;
  const lastHeadlineBaseline =
    headlineStartY + Math.max(0, headline.lines.length - 1) * headline.lineHeightPx;
  const accentLineY = Math.min(392, Math.max(260, Math.round(lastHeadlineBaseline + 36)));
  const subStartY = Math.max(460, accentLineY + 62);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
  <rect width="1080" height="1080" fill="${COLORS.graphite}"/>
  ${renderSvgTextLines(headline.lines, {
    x: 72,
    startY: headlineStartY,
    lineHeightPx: headline.lineHeightPx,
    fontSize: headline.fontSize,
    fontFamily: SERIF_STACK,
    fontWeight: 700,
    fill: COLORS.white,
    anchor: 'start',
  })}
  <rect x="72" y="${accentLineY}" width="124" height="4" fill="${COLORS.red}"/>
  ${renderSvgTextLines(sub.lines, {
    x: 72,
    startY: subStartY,
    lineHeightPx: sub.lineHeightPx,
    fontSize: sub.fontSize,
    fontFamily: SANS_STACK,
    fontWeight: 400,
    fill: '#E5E2DC',
    anchor: 'start',
  })}
  <text x="72" y="996" text-anchor="start" font-family="${SANS_STACK}" font-size="25" font-weight="700" letter-spacing="4.5" fill="${COLORS.white}">ALPHA KOSMETIK</text>
</svg>`;
}

export async function generateBuiltInPoster({
  templateId = '8',
  title = '',
  subtitle = '',
  imageBuffer = null,
  imageUrl = '',
}) {
  const normalizedId = String(templateId || '8').replace(/^builtin:/, '').trim();
  const templateMeta = POSTER_TEMPLATES.find((t) => t.id === normalizedId);
  if (!templateMeta) {
    const err = new Error('Unbekannte Poster-Vorlage ausgewählt.');
    err.status = 400;
    throw err;
  }

  let rawBuffer = imageBuffer;
  if (!rawBuffer && imageUrl) {
    const res = await fetch(imageUrl, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) {
      throw new Error('Das ausgewählte Foto konnte für die Vorlage nicht geladen werden.');
    }
    rawBuffer = Buffer.from(await res.arrayBuffer());
  }

  let outputBuffer;

  if (normalizedId === '8') {
    const svg = buildTemplate8Svg({ title, subtitle });
    outputBuffer = await sharp(Buffer.from(svg)).png({ quality: 95 }).toBuffer();
  } else if (normalizedId === '1') {
    const photo =
      (await preparePhotoBuffer(rawBuffer, 968, 738)) || buildFallbackStudioTile(968, 738);
    const overlaySvg = buildTemplate1OverlaySvg({ title, subtitle });
    outputBuffer = await sharp({
      create: {
        width: 1080,
        height: 1080,
        channels: 4,
        background: COLORS.white,
      },
    })
      .composite([
        { input: photo, left: 56, top: 56 },
        { input: Buffer.from(overlaySvg), left: 0, top: 0 },
      ])
      .png({ quality: 95 })
      .toBuffer();
  } else if (normalizedId === '9') {
    const photo =
      (await preparePhotoBuffer(rawBuffer, 1080, 1080)) || buildFallbackStudioTile(1080, 1080);
    const overlaySvg = buildTemplate9OverlaySvg({ title, subtitle });
    outputBuffer = await sharp(photo)
      .composite([{ input: Buffer.from(overlaySvg), left: 0, top: 0 }])
      .png({ quality: 95 })
      .toBuffer();
  } else if (normalizedId === '3') {
    const baseSvg = buildTemplate3Svg({ title, subtitle });
    const photo =
      (await preparePhotoBuffer(rawBuffer, 504, 576)) || buildFallbackStudioTile(504, 576);
    outputBuffer = await sharp(Buffer.from(baseSvg))
      .composite([{ input: photo, left: 504, top: 432 }])
      .png({ quality: 95 })
      .toBuffer();
  }

  const posterId = `poster-${normalizedId}-${crypto.randomBytes(6).toString('hex')}`;
  cachePosterPreview(posterId, outputBuffer);

  return {
    posterId,
    templateId: normalizedId,
    templateName: templateMeta.name,
    width: 1080,
    height: 1080,
    previewUrl: `/api/poster/preview/${encodeURIComponent(posterId)}`,
    dataUri: `data:image/png;base64,${outputBuffer.toString('base64')}`,
  };
}
