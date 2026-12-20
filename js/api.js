import { MODE, API_BASE } from './config.js';
import { getToken } from './token.js';
import { mockGetEvent, mockGetPlayer, mockGetStandings, mockPostSupport } from './mock.js';

const timeoutMs = 15000;

function endpoint(path) {
  return `${API_BASE}/events/babbar${path}`;
}

async function request(method, path, { auth = true, body } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = { Accept: 'application/json' };

    if (auth) {
      const token = getToken();
      if (token) headers['x-auth-token'] = token;
    }

    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(endpoint(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let parsed = null;
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }

    return { status: response.status, body: parsed };
  } catch {
    return { status: 0, body: null };
  } finally {
    clearTimeout(timer);
  }
}

async function mockCall(fn) {
  try {
    return await fn();
  } catch {
    return { status: 0, body: null };
  }
}

/**
 * Fetches the event start and end times.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function getEvent() {
  if (MODE === 'mock') return mockCall(() => mockGetEvent());
  return request('GET', '/event', { auth: false });
}

/**
 * Fetches the current player's team, stars and creator.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function getPlayer() {
  if (MODE === 'mock') return mockCall(() => mockGetPlayer());
  return request('GET', '/player', { auth: true });
}

/**
 * Fetches the standings in server order.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function getStandings() {
  if (MODE === 'mock') return mockCall(() => mockGetStandings());
  return request('GET', '/standings', { auth: true });
}

/**
 * Sends a request to support a creator.
 * @param {string} code Creator code.
 * @returns {Promise<{status: number, body: any}>}
 */
export async function postSupport(code) {
  if (MODE === 'mock') return mockCall(() => mockPostSupport(code));
  return request('POST', '/support', { auth: true, body: { code } });
}
