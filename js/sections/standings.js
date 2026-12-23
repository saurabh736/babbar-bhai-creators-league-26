import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';
import { getStandings, getPlayer } from '../api.js';
import { render as renderPanel } from './panel.js';
import { render as renderRewards } from './rewards.js';
import { setupMotion } from '../motion.js';

const numberFormat = new Intl.NumberFormat('en-IN');
const SVG_NS = 'http://www.w3.org/2000/svg';
const COOLDOWN_MS = 10000;
const UPDATED_AT_DELAY_MS = 10000;

let currentState = null;
let sectionObserver = null;
let cooldownTimer = null;
let statusTimer = null;
let ui = null;
let lastUpdatedAt = null;
let offline = !navigator.onLine;
let refreshLoading = false;
let cooldownActive = false;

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

function ordinal(value) {
  const rem100 = value % 100;
  const rem10 = value % 10;
  if (rem100 >= 11 && rem100 <= 13) return `${value}th`;
  if (rem10 === 1) return `${value}st`;
  if (rem10 === 2) return `${value}nd`;
  if (rem10 === 3) return `${value}rd`;
  return `${value}th`;
}

function eventPhase(event) {
  if (!event || !event.start || !event.end) return 'unknown';
  const start = Date.parse(event.start);
  const end = Date.parse(event.end);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'unknown';

  const now = Date.now();
  if (now < start) return 'before';
  if (now > end) return 'after';
  return 'during';
}

function findCreator(state, code) {
  return (state.creators || []).find((creator) => creator.code === code) || null;
}

// A standings row whose creator_code is not in data/creators.json is skipped quietly.
function knownRows(state) {
  return (state.standings || []).filter((row) => findCreator(state, row.creator_code));
}

// Supporter view: standings above the creator cards. Every other view keeps the
// default page order (creators first, then standings).
function placeStandings(state) {
  const standings = document.getElementById('standings');
  const creators = document.getElementById('creators');
  const main = standings ? standings.parentElement : null;
  if (!standings || !creators || !main || creators.parentElement !== main) return;

  if (state.view === 'supporter') {
    if (standings.nextElementSibling !== creators) main.insertBefore(standings, creators);
    return;
  }
  if (creators.nextElementSibling !== standings) main.insertBefore(creators, standings);
}

function viewFromPlayerBody(body) {
  if (!body || body.success !== true || !body.from_game) return 'public';
  return body.creator_code ? 'supporter' : 'nocreator';
}

function makeCrown(rank) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('podium__crown', `podium__crown--${rank}`);

  const fill = rank === 1 ? '#FFC21A' : rank === 2 ? '#E2E6EC' : '#E8A36A';
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M3 18h18l-1.6-10-4.4 4-3-7-3 7-4.4-4z');
  path.setAttribute('fill', fill);
  path.setAttribute('stroke', '#7A5A12');
  path.setAttribute('stroke-width', '1');
  svg.append(path);
  return svg;
}

