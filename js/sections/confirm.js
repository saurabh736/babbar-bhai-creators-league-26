import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';
import { postSupport, getPlayer, getStandings } from '../api.js';
import { getLastSupportButton } from './creators.js';
import { render as renderHeader } from './header.js';
import { render as renderPanel } from './panel.js';
import { render as renderBonus } from './bonus.js';
import { render as renderCreators } from './creators.js';
import { render as renderStandings, showNetworkError } from './standings.js';
import { render as renderRewards } from './rewards.js';
import { setupMotion } from '../motion.js';
import { state } from '../state.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

let dialog = null;
let lockButton = null;
let backButton = null;
let messageEl = null;
let nameEl = null;
let codeEl = null;
let bioEl = null;
let medalEl = null;
let warningEl = null;

let currentCreator = null;
let openedFrom = null;
let returnFocusTo = null;
let skipCloseFocus = false;
let inFlight = false;
let retryTimer = null;
let offline = !navigator.onLine;
let lockBlocked = false;

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function initialsOfCode(code) {
  return String(code)
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function findCreator(code) {
  return (state.creators || []).find((creator) => creator.code === code) || null;
}

function makeSparkleSvg() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10Z');
  svg.append(path);
  return svg;
}

function makeAlertIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('confirm__alert');

  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', '12');
  circle.setAttribute('cy', '12');
  circle.setAttribute('r', '9');

  const line1 = document.createElementNS(SVG_NS, 'path');
  line1.setAttribute('d', 'M12 8v5');

  const dot = document.createElementNS(SVG_NS, 'path');
  dot.setAttribute('d', 'M12 16h.01');

  svg.append(circle, line1, dot);
  return svg;
}

function buildMedal(code) {
  const creator = findCreator(code);
  const initials = creator ? initialsOf(creator.name) : initialsOfCode(code);

  const frame = document.createElement('div');
  frame.className = 'gold-frame confirm__medal';

  const inner = document.createElement('div');
  inner.className = 'confirm__medal-inner';

  const photoSrc = creator ? creatorPhotoSrc(creator) : null;

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'confirm__medal-img';
    img.src = photoSrc;
    img.alt = strings.creatorPhotoAlt.replace('{name}', creator.name);
    img.width = 320;
    img.height = 320;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.remove();
      inner.textContent = initials;
    });
    inner.append(img);
  } else {
    inner.textContent = initials;
  }

  frame.append(inner);
  return frame;
}

function ensureDialog() {
  if (dialog) return;

  dialog = document.createElement('dialog');
  dialog.className = 'confirm';

  const sheet = document.createElement('div');
  sheet.className = 'confirm__sheet';

  const handle = document.createElement('div');
  handle.className = 'confirm__handle';
  handle.setAttribute('aria-hidden', 'true');

  const crownWrap = document.createElement('div');
  crownWrap.className = 'confirm__crown-wrap';

  const crown = document.createElementNS(SVG_NS, 'svg');
  crown.setAttribute('viewBox', '0 0 24 24');
  crown.setAttribute('aria-hidden', 'true');
  crown.classList.add('confirm__crown');
  const crownPath = document.createElementNS(SVG_NS, 'path');
  crownPath.setAttribute('d', 'M3 18h18l-1.6-10-4.4 4-3-7-3 7-4.4-4z');
  crownPath.setAttribute('fill', '#FFC21A');
  crownPath.setAttribute('stroke', '#7A5A12');
  crownPath.setAttribute('stroke-width', '1');
  crown.append(crownPath);

  medalEl = document.createElement('div');
  medalEl.className = 'confirm__medal-slot';

  crownWrap.append(crown, medalEl);

  const label = document.createElement('p');
  label.className = 'confirm__label';
  label.textContent = strings.confirmTitle;

  nameEl = document.createElement('div');
  nameEl.className = 'gold-text confirm__name';

  // The creator's code, under the name, so the player can match it with the game.
  codeEl = document.createElement('p');
  codeEl.className = 'confirm__code';
  codeEl.hidden = true;

  // Full bio, never clamped here; the list card clamps it to three lines.
  bioEl = document.createElement('p');
  bioEl.className = 'confirm__bio';
  bioEl.hidden = true;

  warningEl = document.createElement('div');
  warningEl.className = 'confirm__warning';

  messageEl = document.createElement('p');
  messageEl.className = 'confirm__message';
  messageEl.setAttribute('aria-live', 'polite');

  lockButton = document.createElement('button');
  lockButton.type = 'button';
  lockButton.className = 'gold-btn confirm__lock';
  lockButton.addEventListener('click', handleLockIn);

  backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.className = 'confirm__back';
  backButton.textContent = strings.goBack;
  backButton.addEventListener('click', () => {
    if (!inFlight) dialog.close();
  });

  sheet.append(handle, crownWrap, label, nameEl, codeEl, bioEl, warningEl, messageEl, lockButton, backButton);
  dialog.append(sheet);
  document.body.append(dialog);

  dialog.addEventListener('cancel', (event) => {
    if (inFlight) event.preventDefault();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && !inFlight) dialog.close();
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('confirm-open');
    if (skipCloseFocus) {
      skipCloseFocus = false;
      return;
    }
    if (returnFocusTo) {
      const target =
        typeof returnFocusTo === 'string' ? document.getElementById(returnFocusTo) : returnFocusTo;
      target?.focus();
    }
  });
}

