// Shared helpers for a creator's social links and follower counts.
// Follower counts come from the backend as whole numbers or null; everything here
// must also work when the two fields are missing entirely.

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Returns the follower count of one platform as a whole number, or null.
 * Handles missing fields, empty strings and null from data/creators.json.
 * @param {object} creator Creator object.
 * @param {'youtube' | 'instagram'} platform Platform to read.
 * @returns {number | null}
 */
export function followerCount(creator, platform) {
  const key = platform === 'youtube' ? 'youtube_followers' : 'instagram_followers';
  if (!creator) return null;
  const raw = creator[key];
  if (raw === null || raw === undefined || raw === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * Formats a follower count the compact way used across the site:
 * 1574 -> 1.6K, 14600 -> 14.6K, 90000 -> 90K, 762000 -> 762K, 1200000 -> 1.2M.
 * @param {number} value Whole number.
 * @returns {string | null} Compact label, or null when the value is not a number.
 */
export function formatCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;

  const abs = Math.abs(number);
  const trim = (text) => (text.endsWith('.0') ? text.slice(0, -2) : text);

  if (abs >= 1_000_000) return `${trim((number / 1_000_000).toFixed(1))}M`;
  if (abs >= 1000) return `${trim((number / 1000).toFixed(1))}K`;
  return String(number);
}

/**
 * The platform with the most followers (used for the one-line tile summary).
 * Ties prefer YouTube. Null when the creator has no follower counts at all.
 * @param {object} creator Creator object.
 * @returns {{ platform: 'youtube' | 'instagram', count: number | null } | null}
 */
export function primaryPlatform(creator) {
  const youtube = followerCount(creator, 'youtube');
  const instagram = followerCount(creator, 'instagram');

  if (youtube === null && instagram === null) return null;
  if (instagram !== null && (youtube === null || instagram > youtube)) {
    return { platform: 'instagram', count: instagram };
  }
  return { platform: 'youtube', count: youtube };
}

/**
 * The creator's social links that have a real https URL, in order (YouTube first).
 * @param {object} creator Creator object.
 * @returns {{ platform: 'youtube' | 'instagram', url: string, count: number | null }[]}
 */
export function socialEntries(creator) {
  const entries = [];
  if (typeof creator.youtube === 'string' && creator.youtube.startsWith('https://')) {
    entries.push({
      platform: 'youtube',
      url: creator.youtube,
      count: followerCount(creator, 'youtube'),
    });
  }
  if (typeof creator.instagram === 'string' && creator.instagram.startsWith('https://')) {
    entries.push({
      platform: 'instagram',
      url: creator.instagram,
      count: followerCount(creator, 'instagram'),
    });
  }
  return entries;
}

/**
 * Inline SVG icon for a social platform (currentColor stroke/fill).
 * @param {'youtube' | 'instagram'} platform Platform to draw.
 * @param {string} [className] Optional class added to the svg.
 * @returns {SVGElement}
 */
export function makeSocialIcon(platform, className = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.classList.add(className);

  if (platform === 'youtube') {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '2');
    rect.setAttribute('y', '5');
    rect.setAttribute('width', '20');
    rect.setAttribute('height', '14');
    rect.setAttribute('rx', '4');
    const play = document.createElementNS(SVG_NS, 'path');
    play.setAttribute('d', 'M10 9l5 3-5 3z');
    play.setAttribute('fill', 'currentColor');
    play.setAttribute('stroke', 'none');
    svg.append(rect, play);
  } else {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '3');
    rect.setAttribute('y', '3');
    rect.setAttribute('width', '18');
    rect.setAttribute('height', '18');
    rect.setAttribute('rx', '5');
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '4');
    svg.append(rect, circle);
  }
  return svg;
}
