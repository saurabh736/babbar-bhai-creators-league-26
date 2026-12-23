import { MODE } from './config.js';

const waitMs = 600;
const dayMs = 24 * 60 * 60 * 1000;
const tokenKey = 'cl_token';
// The real event window in IST. The active mock scenarios report these dates so mock mode
// shows the same 23 to 31 December as production. prestart and ended stay relative.
const EVENT_START = '2026-12-23T00:00:00+05:30';
const EVENT_END = '2026-12-31T23:59:00+05:30';

let postCount = 0;
let supportedCreatorCode = null;

function getParam(name, fallback) {
  const value = new URLSearchParams(window.location.search).get(name);
  return value || fallback;
}

function getMode() {
  return getParam('get', '');
}

function delay() {
  const ms = getMode() === 'slow' ? 4000 : waitMs;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function failsGet(kind) {
  const mode = getMode();
  if (mode === 'network') return true;
  if (mode === `${kind}_fail`) return true;
  return false;
}

function currentScenario() {
  return getParam('mock', 'public');
}

// Mock-only token plumbing: mirror the real API, where players from the game arrive with a token.
function syncMockToken() {
  const scenario = currentScenario();
  const compact =
    scenario === 'nocreator' ||
    scenario === 'prestart' ||
    scenario === 'supporter' ||
    (scenario === 'ended' && getParam('creator', null) !== null);

  let stored = null;
  try {
    stored = sessionStorage.getItem(tokenKey);
    if (scenario === 'expired') {
      sessionStorage.setItem(tokenKey, 'mock-expired');
    } else if (compact) {
      sessionStorage.setItem(tokenKey, 'mock-player');
    } else if (stored && stored.startsWith('mock-')) {
      // Anonymous scenarios drop a token left over from another mock scenario.
      sessionStorage.removeItem(tokenKey);
    }
  } catch {
    // ignore storage errors in the mock
  }
}

if (MODE === 'mock') syncMockToken();

function currentPostResult() {
  return getParam('post', 'ok');
}

function currentCreator() {
  return getParam('creator', 'MURLI');
}

function isSupporterScenario(scenario) {
  if (scenario === 'supporter') return true;
  return scenario === 'ended' && getParam('creator', null) !== null;
}

function eventDatesForScenario(scenario) {
  const now = Date.now();
  if (scenario === 'prestart') {
    return {
      start: new Date(now + 2 * dayMs).toISOString(),
      end: new Date(now + 12 * dayMs).toISOString(),
    };
  }
  if (scenario === 'ended') {
    return {
      start: new Date(now - 12 * dayMs).toISOString(),
      end: new Date(now - 1 * dayMs).toISOString(),
    };
  }
  if (scenario === 'noend') {
    return {
      start: new Date(now - 1 * dayMs).toISOString(),
      end: null,
    };
  }
  if (scenario === 'nostart') {
    return { start: null, end: null };
  }
  return { start: EVENT_START, end: EVENT_END };
}

// Mock standings use the real creator codes from data/creators.json so each row maps back to a
// creator (and its photo). The last row is deliberately unknown: the page must skip it quietly.
const supporterStandings = [
  { creator_code: 'DESIAI', total_stars: 1410, supporter_count: 112, rank: 1 },
  { creator_code: 'MURLI', total_stars: 1240, supporter_count: 96, rank: 2 },
  { creator_code: 'MEMON', total_stars: 1195, supporter_count: 88, rank: 3 },
  { creator_code: 'MASS', total_stars: 1110, supporter_count: 90, rank: 4 },
  { creator_code: 'BHASKAR', total_stars: 1110, supporter_count: 84, rank: 5 },
  { creator_code: 'TARANG', total_stars: 980, supporter_count: 70, rank: 6 },
  { creator_code: 'BAPPA', total_stars: 0, supporter_count: 0, rank: null },
  { creator_code: 'RAHIL', total_stars: 0, supporter_count: 0, rank: null },
  { creator_code: 'UNKNOWN-CODE', total_stars: 0, supporter_count: 0, rank: null },
];

function playerBodyForScenario(scenario) {
  if (scenario === 'expired') return { success: true, from_game: false };
  if (supportedCreatorCode) {
    return {
      success: true,
      from_game: true,
      team_name: 'Mumbai Mavericks',
      short_id: 'HW7K2P',
      stars_contributed: 18,
      creator_code: supportedCreatorCode,
    };
  }
  if (scenario === 'nocreator' || scenario === 'prestart') {
    return {
      success: true,
      from_game: true,
      team_name: 'Mumbai Mavericks',
      short_id: 'HW7K2P',
      stars_contributed: 12,
      creator_code: null,
    };
  }
  if (isSupporterScenario(scenario)) {
    return {
      success: true,
      from_game: true,
      team_name: 'Mumbai Mavericks',
      short_id: 'HW7K2P',
      stars_contributed: 18,
      creator_code: currentCreator(),
    };
  }
  return { success: true, from_game: false };
}

function standingsBodyForScenario(scenario) {
  if (scenario === 'expired') {
    return { success: true, from_game: false, supporting: false, standings: [] };
  }
  if (supportedCreatorCode) {
    return {
      success: true,
      from_game: true,
      supporting: true,
      standings: supporterStandings.map((row) => ({ ...row })),
    };
  }
  if (scenario === 'nocreator') {
    return { success: true, from_game: true, supporting: false, standings: [] };
  }
  if (isSupporterScenario(scenario)) {
    return {
      success: true,
      from_game: true,
      supporting: true,
      standings: supporterStandings.map((row) => ({ ...row })),
    };
  }
  return { success: true, from_game: false, supporting: false, standings: [] };
}

/**
 * Returns a mock GET /event response for the current ?mock= scenario.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function mockGetEvent() {
  await delay();
  if (failsGet('event')) return { status: 0, body: null };
  const scenario = currentScenario();
  if (scenario === 'noevent') {
    return { status: 404, body: { success: false, message: 'Event not configured' } };
  }
  const { start, end } = eventDatesForScenario(scenario);
  return {
    status: 200,
    body: { success: true, event_start: start, event_end: end },
  };
}

/**
 * Returns a mock GET /player response for the current ?mock= scenario.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function mockGetPlayer() {
  await delay();
  if (failsGet('player')) return { status: 0, body: null };
  return { status: 200, body: playerBodyForScenario(currentScenario()) };
}

/**
 * Returns a mock GET /standings response for the current ?mock= scenario.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function mockGetStandings() {
  await delay();
  if (failsGet('standings')) return { status: 0, body: null };
  return { status: 200, body: standingsBodyForScenario(currentScenario()) };
}

/**
 * Returns a mock POST /support response for the current ?post= result.
 * @param {string} code Creator code sent in the request body.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function mockPostSupport(code) {
  await delay();
  postCount += 1;
  const result = currentPostResult();

  if (result === 'ok') supportedCreatorCode = code || 'MURLI';
  if (result === 'already') supportedCreatorCode = 'MEMON';

  switch (result) {
    case 'already':
      return {
        status: 409,
        body: { success: false, status: 'already_supporting', creator_code: 'MEMON' },
      };
    case 'invalid_code':
      return { status: 400, body: { success: false, status: 'invalid_code' } };
    case 'code_not_found':
      return { status: 400, body: { success: false, status: 'code_not_found' } };
    case 'not_in_league':
      return { status: 400, body: { success: false, status: 'not_in_league' } };
    case 'code_inactive':
      return { status: 400, body: { success: false, status: 'code_inactive' } };
    case 'code_not_started':
      return { status: 400, body: { success: false, status: 'code_not_started' } };
    case 'code_expired':
      return { status: 400, body: { success: false, status: 'code_expired' } };
    case 'event_not_active':
      return { status: 400, body: { success: false, status: 'event_not_active' } };
    case '401':
      return { status: 401, body: { success: false, status: 'unauthorized' } };
    case '429':
      return { status: 429, body: { success: false, status: 'rate_limited' } };
    case 'network':
      return { status: 0, body: null };
    case 'server500':
      return { status: 500, body: { success: false, status: 'server_error' } };
    case 'ok':
    default:
      return {
        status: 200,
        body: { success: true, status: 'supported', creator_code: code || 'MURLI' },
      };
  }
}

/**
 * Returns how many times the mock POST /support has been called this load.
 * @returns {number}
 */
export function getMockPostCount() {
  return postCount;
}
