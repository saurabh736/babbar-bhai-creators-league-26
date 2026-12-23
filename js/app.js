import { MODE } from './config.js';
import strings from './strings.js';
import { getEvent, getPlayer, getStandings } from './api.js';
import { getToken, clearToken } from './token.js';
import { state } from './state.js';
import { render as renderHeader } from './sections/header.js';
import { render as renderHero } from './sections/hero.js';
import { render as renderCountdown } from './sections/countdown.js';
import { render as renderFaces } from './sections/faces.js';
import { render as renderTicker } from './sections/ticker.js';
import { render as renderInvite } from './sections/invite.js';
import { render as renderBonus } from './sections/bonus.js';
import { render as renderHow } from './sections/how.js';
import { render as renderLegend } from './sections/legend.js';
import { render as renderVideos } from './sections/videos.js';
import { render as renderFaqs } from './sections/faqs.js';
import { render as renderDrops } from './sections/drops.js';
import { render as renderFooter } from './sections/footer.js';
import { render as renderCreators } from './sections/creators.js';
import { render as renderPanel } from './sections/panel.js';
import { render as renderStandings, renderLoadError } from './sections/standings.js';
import { render as renderRewards } from './sections/rewards.js';
import { setupMotion } from './motion.js';
import './sections/confirm.js';

// Captured at startup, after token.js read ?token= and mock.js synced its test token.
let hadTokenAtLoad = false;

const mockScenarios = [
  'public',
  'nocreator',
  'supporter',
  'prestart',
  'ended',
  'expired',
  'noend',
  'nostart',
  'noevent',
];

const postResults = [
  'ok',
  'already',
  'invalid_code',
  'code_not_found',
  'not_in_league',
  'code_inactive',
  'code_not_started',
  'code_expired',
  'event_not_active',
  '401',
  '429',
  'network',
  'server500',
];

function viewFromPlayer(playerRes) {
  const body = playerRes && playerRes.body;
  if (!playerRes || playerRes.status !== 200 || !body || body.success !== true) {
    return 'public';
  }
  if (!body.from_game) return 'public';
  return body.creator_code ? 'supporter' : 'nocreator';
}

function eventFromResponse(eventRes) {
  const body = eventRes && eventRes.body;
  if (!eventRes || eventRes.status !== 200 || !body || body.success !== true) return null;
  if (!body.event_start) return null;
  return { start: body.event_start, end: body.event_end || null };
}

function shuffle(items) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Real mode (and the built dist) lists only creators with a code, because a pick needs one.
// Mock mode gives the rest a placeholder code so the full list and the pick flow can be tested.
function applyCreatorCodes(creators) {
  if (MODE === 'mock') {
    return creators.map((creator) =>
      creator.code ? creator : { ...creator, code: `MOCK-${creator.slug}` },
    );
  }
  return creators.filter((creator) => Boolean(creator.code));
}

async function loadCreators() {
  try {
    const response = await fetch('data/creators.json');
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? applyCreatorCodes(data) : [];
  } catch {
    return [];
  }
}

function buildUrlWithParams(updates) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
}

function renderTestSwitcher() {
  if (MODE !== 'mock') return;

  const bar = document.createElement('nav');
  bar.id = 'test-switcher';
  bar.className = 'test-switcher';
  bar.setAttribute('aria-label', 'Mock test switcher');

  const params = new URLSearchParams(window.location.search);
  const activeScenario = params.get('mock') || 'public';

  for (const scenario of mockScenarios) {
    const link = document.createElement('a');
    link.href = buildUrlWithParams({ mock: scenario });
    link.textContent = scenario;
    link.classList.add('test-switcher-link');
    if (scenario === activeScenario) link.classList.add('is-active');
    bar.appendChild(link);
  }

  const select = document.createElement('select');
  select.className = 'test-switcher-select';
  select.setAttribute('aria-label', 'POST result');
  const activePost = params.get('post') || 'ok';

  for (const result of postResults) {
    const option = document.createElement('option');
    option.value = result;
    option.textContent = `post=${result}`;
    if (result === activePost) option.selected = true;
    select.appendChild(option);
  }

  select.addEventListener('change', () => {
    window.location.href = buildUrlWithParams({ post: select.value });
  });

  bar.appendChild(select);
  document.body.appendChild(bar);
}

