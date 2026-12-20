const storageKey = 'cl_token';
let memoryToken = null;

function readTokenFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  if (!token) return;

  memoryToken = token;
  try {
    sessionStorage.setItem(storageKey, token);
  } catch {
    // sessionStorage unavailable: keep the in-memory copy only.
  }

  params.delete('token');
  const query = params.toString();
  const search = query ? `?${query}` : '';
  const cleanUrl = `${window.location.pathname}${search}${window.location.hash}`;
  try {
    history.replaceState(null, '', cleanUrl);
  } catch {
    // ignore history errors; token was still read and removed from params
  }
}

readTokenFromUrl();

/**
 * Returns the stored session token, or null when there is none.
 * @returns {string | null}
 */
export function getToken() {
  try {
    const stored = sessionStorage.getItem(storageKey);
    if (stored) return stored;
  } catch {
    // fall through to memory
  }
  return memoryToken;
}

/**
 * Removes the stored session token.
 */
export function clearToken() {
  memoryToken = null;
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    // ignore
  }
}