function lockLabel() {
  return currentCreator ? `${strings.lockIn} ${currentCreator.name}` : strings.lockIn;
}

function setLockEnabled(enabled, labelText) {
  lockButton.disabled = !enabled || offline || lockBlocked;
  lockButton.setAttribute('aria-busy', 'false');
  lockButton.textContent = labelText || lockLabel();
}

function setLocking() {
  lockButton.disabled = true;
  lockButton.setAttribute('aria-busy', 'true');
  lockButton.textContent = strings.locking;
}

function clearMessage() {
  messageEl.textContent = '';
  messageEl.classList.remove('confirm__message--error');
}

function showMessage(text) {
  messageEl.textContent = '';
  messageEl.classList.add('confirm__message--error');
  messageEl.append(makeAlertIcon(), document.createTextNode(` ${text}`));
}

function startRetryCountdown() {
  clearInterval(retryTimer);
  let remaining = 60;

  const update = () => {
    if (remaining <= 0) {
      clearInterval(retryTimer);
      retryTimer = null;
      lockBlocked = false;
      setLockEnabled(true, lockLabel());
      return;
    }
    lockButton.textContent = strings.tryAgainIn.replace('{n}', String(remaining));
    remaining -= 1;
  };

  update();
  retryTimer = setInterval(update, 1000);
}

function errorTextFor(status, body) {
  const code = body && body.status;

  if (status === 400) {
    if (code === 'not_in_league') return strings.notInLeague;
    if (code === 'code_inactive' || code === 'code_not_started' || code === 'code_expired') {
      return strings.codeNotValidNow;
    }
    if (code === 'event_not_active') return strings.eventNotActive;
    return strings.codeNotFound;
  }
  if (status === 401) return strings.reopenFromGame;
  if (status === 429) return strings.tooMany;
  return strings.networkError;
}

function insertBanner(text) {
  const panel = document.getElementById('panel');
  if (!panel) return;

  panel.querySelector('.panel__banner')?.remove();

  const banner = document.createElement('div');
  banner.className = 'panel__banner';

  const sparks = document.createElement('span');
  sparks.className = 'panel__banner-sparkles';
  sparks.setAttribute('aria-hidden', 'true');
  for (let index = 1; index <= 3; index += 1) {
    const spark = document.createElement('span');
    spark.className = `panel__banner-sparkle panel__banner-sparkle--${index}`;
    spark.append(makeSparkleSvg());
    sparks.append(spark);
  }

  const bannerText = document.createElement('span');
  bannerText.className = 'panel__banner-text';
  bannerText.textContent = text;

  banner.append(sparks, bannerText);
  panel.prepend(banner);
}