function makeMedal(creator, code, sizeClass) {
  const frame = document.createElement('div');
  frame.className = `gold-frame podium__medal ${sizeClass}`;

  const inner = document.createElement('div');
  inner.className = 'podium__medal-inner';

  const initials = creator ? initialsOf(creator.name) : initialsOfCode(code);

  const photoSrc = creator ? creatorPhotoSrc(creator) : null;

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'podium__medal-img';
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

function buildPodium(state) {
  const rows = knownRows(state);
  const byRank = {};
  for (const row of rows) {
    if (row.rank === 1 || row.rank === 2 || row.rank === 3) byRank[row.rank] = row;
  }

  const playerCode = state.player?.creator_code;
  const summaryParts = [];

  for (const rank of [1, 2, 3]) {
    const row = byRank[rank];
    if (!row) continue;
    const creator = findCreator(state, row.creator_code);
    const name = creator ? creator.name : row.creator_code;
    const isYou = row.creator_code === playerCode;
    summaryParts.push(
      strings.podiumSummaryItem
        .replace('{ordinal}', ordinal(rank))
        .replace('{name}', name)
        .replace('{you}', isYou ? strings.podiumYouSuffix : '')
        .replace('{stars}', numberFormat.format(row.total_stars || 0)),
    );
  }

  const podium = document.createElement('div');
  podium.className = 'podium';
  podium.setAttribute('aria-hidden', 'true');

  for (const rank of [2, 1, 3]) {
    const col = document.createElement('div');
    col.className = `podium__col podium__col--${rank}`;

    const row = byRank[rank];
    if (!row) {
      col.classList.add('podium__col--empty');
      const pedestal = document.createElement('div');
      pedestal.className = 'podium__pedestal podium__pedestal--empty';
      const dash = document.createElement('div');
      dash.className = 'podium__rank';
      dash.textContent = strings.rankDash;
      pedestal.append(dash);
      col.append(pedestal);
    } else {
      const creator = findCreator(state, row.creator_code);
      const name = creator ? creator.name : row.creator_code;
      const isYou = row.creator_code === playerCode;

      col.append(makeCrown(rank));
      col.append(makeMedal(creator, row.creator_code, `podium__medal--${rank}`));

      const nameEl = document.createElement('div');
      nameEl.className = 'podium__name';
      nameEl.textContent = name;
      col.append(nameEl);

      if (isYou) {
        const you = document.createElement('div');
        you.className = 'podium__you';
        you.textContent = strings.youTag;
        col.append(you);
      }

      const pedestal = document.createElement('div');
      pedestal.className = `podium__pedestal podium__pedestal--${rank}`;

      const rankEl = document.createElement('div');
      rankEl.className = 'podium__rank';
      rankEl.textContent = String(rank);

      const starsEl = document.createElement('div');
      starsEl.className = 'podium__stars';
      starsEl.textContent = strings.podiumStars.replace(
        '{stars}',
        numberFormat.format(row.total_stars || 0),
      );

      const fansEl = document.createElement('div');
      fansEl.className = 'podium__fans';
      fansEl.textContent = strings.podiumFans.replace(
        '{fans}',
        numberFormat.format(row.supporter_count || 0),
      );

      pedestal.append(rankEl, starsEl, fansEl);
      col.append(pedestal);
    }

    podium.append(col);
  }

  return { podium, summary: summaryParts.join(' ') };
}

function makeRowMedal(creator, code) {
  const frame = document.createElement('div');
  frame.className = 'gold-frame standings__row-medal';

  const inner = document.createElement('div');
  inner.className = 'standings__row-medal-inner';

  const initials = creator ? initialsOf(creator.name) : initialsOfCode(code);

  const photoSrc = creator ? creatorPhotoSrc(creator) : null;

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'standings__row-medal-img';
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

function buildList(state) {
  const rows = knownRows(state).filter(
    (row) => row.rank !== 1 && row.rank !== 2 && row.rank !== 3,
  );
  const playerCode = state.player?.creator_code;

  const list = document.createElement('ol');
  list.className = 'standings__list';

  for (const row of rows) {
    const creator = findCreator(state, row.creator_code);
    const name = creator ? creator.name : row.creator_code;
    const isYou = row.creator_code === playerCode;

    const item = document.createElement('li');
    item.className = 'standings__row';
    if (isYou) item.classList.add('standings__row--you');

    const rank = document.createElement('span');
    rank.className = 'standings__row-rank';
    rank.textContent = row.rank != null ? String(row.rank) : strings.rankDash;

    const info = document.createElement('div');
    info.className = 'standings__row-info';

    const nameWrap = document.createElement('div');
    nameWrap.className = 'standings__row-name';
    nameWrap.append(document.createTextNode(name));
    if (isYou) {
      const you = document.createElement('span');
      you.className = 'standings__row-you';
      you.textContent = strings.youTag;
      nameWrap.append(you);
    }

    const metaText =
      row.rank != null
        ? `${numberFormat.format(row.supporter_count || 0)} ${strings.supportersWord}`
        : strings.notRanked;
    const meta = document.createElement('div');
    meta.className = 'standings__row-meta';
    meta.textContent = metaText;

    info.append(nameWrap, meta);

    const stars = document.createElement('span');
    stars.className = 'gold-text standings__row-stars';
    stars.textContent = numberFormat.format(row.total_stars || 0);

    item.append(rank, makeRowMedal(creator, row.creator_code), info, stars);

    const rankText = row.rank != null ? `${strings.rank} ${row.rank}` : strings.notRanked;
    const ariaMeta =
      row.rank != null
        ? `${numberFormat.format(row.supporter_count || 0)} ${strings.supportersWord}`
        : strings.notRanked;
    item.setAttribute(
      'aria-label',
      `${rankText}, ${name}, ${ariaMeta}, ${numberFormat.format(row.total_stars || 0)} ${strings.starsWord}.`,
    );

    list.append(item);
  }

  return list;
}

function buildRefresh() {
  const head = document.createElement('div');
  head.className = 'standings__list-head';

  const label = document.createElement('div');
  label.className = 'standings__list-label';
  label.textContent = strings.theChasers;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-outline standings__refresh';
  button.setAttribute('aria-busy', 'false');

  const icon = document.createElementNS(SVG_NS, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '2');
  icon.setAttribute('aria-hidden', 'true');
  icon.classList.add('standings__refresh-icon');
  const arc = document.createElementNS(SVG_NS, 'path');
  arc.setAttribute('d', 'M20 11a8 8 0 1 0-2.3 5.7');
  const arrow = document.createElementNS(SVG_NS, 'path');
  arrow.setAttribute('d', 'M20 4v7h-7');
  icon.append(arc, arrow);

  const text = document.createElement('span');
  text.className = 'standings__refresh-label';
  text.textContent = strings.refresh;

  button.append(icon, text);
  button.addEventListener('click', () => refresh());

  head.append(label, button);

  const status = document.createElement('div');
  status.className = 'standings__status';
  status.setAttribute('aria-live', 'polite');

  return { head, button, icon, label: text, status };
}

function setLoading(loading) {
  if (!ui) return;
  refreshLoading = loading;
  ui.button.disabled = loading || offline;
  ui.button.setAttribute('aria-busy', String(loading));
  ui.button.classList.toggle('is-spinning', loading);
  ui.label.textContent = loading ? strings.refreshing : strings.refresh;
}

function startCooldown() {
  if (!ui) return;
  const end = Date.now() + COOLDOWN_MS;
  cooldownActive = true;
  ui.button.disabled = true;
  ui.button.setAttribute('aria-busy', 'false');
  ui.button.classList.remove('is-spinning');

  clearInterval(cooldownTimer);
  const tick = () => {
    const remaining = Math.ceil((end - Date.now()) / 1000);
    if (remaining <= 0) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
      cooldownActive = false;
      ui.button.disabled = offline;
      ui.label.textContent = strings.refresh;
      return;
    }
    ui.label.textContent = `${strings.wait} ${remaining}s`;
  };
  tick();
  cooldownTimer = setInterval(tick, 1000);
}

function showUpdatedNow() {
  if (!ui) return;
  lastUpdatedAt = new Date();
  ui.status.textContent = strings.updatedJustNow;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    if (!ui) return;
    const time = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(lastUpdatedAt);
    ui.status.textContent = strings.updatedAt.replace('{time}', time);
  }, UPDATED_AT_DELAY_MS);
}