const sectionRenders = [
  renderHeader,
  renderHero,
  renderCountdown,
  renderFaces,
  renderTicker,
  renderInvite,
  renderPanel,
  renderBonus,
  renderStandings,
  renderHow,
  renderLegend,
  renderVideos,
  renderFaqs,
  renderDrops,
  renderFooter,
  renderCreators,
  renderRewards,
];

let noticeEl = null;
let offlineBannerEl = null;

function renderAll(stateArg, options = {}) {
  const { skipInvite = false } = options;
  for (const renderSection of sectionRenders) {
    if (skipInvite && renderSection === renderInvite) continue;
    try {
      renderSection(stateArg);
    } catch (error) {
      console.error('Render failed', error);
    }
  }
  if (skipInvite) {
    const invite = document.getElementById('invite');
    if (invite) invite.hidden = true;
  }
}

function showSkeleton(id, heightClass) {
  const section = document.getElementById(id);
  if (!section) return;
  section.hidden = false;
  section.textContent = '';
  const block = document.createElement('div');
  block.className = `skeleton ${heightClass}`;
  section.append(block);
}

function renderStatic() {
  // Players from the game arrive with a token and see the compact hero; render it
  // straight away so the view does not jump when GET /player answers.
  state.view = getToken() ? 'nocreator' : 'public';
  for (const renderSection of sectionRenders) {
    if (renderSection === renderPanel) {
      showSkeleton('panel', 'skeleton--panel');
      continue;
    }
    if (renderSection === renderCreators) {
      showSkeleton('creators', 'skeleton--creators');
      continue;
    }
    if (renderSection === renderStandings) {
      showSkeleton('standings', 'skeleton--standings');
      continue;
    }
    try {
      renderSection(state);
    } catch (error) {
      console.error('Static render failed', error);
    }
  }
}

function showNotice(text, onRetry) {
  noticeEl?.remove();
  noticeEl = null;

  noticeEl = document.createElement('div');
  noticeEl.className = 'notice notice--gold';

  const label = document.createElement('span');
  label.textContent = text;
  noticeEl.append(label);

  if (onRetry) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'notice__retry';
    button.textContent = strings.retry;
    button.addEventListener('click', onRetry);
    noticeEl.append(button);
  }

  document.body.prepend(noticeEl);
}

function removeNotice() {
  noticeEl?.remove();
  noticeEl = null;
}

function syncOfflineBanner() {
  if (!navigator.onLine && !offlineBannerEl) {
    offlineBannerEl = document.createElement('div');
    offlineBannerEl.className = 'offline-banner';
    offlineBannerEl.textContent = strings.offline;
    document.body.prepend(offlineBannerEl);
  } else if (navigator.onLine && offlineBannerEl) {
    offlineBannerEl.remove();
    offlineBannerEl = null;
  }
}

function applyApiResults(eventRes, playerRes, standingsRes) {
  state.view = viewFromPlayer(playerRes);
  state.event = eventFromResponse(eventRes);
  state.player = playerRes && playerRes.status === 200 ? playerRes.body : null;
  state.standings =
    standingsRes && standingsRes.status === 200 && standingsRes.body
      ? standingsRes.body.standings || []
      : [];
}

function afterLoad(eventRes, playerRes, standingsRes) {
  const event = eventFromResponse(eventRes);
  const player = playerRes && playerRes.status === 200 ? playerRes.body : null;
  const playerFailed = !playerRes || playerRes.status !== 200;
  const standingsOk = standingsRes && standingsRes.status === 200 && standingsRes.body;

  if (hadTokenAtLoad && player && player.success === true && player.from_game === false) {
    clearToken();
    state.view = 'public';
    state.event = event;
    state.player = null;
    state.standings = [];
    renderAll(state);
    showNotice(strings.expiredNotice);
    setupMotion();
    return;
  }

  if (playerFailed && getToken()) {
    state.view = 'public';
    state.event = event;
    state.player = null;
    state.standings = [];
    renderAll(state, { skipInvite: true });
    showNotice(strings.playerFailNotice, retryAll);
    setupMotion();
    return;
  }

  if (!event && playerFailed && !standingsOk) {
    state.view = 'public';
    state.event = null;
    state.player = null;
    state.standings = [];
    renderAll(state);
    showNotice(strings.connectingBanner, retryAll);
    setupMotion();
    return;
  }

  applyApiResults(eventRes, playerRes, standingsRes);

  if (state.view === 'supporter' && !standingsOk) {
    renderAll(state, { skipInvite: true });
    renderLoadError(retryAll);
    removeNotice();
    setupMotion();
    return;
  }

  renderAll(state);
  removeNotice();
  setupMotion();
}

