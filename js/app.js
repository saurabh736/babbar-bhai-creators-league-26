import { MODE } from './config.js';
import strings from './strings.js';
import { getEvent, getPlayer, getStandings } from './api.js';
import { getToken, clearToken } from './token.js';
import { state } from './state.js';
import { render as renderHeader } from './sections/header.js';
import { render as renderHero } from './sections/hero.js';
import { render as renderCountdown } from './sections/countdown.js';
import { render as renderTicker } from './sections/ticker.js';
import { render as renderInvite } from './sections/invite.js';
import { render as renderBonus } from './sections/bonus.js';
import { render as renderHow } from './sections/how.js';
import { render as renderLegend } from './sections/legend.js';
import { render as renderFaqs } from './sections/faqs.js';
import { render as renderFooter } from './sections/footer.js';
import { render as renderCreators } from './sections/creators.js';
import { render as renderPanel } from './sections/panel.js';
import { render as renderStandings, renderLoadError } from './sections/standings.js';
import { render as renderRewards } from './sections/rewards.js';
import { setupMotion } from './motion.js';
import './sections/confirm.js';

// Captured at load, after token.js has read ?token= and stored it.
const hadTokenAtLoad = Boolean(getToken());

const mockScenarios = [
  'public',
  'nocreator',
  'supporter',
  'prestart',
  'ended',
  'expired',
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
  if (!body.event_start || !body.event_end) return null;
  return { start: body.event_start, end: body.event_end };
}

function shuffle(items) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function loadCreators() {
  try {
    const response = await fetch('data/creators.json');
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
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
  renderTicker,
  renderInvite,
  renderPanel,
  renderBonus,
  renderStandings,
  renderHow,
  renderLegend,
  renderFaqs,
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

function init() {
  renderTestSwitcher();
  syncOfflineBanner();
  renderStatic();
  fetchInitial();
}

init();