function showError() {
  if (!ui) return;
  ui.status.textContent = strings.networkError;
}

async function refresh() {
  if (!currentState || !ui || ui.button.disabled) return;

  setLoading(true);
  const [standingsRes, playerRes] = await Promise.all([getStandings(), getPlayer()]);

  const ok =
    standingsRes &&
    standingsRes.status === 200 &&
    playerRes &&
    playerRes.status === 200 &&
    standingsRes.body &&
    playerRes.body;

  if (ok) {
    currentState.standings = standingsRes.body.standings || [];
    currentState.player = playerRes.body;
    currentState.view = viewFromPlayerBody(playerRes.body);
    renderPanel(currentState);
    render(currentState);
    renderRewards(currentState);
    setupMotion();
    showUpdatedNow();
  } else {
    showError();
  }

  setLoading(false);
  startCooldown();
}

function cleanup() {
  if (sectionObserver) {
    sectionObserver.disconnect();
    sectionObserver = null;
  }
  clearInterval(cooldownTimer);
  cooldownTimer = null;
  clearTimeout(statusTimer);
  statusTimer = null;
  refreshLoading = false;
  cooldownActive = false;
  ui = null;
}

/**
 * Renders the standings (supporter view only).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('standings');
  if (!section) return;

  placeStandings(state);
  currentState = state;
  cleanup();
  section.textContent = '';

  if (state.view !== 'supporter') {
    section.hidden = true;
    section.className = '';
    return;
  }

  section.hidden = false;
  section.className = 'standings';

  const phase = eventPhase(state.event);
  const ended = phase === 'after';

  const head = document.createElement('div');
  head.className = 'standings__head';

  const trophy = document.createElement('img');
  trophy.className = 'standings__trophy';
  trophy.src = 'assets/trophy.webp';
  trophy.alt = '';
  trophy.width = 48;
  trophy.height = 48;

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow standings__eyebrow';
  eyebrow.textContent = ended ? strings.finalEyebrow : strings.standingsEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title standings__title';
  title.textContent = ended ? strings.finalTitle : strings.standingsTitle;

  const sub = document.createElement('p');
  sub.className = 'standings__sub';
  sub.textContent = strings.standingsSub;

  head.append(trophy, eyebrow, title, sub);
  section.append(head);

  const rows = knownRows(state);
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'standings__empty';
    empty.textContent = strings.standingsEmpty;
    section.append(empty);
    return;
  }

  const { podium, summary } = buildPodium(state);

  const summaryEl = document.createElement('p');
  summaryEl.className = 'visually-hidden';
  summaryEl.textContent = summary;

  section.append(podium, summaryEl);

  const refreshUi = buildRefresh();
  ui = {
    button: refreshUi.button,
    icon: refreshUi.icon,
    label: refreshUi.label,
    status: refreshUi.status,
  };
  if (offline) ui.button.disabled = true;

  section.append(refreshUi.head, refreshUi.status, buildList(state));

  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          section.classList.add('standings--shown');
          sectionObserver.disconnect();
          sectionObserver = null;
        }
      }
    },
    { threshold: 0.2 },
  );
  sectionObserver.observe(section);
}

/**
 * Shows the network error under the standings refresh button (keeps current data).
 */
export function showNetworkError() {
  if (ui) ui.status.textContent = strings.networkError;
}

/**
 * Renders a network error with a Retry button when standings fail to load.
 * @param {() => void} onRetry Retry callback.
 */
export function renderLoadError(onRetry) {
  const section = document.getElementById('standings');
  if (!section) return;

  cleanup();
  section.textContent = '';
  section.hidden = false;
  section.className = 'standings';

  const message = document.createElement('p');
  message.className = 'standings__empty';
  message.textContent = strings.networkError;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-outline';
  button.textContent = strings.retry;
  button.addEventListener('click', onRetry);

  section.append(message, button);
}

window.addEventListener('offline', () => {
  offline = true;
  if (ui) ui.button.disabled = true;
});

window.addEventListener('online', () => {
  offline = false;
  if (ui && !refreshLoading && !cooldownActive) ui.button.disabled = false;
});