async function retryAll() {
  const [eventRes, playerRes, standingsRes] = await Promise.all([
    getEvent(),
    getPlayer(),
    getStandings(),
  ]);
  afterLoad(eventRes, playerRes, standingsRes);
}

async function refreshQuietly() {
  const [playerRes, standingsRes] = await Promise.all([getPlayer(), getStandings()]);
  if (viewFromPlayer(playerRes) !== state.view) return;

  if (playerRes && playerRes.status === 200) state.player = playerRes.body;
  if (standingsRes && standingsRes.status === 200 && standingsRes.body) {
    state.standings = standingsRes.body.standings || [];
  }
  renderPanel(state);
  renderStandings(state);
  renderRewards(state);
}

async function fetchInitial() {
  const [eventRes, playerRes, standingsRes] = await Promise.all([
    getEvent(),
    getPlayer(),
    getStandings(),
  ]);
  const creators = await loadCreators();
  state.creators = shuffle(creators);
  afterLoad(eventRes, playerRes, standingsRes);
}

let hiddenAt = null;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
  } else if (hiddenAt) {
    const elapsed = Date.now() - hiddenAt;
    hiddenAt = null;
    if (elapsed > 5 * 60 * 1000) refreshQuietly();
  }
});

window.addEventListener('offline', syncOfflineBanner);
window.addEventListener('online', () => {
  syncOfflineBanner();
  retryAll();
});

function setupPortraitGate() {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const main = document.querySelector('main');

  const overlay = document.createElement('dialog');
  overlay.className = 'portrait-overlay';

  const inner = document.createElement('div');
  inner.className = 'portrait-overlay__inner';

  const icon = document.createElementNS(SVG_NS, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '1.8');
  icon.setAttribute('stroke-linecap', 'round');
  icon.setAttribute('stroke-linejoin', 'round');
  icon.classList.add('portrait-overlay__icon');
  icon.setAttribute('aria-hidden', 'true');
  const phoneRect = document.createElementNS(SVG_NS, 'rect');
  phoneRect.setAttribute('x', '9.5');
  phoneRect.setAttribute('y', '3');
  phoneRect.setAttribute('width', '5');
  phoneRect.setAttribute('height', '18');
  phoneRect.setAttribute('rx', '1.5');
  const home = document.createElementNS(SVG_NS, 'line');
  home.setAttribute('x1', '11');
  home.setAttribute('y1', '18.5');
  home.setAttribute('x2', '13');
  home.setAttribute('y2', '18.5');
  const arc = document.createElementNS(SVG_NS, 'path');
  arc.setAttribute('d', 'M3 12a9 9 0 0 1 15.2-6.6');
  const arrow = document.createElementNS(SVG_NS, 'polyline');
  arrow.setAttribute('points', '18.75 2.4 18.75 6.4 14.75 6.4');
  icon.append(phoneRect, home, arc, arrow);
  inner.append(icon);

  const title = document.createElement('p');
  title.className = 'portrait-overlay__title';
  title.textContent = strings.turnPhone;

  const sub = document.createElement('p');
  sub.className = 'portrait-overlay__sub';
  sub.textContent = strings.turnPhoneSub;

  inner.append(title, sub);
  overlay.append(inner);
  overlay.addEventListener('cancel', (event) => event.preventDefault());
  document.body.append(overlay);

  const mq = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
  const apply = () => {
    if (mq.matches) {
      if (main) main.setAttribute('aria-hidden', 'true');
      if (!overlay.open) overlay.showModal();
    } else {
      if (main) main.removeAttribute('aria-hidden');
      if (overlay.open) overlay.close();
    }
  };
  mq.addEventListener('change', apply);
  apply();
}

async function init() {
  // Mock mode is local-only; load the mock module first so its token sync runs
  // before the startup token is captured.
  if (MODE === 'mock') await import('./mock.js');
  hadTokenAtLoad = Boolean(getToken());
  renderTestSwitcher();
  syncOfflineBanner();
  setupPortraitGate();
  renderStatic();
  fetchInitial();
}

init();
