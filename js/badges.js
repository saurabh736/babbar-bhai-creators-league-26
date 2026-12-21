import strings from './strings.js';
import { STORE_LINKS } from './config.js';

const BADGES = [
  {
    href: STORE_LINKS.googlePlay,
    src: 'assets/badge-google-play.png',
    alt: strings.googlePlayBadgeAlt,
    modifier: 'store-badge--play',
    width: 646,
    height: 250,
  },
  {
    href: STORE_LINKS.appStore,
    src: 'assets/badge-app-store.svg',
    alt: strings.appStoreBadgeAlt,
    modifier: 'store-badge--store',
    width: 120,
    height: 40,
  },
];

/**
 * Builds the official Google Play and App Store badge links.
 * @param {string} className CSS class for the row that wraps the two links.
 */
export function makeStoreBadges(className) {
  const row = document.createElement('div');
  row.className = className;

  for (const badge of BADGES) {
    const link = document.createElement('a');
    link.className = `store-badge ${badge.modifier}`;
    link.href = badge.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const img = document.createElement('img');
    img.src = badge.src;
    img.alt = badge.alt;
    img.width = badge.width;
    img.height = badge.height;

    link.append(img);
    row.append(link);
  }

  return row;
}
