export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1920;

export const PLATFORMS = {
  tiktok: {
    key: 'tiktok',
    name: 'TikTok',
    safeRect: { x: 60, y: 220, w: 840, h: 1260 },
    dangerRects: [
      { id: 'top-nav', label: 'Following / For You + Search bar', x: 0, y: 0, w: 1080, h: 210 },
      { id: 'right-actions', label: 'Profile, Like, Comment & Share buttons', x: 905, y: 820, w: 175, h: 660 },
      { id: 'bottom-caption', label: 'Username, Caption & Sound bar', x: 0, y: 1490, w: 1080, h: 430 },
    ],
  },
  reels: {
    key: 'reels',
    name: 'Instagram Reels',
    safeRect: { x: 60, y: 200, w: 840, h: 1240 },
    dangerRects: [
      { id: 'top-nav', label: 'Reels header & Camera icon', x: 0, y: 0, w: 1080, h: 190 },
      { id: 'right-actions', label: 'Like, Comment, Send & More stack', x: 905, y: 920, w: 175, h: 520 },
      { id: 'bottom-caption', label: 'Account, Caption & Audio pill', x: 0, y: 1450, w: 1080, h: 470 },
    ],
  },
  shorts: {
    key: 'shorts',
    name: 'YouTube Shorts',
    safeRect: { x: 60, y: 190, w: 845, h: 1300 },
    dangerRects: [
      { id: 'top-nav', label: 'Search, Cast & Menu bar', x: 0, y: 0, w: 1080, h: 180 },
      { id: 'right-actions', label: 'Like, Dislike, Comment & Remix stack', x: 910, y: 860, w: 170, h: 620 },
      { id: 'bottom-caption', label: 'Channel Subscribe & Video Title', x: 0, y: 1500, w: 1080, h: 420 },
    ],
  },
  shopee: {
    key: 'shopee',
    name: 'Shopee Video',
    safeRect: { x: 60, y: 210, w: 830, h: 1120 },
    dangerRects: [
      { id: 'top-nav', label: 'Shopee Live / Video top bar', x: 0, y: 0, w: 1080, h: 200 },
      { id: 'right-actions', label: 'Like, Comment & Share buttons', x: 895, y: 780, w: 185, h: 560 },
      { id: 'bottom-basket', label: 'Yellow Basket Product Card & Caption', x: 0, y: 1340, w: 1080, h: 580 },
    ],
  },
};

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Checks whether a caption/hook box collides with any platform UI danger zone.
 *
 * @param {string} platformKey
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @returns {{ safe: boolean, warnings: string[] }}
 */
export function checkCollision(platformKey, box) {
  const platform = PLATFORMS[platformKey] || PLATFORMS.tiktok;
  const warnings = [];
  for (const dz of platform.dangerRects) {
    if (rectsOverlap(box, dz)) {
      warnings.push(`${platform.name}: overlaps "${dz.label}"`);
    }
  }
  return {
    safe: warnings.length === 0,
    warnings,
  };
}

function pad2(n) {
  return String(Math.floor(n)).padStart(2, '0');
}

export function formatSrtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${pad2(h)}:${pad2(m)}:${pad2(rem)},${String(Math.min(999, ms)).padStart(3, '0')}`;
}

export function formatAssTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = Math.floor(s % 60);
  const cs = Math.round((s - Math.floor(s)) * 100);
  return `${h}:${pad2(m)}:${pad2(rem)}.${pad2(Math.min(99, cs))}`;
}

/**
 * Generates an .SRT subtitle file evenly timed across durationSec.
 * @param {string[]} lines
 * @param {number} [durationSec]
 */
export function generateSrt(lines, durationSec = 15) {
  const clean = (lines || []).map((l) => String(l).trim()).filter(Boolean);
  if (!clean.length) return '';
  const step = Math.max(1, Number(durationSec) || 15) / clean.length;
  return clean
    .map((text, idx) => {
      const start = formatSrtTime(idx * step);
      const end = formatSrtTime((idx + 1) * step);
      return `${idx + 1}\n${start} --> ${end}\n${text}\n`;
    })
    .join('\n');
}

/**
 * Generates an .ASS subtitle file locked to 1080x1920 safe margins for the selected platform.
 * @param {string[]} lines
 * @param {string} [platformKey]
 * @param {number} [durationSec]
 */
export function generateAss(lines, platformKey = 'tiktok', durationSec = 15) {
  const platform = PLATFORMS[platformKey] || PLATFORMS.tiktok;
  const { safeRect } = platform;
  const marginL = safeRect.x;
  const marginR = CANVAS_WIDTH - (safeRect.x + safeRect.w);
  const marginV = CANVAS_HEIGHT - (safeRect.y + safeRect.h) + 40;

  const clean = (lines || []).map((l) => String(l).trim()).filter(Boolean);
  const step = clean.length ? Math.max(1, Number(durationSec) || 15) / clean.length : 3;

  const header = `[Script Info]
Title: SafeZoneCheck Export (${platform.name})
ScriptType: v4.00+
PlayResX: ${CANVAS_WIDTH}
PlayResY: ${CANVAS_HEIGHT}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: SafeBody,Arial,60,&H00FFFFFF,&H000000FF,&H00000000,&H99000000,-1,0,0,0,100,100,0,0,1,4,0,2,${marginL},${marginR},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const events = clean.map((text, idx) => {
    const start = formatAssTime(idx * step);
    const end = formatAssTime((idx + 1) * step);
    const safeText = text.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}');
    return `Dialogue: 0,${start},${end},SafeBody,,0,0,0,,${safeText}`;
  });

  return `${header}\n${events.join('\n')}\n`;
}