async function handleSuccess(code, isNew) {
  const creator = findCreator(code);
  const name = creator ? creator.name : code;
  const bannerText = isNew
    ? strings.youreInArmy.replace('{name}', name)
    : strings.alreadySupporting.replace('{name}', name);

  skipCloseFocus = true;
  dialog.close();

  state.player = { ...(state.player || {}), from_game: true, creator_code: code };
  state.view = 'supporter';

  renderHeader(state);
  renderPanel(state);
  renderBonus(state);
  renderCreators(state);
  renderStandings(state);

  const [playerRes, standingsRes] = await Promise.all([getPlayer(), getStandings()]);

  const playerOk =
    playerRes &&
    playerRes.status === 200 &&
    playerRes.body &&
    playerRes.body.from_game &&
    playerRes.body.creator_code;
  const standingsOk = standingsRes && standingsRes.status === 200 && standingsRes.body;

  if (playerOk) state.player = playerRes.body;
  if (standingsOk) state.standings = standingsRes.body.standings || [];

  renderPanel(state);
  renderStandings(state);
  if (!standingsOk) showNetworkError();

  renderRewards(state);
  insertBanner(bannerText);
  setupMotion();

  const panel = document.getElementById('panel');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  panel?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  document.getElementById('panel-heading')?.focus();
}

async function handleLockIn() {
  if (inFlight || !currentCreator) return;

  inFlight = true;
  clearMessage();
  setLocking();

  const result = await postSupport(currentCreator.code);
  inFlight = false;

  if (!result) {
    showMessage(strings.networkError);
    setLockEnabled(true, lockLabel());
    return;
  }

  const { status, body } = result;

  if (status === 200 || status === 409) {
    const code = (body && body.creator_code) || currentCreator.code;
    await handleSuccess(code, status === 200);
    return;
  }

  const text = errorTextFor(status, body);

  if (status === 400 && body && body.status === 'event_not_active') {
    lockBlocked = true;
    showMessage(text);
    setLockEnabled(false, lockLabel());
  } else if (status === 401) {
    lockBlocked = true;
    showMessage(text);
    setLockEnabled(false, lockLabel());
  } else if (status === 429) {
    lockBlocked = true;
    showMessage(text);
    setLockEnabled(false, lockLabel());
    startRetryCountdown();
  } else if (status === 400) {
    showMessage(text);
    setLockEnabled(true, lockLabel());
    backButton.focus();
  } else {
    showMessage(text);
    setLockEnabled(true, lockLabel());
  }
}

function open(creator) {
  ensureDialog();

  currentCreator = creator;
  openedFrom = getLastSupportButton();
  returnFocusTo = openedFrom;
  lockBlocked = false;

  clearInterval(retryTimer);
  retryTimer = null;
  clearMessage();

  medalEl.textContent = '';
  medalEl.append(buildMedal(creator.code));

  nameEl.textContent = creator.name || creator.code;

  const creatorCode = creator.code || '';
  codeEl.textContent = creatorCode ? strings.confirmCode.replace('{code}', creatorCode) : '';
  codeEl.hidden = creatorCode === '';

  const fullCreator = findCreator(creator.code);
  const bio = (fullCreator && fullCreator.bio) || creator.bio || '';
  bioEl.textContent = bio;
  bioEl.hidden = bio === '';

  warningEl.textContent = '';
  const bold = document.createElement('b');
  bold.textContent = strings.finalWarning;
  warningEl.append(
    bold,
    document.createTextNode(` ${strings.confirmStarsFor.replace('{name}', creator.name)}`),
  );

  setLockEnabled(true, lockLabel());

  dialog.showModal();
  document.body.classList.add('confirm-open');
  backButton.focus();
}

document.addEventListener('creator:pick', (event) => {
  const detail = event.detail || {};
  if (!detail.code) return;
  open({ code: detail.code, name: detail.name || detail.code });
});

window.addEventListener('offline', () => {
  offline = true;
  if (lockButton) lockButton.disabled = true;
});

window.addEventListener('online', () => {
  offline = false;
  if (lockButton && currentCreator && !inFlight && !lockBlocked) {
    lockButton.disabled = false;
    lockButton.textContent = lockLabel();
  }
});
