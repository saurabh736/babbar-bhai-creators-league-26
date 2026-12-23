import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';
import { MIN_FOLLOWERS_SHOWN } from '../config.js';
import { makeSocialIcon, formatCount, socialEntries } from '../creator-social.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

let dialog = null;
let medalSlot = null;
let nameEl = null;
let bioEl = null;
let socialsEl = null;
let mainButton = null;

let currentCreator = null;
let currentView = 'public';
let returnFocusTo = null;
let openFlag = false;
let backClose = false;
let skipFocusOnce = false;

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function makeCloseIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const a = document.createElementNS(SVG_NS, 'path');
  a.setAttribute('d', 'M6 6l12 12M18 6L6 18');
  svg.append(a);
  return svg;
}

function buildMedal(creator) {
  const frame = document.createElement('div');
  frame.className = 'gold-frame creator-sheet__medal';

  const inner = document.createElement('div');
  inner.className = 'creator-sheet__medal-inner';

  const photoSrc = creatorPhotoSrc(creator);

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'creator-sheet__medal-img';
    img.src = photoSrc;
    img.alt = strings.creatorPhotoAlt.replace('{name}', creator.name);
    img.width = 320;
    img.height = 320;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.remove();
      inner.textContent = initialsOf(creator.name);
    });
    inner.append(img);
  } else {
    inner.textContent = initialsOf(creator.name);
  }

  frame.append(inner);
  return frame;
}

function ensureDialog() {
  if (dialog) return;

  dialog = document.createElement('dialog');
  dialog.className = 'creator-sheet';

  const sheet = document.createElement('div');
  sheet.className = 'creator-sheet__sheet';

  const handle = document.createElement('div');
  handle.className = 'creator-sheet__handle';
  handle.setAttribute('aria-hidden', 'true');

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'creator-sheet__close';
  closeButton.setAttribute('aria-label', strings.closeSheet);
  closeButton.append(makeCloseIcon());
  closeButton.addEventListener('click', () => {
    if (!dialog.open) return;
    dialog.close();
  });

  medalSlot = document.createElement('div');
  medalSlot.className = 'creator-sheet__medal-slot';

  nameEl = document.createElement('div');
  nameEl.className = 'gold-text creator-sheet__name';

  bioEl = document.createElement('p');
  bioEl.className = 'creator-sheet__bio';
  bioEl.hidden = true;

  socialsEl = document.createElement('div');
  socialsEl.className = 'creator-sheet__socials';

  mainButton = document.createElement('button');
  mainButton.type = 'button';
  mainButton.className = 'gold-btn creator-sheet__main';
  mainButton.addEventListener('click', handleMain);

  sheet.append(handle, closeButton, medalSlot, nameEl, bioEl, socialsEl, mainButton);
  dialog.append(sheet);
  document.body.append(dialog);

  dialog.addEventListener('cancel', () => {
    // Escape: the dialog closes natively; the close handler below cleans up.
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && dialog.open) dialog.close();
  });

  dialog.addEventListener('close', () => {
    const byBack = backClose;
    backClose = false;
    const wasOpen = openFlag;
    openFlag = false;

    document.body.classList.remove('creator-sheet-open');

    if (!byBack && wasOpen) history.back();

    if (returnFocusTo && !skipFocusOnce) {
      returnFocusTo.focus();
    }
    skipFocusOnce = false;
  });
}

window.addEventListener('popstate', () => {
  if (!openFlag || !dialog || !dialog.open) return;
  backClose = true;
  dialog.close();
});

function handleMain() {
  if (!currentCreator) return;

  if (currentView === 'nocreator') {
    const tile = returnFocusTo;
    skipFocusOnce = true;
    dialog.close();
    document.dispatchEvent(
      new CustomEvent('creator:pick', {
        detail: { code: currentCreator.code, name: currentCreator.name, returnFocusTo: tile },
      }),
    );
    return;
  }

  // Public view: take the visitor to the invite.
  dialog.close();
  const invite = document.getElementById('invite');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  invite?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

function platformName(platform) {
  return platform === 'youtube' ? strings.platformYouTube : strings.platformInstagram;
}

function fillSocials(creator) {
  socialsEl.textContent = '';

  for (const entry of socialEntries(creator)) {
    const link = document.createElement('a');
    link.className = 'creator-sheet__social';
    link.href = entry.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(makeSocialIcon(entry.platform));

    const name = document.createElement('span');
    name.textContent = platformName(entry.platform);
    link.append(name);

    if (entry.count !== null && entry.count >= MIN_FOLLOWERS_SHOWN) {
      const count = document.createElement('span');
      count.className = 'creator-sheet__social-count';
      count.textContent = ` · ${formatCount(entry.count)}`;
      link.append(count);
    }

    socialsEl.append(link);
  }
}

/**
 * Opens the creator info bottom sheet.
 * @param {object} creator Creator to show.
 * @param {{ view: string, returnFocusTo: HTMLElement | null }} options View name and focus target.
 */
export function openCreatorSheet(creator, options = {}) {
  ensureDialog();

  currentCreator = creator;
  currentView = options.view === 'nocreator' ? 'nocreator' : 'public';
  returnFocusTo = options.returnFocusTo || null;
  skipFocusOnce = false;

  medalSlot.textContent = '';
  medalSlot.append(buildMedal(creator));

  nameEl.textContent = creator.name || creator.code;

  const bio = creator.bio || '';
  bioEl.textContent = bio;
  bioEl.hidden = bio === '';

  fillSocials(creator);

  mainButton.textContent =
    currentView === 'nocreator'
      ? `${strings.support} ${creator.name}`
      : strings.getTheGame;

  dialog.showModal();
  document.body.classList.add('creator-sheet-open');
  openFlag = true;
  history.pushState({ creatorSheet: true }, '');
  dialog.querySelector('.creator-sheet__close')?.focus();
}
