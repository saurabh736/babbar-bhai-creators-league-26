import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RESULTS = [];

const TOKEN_NAMES = [
  'TOKEN_NEW',
  'TOKEN_LINKED',
  'TOKEN_OLD',
  'TOKEN_STARS',
  'TOKEN_RACE',
  'TOKEN_RATE',
  'TOKEN_EXPIRED',
  'TOKEN_TAMPERED',
];

const CODE_NAMES = [
  'CODE_LEAGUE_1',
  'CODE_LEAGUE_2',
  'CODE_PLAIN',
  'CODE_INACTIVE',
  'CODE_NOT_STARTED',
  'CODE_EXPIRED',
  'CODE_MISSING',
];

let env = {};
let API_TARGET = 'https://staging.hitwicketsuperstars.com';
let ALLOW_WRITES = false;

function loadEnv() {
  try {
    const text = fs.readFileSync(path.join(ROOT, 'local', '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (key) env[key] = value;
    }
  } catch {
    // local/.env not present; variables stay missing.
  }
}

function value(name) {
  const v = env[name];
  return typeof v === 'string' && v.length > 0 && v !== 'REPLACE_ME' ? v : undefined;
}

function mask(text) {
  let s = typeof text === 'string' ? text : JSON.stringify(text);
  for (const name of TOKEN_NAMES) {
    const token = value(name);
    if (token) s = s.split(token).join(`<${name}>`);
  }
  return s;
}

async function api(method, pathname, { tokenName, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (tokenName) {
    const token = value(tokenName);
    if (token) headers['x-auth-token'] = token;
  }
  const res = await fetch(`${API_TARGET}/events/babbar${pathname}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  let parsed = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }
  return { status: res.status, body: parsed };
}

function record(id, endpoint, testCase, expected, actual, result, { blocker = false, status, body } = {}) {
  const row = {
    id,
    endpoint,
    testCase,
    expected,
    actual,
    result,
    blocker: blocker ? 'yes' : '',
  };
  if (result === 'FAIL' && status !== undefined) {
    row.status = String(status);
    row.body = mask(body);
  }
  RESULTS.push(row);
  console.log(`${id} ${result}: ${testCase}`);
}

function recordInfo(id, endpoint, testCase, message) {
  record(id, endpoint, testCase, '', message, 'INFO');
}

function missing(names) {
  return names.filter((name) => value(name) === undefined);
}

function extraFields(body, required) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return [];
  return Object.keys(body).filter((key) => !required.includes(key));
}

function reportExtras(id, endpoint, body, required) {
  const extras = extraFields(body, required);
  if (extras.length) recordInfo(id, endpoint, 'shape', `extra fields: ${extras.join(', ')}`);
}

// ---------------------------------------------------------------------------
// Read-only tests (always run)
// ---------------------------------------------------------------------------

async function testE1() {
  const endpoint = 'GET /event';
  const { status, body } = await api('GET', '/event');
  const problems = [];
  let actual = `status ${status}`;
  if (status !== 200) problems.push('expected status 200');
  if (body && typeof body === 'object') {
    actual += `, success=${body.success}`;
    if (body.success !== true) problems.push('success is not true');
    const start = body.event_start;
    const end = body.event_end;
    const startOk = typeof start === 'string' && !Number.isNaN(Date.parse(start));
    const endOk = typeof end === 'string' && !Number.isNaN(Date.parse(end));
    if (!startOk) problems.push('event_start is not a valid ISO date-time');
    if (!endOk) problems.push(end === null || end === undefined ? 'event_end is null on the server' : 'event_end is not a valid ISO date-time');
    if (startOk && endOk && Date.parse(start) >= Date.parse(end)) {
      problems.push('event_start is not before event_end');
    }
  } else {
    problems.push('missing body');
  }
  record('E1', endpoint, 'event config', '200, success true, valid ISO dates, start < end', problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { status, body });
  reportExtras('E1', endpoint, body, ['success', 'event_start', 'event_end']);
}

async function testPlayer(tokenName, id, testCase) {
  const endpoint = 'GET /player';
  const { status, body } = await api('GET', '/player', { tokenName });
  const problems = [];
  let actual = `status ${status}`;
  if (status !== 200) problems.push('expected status 200 (never 401)');
  if (body && typeof body === 'object') {
    actual += `, success=${body.success}, from_game=${body.from_game}`;
    if (body.success !== true) problems.push('success is not true');
    if (body.from_game !== false) problems.push('from_game is not false');
    const playerFields = ['team_name', 'short_id', 'stars_contributed', 'creator_code'];
    const present = playerFields.filter((key) => key in body);
    if (present.length) problems.push(`unexpected player fields present: ${present.join(', ')}`);
  } else {
    problems.push('missing body');
  }
  record(id, endpoint, testCase, '200, success true, from_game false, no player fields', problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { status, body });
  reportExtras(id, endpoint, body, ['success', 'from_game']);
}

async function testPlayerStars() {
  const endpoint = 'GET /player';
  const { status, body } = await api('GET', '/player', { tokenName: 'TOKEN_STARS' });
  const problems = [];
  let actual = `status ${status}`;
  if (status !== 200) problems.push('expected status 200');
  if (body && typeof body === 'object') {
    actual += `, from_game=${body.from_game}, stars=${body.stars_contributed}, creator=${body.creator_code}`;
    if (body.success !== true) problems.push('success is not true');
    if (body.from_game !== true) problems.push('from_game is not true');
    if (typeof body.team_name !== 'string' || !body.team_name) problems.push('team_name missing or not a string');
    if (typeof body.short_id !== 'string' || !body.short_id) problems.push('short_id missing or not a string');
    if (body.stars_contributed !== 16) problems.push(`stars_contributed is ${body.stars_contributed}, expected 16`);
    if (body.creator_code !== null) problems.push(`creator_code is ${JSON.stringify(body.creator_code)}, expected null`);
  } else {
    problems.push('missing body');
  }
  record('P4', endpoint, 'TOKEN_STARS', '200, from_game true, team_name and short_id strings, stars_contributed 16, creator_code null', problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { status, body });
  reportExtras('P4', endpoint, body, ['success', 'from_game', 'team_name', 'short_id', 'stars_contributed', 'creator_code']);
}

async function testStandings(tokenName, id, testCase, expected) {
  const endpoint = 'GET /standings';
  const { status, body } = await api('GET', '/standings', { tokenName });
  const problems = [];
  let actual = `status ${status}`;
  if (status !== 200) problems.push('expected status 200');
  if (body && typeof body === 'object') {
    actual += `, from_game=${body.from_game}, supporting=${body.supporting}, rows=${Array.isArray(body.standings) ? body.standings.length : 'n/a'}`;
    if (body.success !== true) problems.push('success is not true');
    if (body.from_game !== expected.from_game) problems.push(`from_game is ${body.from_game}, expected ${expected.from_game}`);
    if (body.supporting !== expected.supporting) problems.push(`supporting is ${body.supporting}, expected ${expected.supporting}`);
    if (!Array.isArray(body.standings) || body.standings.length !== 0) problems.push('standings is not an empty array');
  } else {
    problems.push('missing body');
  }
  record(id, endpoint, testCase, `200, from_game ${expected.from_game}, supporting ${expected.supporting}, standings []`, problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { status, body });
  reportExtras(id, endpoint, body, ['success', 'from_game', 'supporting', 'standings']);
}

// ---------------------------------------------------------------------------
// Write tests (only when ALLOW_WRITES=true)
// ---------------------------------------------------------------------------

async function postSupport(tokenName, codeName, codeValue) {
  return api('POST', '/support', { tokenName, body: { code: codeValue } });
}

async function writeTests() {
  const league1 = value('CODE_LEAGUE_1');
  const league2 = value('CODE_LEAGUE_2');
  const plain = value('CODE_PLAIN');

  // W1
  if (value('TOKEN_EXPIRED') && league1) {
    const { status, body } = await postSupport('TOKEN_EXPIRED', 'CODE_LEAGUE_1', league1);
    record('W1', 'POST /support', 'TOKEN_EXPIRED -> CODE_LEAGUE_1', '401', `status ${status}`, status === 401 ? 'PASS' : 'FAIL', { status, body });
  } else {
    const m = missing(['TOKEN_EXPIRED', 'CODE_LEAGUE_1']);
    record('W1', 'POST /support', 'TOKEN_EXPIRED -> CODE_LEAGUE_1', '401', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W2 empty code
  if (value('TOKEN_NEW')) {
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_MISSING', '');
    const ok = status === 400 && body && body.status === 'invalid_code';
    record('W2', 'POST /support', 'TOKEN_NEW -> empty code', '400 invalid_code', `status ${status}${body ? `, status=${body.status}` : ''}`, ok ? 'PASS' : 'FAIL', { status, body });
  } else {
    record('W2', 'POST /support', 'TOKEN_NEW -> empty code', '400 invalid_code', 'SKIP: missing TOKEN_NEW', 'SKIP');
  }

  // W3 code_not_found
  if (value('TOKEN_NEW') && value('CODE_MISSING')) {
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_MISSING', value('CODE_MISSING'));
    const ok = status === 400 && body && body.status === 'code_not_found';
    record('W3', 'POST /support', 'TOKEN_NEW -> CODE_MISSING', '400 code_not_found', `status ${status}${body ? `, status=${body.status}` : ''}`, ok ? 'PASS' : 'FAIL', { status, body });
  } else {
    const m = missing(['TOKEN_NEW', 'CODE_MISSING']);
    record('W3', 'POST /support', 'TOKEN_NEW -> CODE_MISSING', '400 code_not_found', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W4-W6 inactive / not started / expired
  for (const [wid, codeName, expected] of [
    ['W4', 'CODE_INACTIVE', 'code_inactive'],
    ['W5', 'CODE_NOT_STARTED', 'code_not_started'],
    ['W6', 'CODE_EXPIRED', 'code_expired'],
  ]) {
    if (value('TOKEN_NEW') && value(codeName)) {
      const { status, body } = await postSupport('TOKEN_NEW', codeName, value(codeName));
      const ok = status === 400 && body && body.status === expected;
      record(wid, 'POST /support', `TOKEN_NEW -> ${codeName}`, `400 ${expected}`, `status ${status}${body ? `, status=${body.status}` : ''}`, ok ? 'PASS' : 'FAIL', { status, body });
    } else {
      const m = missing(['TOKEN_NEW', codeName]);
      record(wid, 'POST /support', `TOKEN_NEW -> ${codeName}`, `400 ${expected}`, `SKIP: missing ${m.join(', ')}`, 'SKIP');
    }
  }

  // W7 not_in_league
  if (value('TOKEN_NEW') && plain) {
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_PLAIN', plain);
    const okPost = status === 400 && body && body.status === 'not_in_league';
    const player = await api('GET', '/player', { tokenName: 'TOKEN_NEW' });
    const okPlayer = player.status === 200 && player.body && player.body.creator_code === null;
    const ok = okPost && okPlayer;
    record('W7', 'POST /support + GET /player', 'TOKEN_NEW -> CODE_PLAIN', '400 not_in_league and creator_code still null', `post status ${status}${body ? `/${body.status}` : ''}; player creator=${player.body ? player.body.creator_code : 'n/a'}`, ok ? 'PASS' : 'FAIL', { status, body });
  } else {
    const m = missing(['TOKEN_NEW', 'CODE_PLAIN']);
    record('W7', 'POST /support', 'TOKEN_NEW -> CODE_PLAIN', '400 not_in_league', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W8 support LEAGUE_1, then player + standings
  if (value('TOKEN_NEW') && league1) {
    const before = await readLeagueCounts();
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_LEAGUE_1', league1);
    const okPost = status === 200 && body && body.status === 'supported';
    const player = await api('GET', '/player', { tokenName: 'TOKEN_NEW' });
    const standings = await api('GET', '/standings', { tokenName: 'TOKEN_NEW' });
    const problems = [];
    let actual = `post status ${status}${body ? `/${body.status}` : ''}`;
    if (!okPost) problems.push('POST did not return 200 supported');
    if (player.body && player.body.creator_code !== league1) problems.push(`player creator_code=${player.body.creator_code}, expected ${league1}`);
    if (standings.body) {
      actual += `; supporting=${standings.body.supporting}`;
      if (standings.body.supporting !== true) problems.push('standings supporting is not true');
      const rows = Array.isArray(standings.body.standings) ? standings.body.standings : [];
      const countA = rows.filter((r) => r.creator_code === league1).length;
      const countB = rows.filter((r) => r.creator_code === league2).length;
      if (countA !== 1) problems.push(`expected exactly one ${league1} row, found ${countA}`);
      if (league2 && countB !== 1) problems.push(`expected exactly one ${league2} row, found ${countB}`);
      const rowA = rows.find((r) => r.creator_code === league1);
      if (rowA) {
        actual += `; ${league1} supporters=${rowA.supporter_count}`;
        if (before && before[league1] !== undefined) {
          if (rowA.supporter_count !== before[league1] + 1) problems.push(`${league1} supporter_count went ${before[league1]} -> ${rowA.supporter_count}, expected +1`);
        } else if (!Number.isInteger(rowA.supporter_count) || rowA.supporter_count < 1) {
          problems.push(`${league1} supporter_count is ${rowA.supporter_count}, expected an integer >= 1`);
        }
      }
    }
    record('W8', 'POST /support + GET /player + GET /standings', 'TOKEN_NEW -> CODE_LEAGUE_1', '200 supported; creator_code = CODE_LEAGUE_1; supporting true; one row per league code; supporter_count +1', problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { blocker: true, status, body });
  } else {
    const m = missing(['TOKEN_NEW', 'CODE_LEAGUE_1']);
    record('W8', 'POST /support', 'TOKEN_NEW -> CODE_LEAGUE_1', '200 supported', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W9 locked choice
  if (value('TOKEN_NEW') && league2) {
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_LEAGUE_2', league2);
    const ok = status === 409 && body && body.creator_code === league1;
    record('W9', 'POST /support', 'TOKEN_NEW -> CODE_LEAGUE_2', `409 already_supporting with creator_code ${league1}`, `status ${status}${body ? `, creator_code=${body.creator_code}` : ''}`, ok ? 'PASS' : 'FAIL', { blocker: true, status, body });
  } else {
    const m = missing(['TOKEN_NEW', 'CODE_LEAGUE_2']);
    record('W9', 'POST /support', 'TOKEN_NEW -> CODE_LEAGUE_2', '409 already_supporting', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W10 already_supporting before code_not_found
  if (value('TOKEN_NEW') && value('CODE_MISSING')) {
    const { status, body } = await postSupport('TOKEN_NEW', 'CODE_MISSING', value('CODE_MISSING'));
    const ok = status === 409;
    record('W10', 'POST /support', 'TOKEN_NEW -> CODE_MISSING', '409 (already_supporting checked before code_not_found)', `status ${status}${body ? `, creator_code=${body.creator_code}` : ''}`, ok ? 'PASS' : 'FAIL', { status, body });
  } else {
    const m = missing(['TOKEN_NEW', 'CODE_MISSING']);
    record('W10', 'POST /support', 'TOKEN_NEW -> CODE_MISSING', '409', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W11, W12
  for (const [wid, tokenName, codeName, codeValue] of [
    ['W11', 'TOKEN_LINKED', 'CODE_LEAGUE_1', league1],
    ['W12', 'TOKEN_OLD', 'CODE_LEAGUE_2', league2],
  ]) {
    if (value(tokenName) && codeValue) {
      const { status, body } = await postSupport(tokenName, codeName, codeValue);
      const ok = status === 200 && body && body.status === 'supported';
      record(wid, 'POST /support', `${tokenName} -> ${codeName}`, '200 supported', `status ${status}${body ? `/${body.status}` : ''}`, ok ? 'PASS' : 'FAIL', { status, body });
    } else {
      const m = missing([tokenName, codeName]);
      record(wid, 'POST /support', `${tokenName} -> ${codeName}`, '200 supported', `SKIP: missing ${m.join(', ')}`, 'SKIP');
    }
  }

  // W13 race
  if (value('TOKEN_RACE') && league1 && league2) {
    const before = await readLeagueCounts();
    const [a, b] = await Promise.all([
      postSupport('TOKEN_RACE', 'CODE_LEAGUE_1', league1),
      postSupport('TOKEN_RACE', 'CODE_LEAGUE_2', league2),
    ]);
    const statuses = [a.status, b.status].sort();
    const one200 = statuses[0] === 200 && statuses[1] === 409;
    const player = await api('GET', '/player', { tokenName: 'TOKEN_RACE' });
    const problems = [];
    let actual = `statuses ${a.status}/${b.status}`;
    if (!one200) problems.push('expected exactly one 200 and one 409');
    const winnerCode = a.status === 200 ? league1 : league2;
    if (player.body && player.body.creator_code !== winnerCode) problems.push(`player creator_code=${player.body.creator_code}, expected ${winnerCode}`);
    if (winnerCode && before && before[winnerCode] !== undefined) {
      const after = await readLeagueCounts();
      if (after && after[winnerCode] !== undefined && after[winnerCode] !== before[winnerCode] + 1) {
        problems.push(`${winnerCode} supporter_count went ${before[winnerCode]} -> ${after[winnerCode]}, expected +1`);
      }
    }
    record('W13', 'POST /support x2 (Promise.all)', 'TOKEN_RACE -> CODE_LEAGUE_1 and CODE_LEAGUE_2', 'exactly one 200 and one 409; winner stored; winner supporter_count +1', problems.length ? problems.join('; ') : actual, problems.length ? 'FAIL' : 'PASS', { blocker: true, status: a.status });
  } else {
    const m = missing(['TOKEN_RACE', 'CODE_LEAGUE_1', 'CODE_LEAGUE_2']);
    record('W13', 'POST /support', 'TOKEN_RACE race', 'one 200 and one 409', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  // W14 rate limit
  if (value('TOKEN_RATE') && value('CODE_MISSING')) {
    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
      const { status } = await postSupport('TOKEN_RATE', 'CODE_MISSING', value('CODE_MISSING'));
      statuses.push(status);
    }
    const first5ok = statuses.slice(0, 5).every((s) => s === 400);
    const sixth429 = statuses[5] === 429;
    const other = await postSupport('TOKEN_NEW', 'CODE_MISSING', value('CODE_MISSING'));
    const otherNormal = other.status !== 429;
    const ok = first5ok && sixth429 && otherNormal;
    record('W14', 'POST /support x6 + other user', 'TOKEN_RATE -> CODE_MISSING', 'first 5 are 400 code_not_found, 6th is 429; TOKEN_NEW still gets a normal response', `statuses ${statuses.join(', ')}; TOKEN_NEW=${other.status}`, ok ? 'PASS' : 'FAIL', { blocker: true, status: statuses[5] });
  } else {
    const m = missing(['TOKEN_RATE', 'CODE_MISSING']);
    record('W14', 'POST /support', 'TOKEN_RATE rate limit', '400 x5 then 429', `SKIP: missing ${m.join(', ')}`, 'SKIP');
  }

  await standingsChecks();
}

async function readLeagueCounts() {
  for (const tokenName of ['TOKEN_LINKED', 'TOKEN_OLD', 'TOKEN_STARS']) {
    if (!value(tokenName)) continue;
    const { body } = await api('GET', '/standings', { tokenName });
    if (body && body.supporting === true && Array.isArray(body.standings)) {
      const counts = {};
      for (const row of body.standings) counts[row.creator_code] = row.supporter_count;
      return counts;
    }
  }
  return null;
}

async function standingsChecks() {
  if (!value('TOKEN_NEW')) {
    record('S3', 'GET /standings', 'standings checks', 'ranks unique and start at 1', 'SKIP: missing TOKEN_NEW', 'SKIP');
    return;
  }
  const { status, body } = await api('GET', '/standings', { tokenName: 'TOKEN_NEW' });
  if (status !== 200 || !body || !Array.isArray(body.standings)) {
    record('S3', 'GET /standings', 'standings checks', 'supporting standings', `status ${status}`, 'FAIL', { status, body });
    return;
  }
  const rows = body.standings;
  const problems = [];

  const ranked = rows.filter((r) => r.rank !== null && r.rank !== undefined);
  const nulls = rows.filter((r) => r.rank === null || r.rank === undefined);
  const ranks = ranked.map((r) => r.rank);
  const uniqueAndSequential = ranks.every((r, i) => r === i + 1);
  if (!uniqueAndSequential) problems.push(`ranks are ${ranks.join(', ')}, expected 1..${ranks.length}`);
  const nullWithStars = nulls.filter((r) => (r.total_stars ?? 0) !== 0).map((r) => r.creator_code);
  if (nullWithStars.length) problems.push(`rank null but total_stars != 0 for ${nullWithStars.join(', ')}`);
  let prev = null;
  for (const row of ranked) {
    if (prev) {
      if (row.total_stars > prev.total_stars) problems.push('total_stars increased between ranked rows');
      if (row.total_stars === prev.total_stars && row.supporter_count > prev.supporter_count) problems.push('supporter_count increased on a tie');
    }
    prev = row;
  }
  record('S3', 'GET /standings', 'standings order', 'ranks unique and start at 1; rank null only at total_stars 0; total_stars and supporter_count never increase', problems.length ? problems.join('; ') : `ok: ${rows.length} rows`, problems.length ? 'FAIL' : 'PASS', { status, body });
}

// ---------------------------------------------------------------------------
// Manual checks
// ---------------------------------------------------------------------------

function manualChecks() {
  record('M1', 'in game', 'joining bonus for TOKEN_NEW', 'NEW gets the joining bonus', 'Check in the game or ask Sam', 'MANUAL', { blocker: true });
  record('M2', 'in game', 'bonus for TOKEN_LINKED and TOKEN_OLD', 'LINKED and OLD get no bonus', 'Check in the game or ask Sam', 'MANUAL', { blocker: true });
  record('M3', 'in game', 'TOKEN_LINKED outside link', 'LINKED keeps CODE_PLAIN as its outside link', 'Check with the Load account', 'MANUAL');
  record('M4', 'in game', 'TOKEN_OLD outside link', 'OLD gets a new outside link', 'Check with the Load account', 'MANUAL');
  record('M5', 'Seed standings', 'ties', 'tied total_stars break by supporter_count', 'Seed a tie in the standings and verify order', 'MANUAL');
  record('M6', 'Seed standings', 'P5 stars above 30', 'stars clamp at 30', 'Set stars to 0,20 and 1,20, then rerun P4 expecting stars_contributed 30', 'MANUAL');
}

// ---------------------------------------------------------------------------

function writeReport() {
  const dir = path.join(ROOT, 'local');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(dir, `api-results-${stamp}.md`);
  const header = ['ID', 'Endpoint', 'Case', 'Expected', 'Actual', 'Result', 'Blocker'].join(' | ');
  const lines = [
    `# API test results ${new Date().toISOString()}`,
    '',
    `Target: ${API_TARGET}`,
    `Allow writes: ${ALLOW_WRITES}`,
    '',
    header,
    header.split(' | ').map(() => '---').join(' | '),
  ];
  for (const row of RESULTS) {
    const cells = [row.id, row.endpoint, row.testCase, row.expected, row.actual, row.result, row.blocker];
    lines.push(cells.map((cell) => String(cell === undefined ? '' : cell).replace(/\|/g, '\\|')).join(' | '));
    if (row.status !== undefined) lines.push(`> status ${row.status}${row.body !== undefined ? ` body ${mask(row.body)}` : ''}`);
  }
  fs.writeFileSync(file, lines.join('\n'));
  return file;
}

async function main() {
  loadEnv();
  API_TARGET = value('API_TARGET') || 'https://staging.hitwicketsuperstars.com';
  ALLOW_WRITES = value('ALLOW_WRITES') === 'true';

  const missingTokens = TOKEN_NAMES.filter((name) => value(name) === undefined);
  const missingCodes = CODE_NAMES.filter((name) => value(name) === undefined);
  if (missingTokens.length || missingCodes.length) {
    console.log(`Missing from local/.env: ${[...missingTokens, ...missingCodes].join(', ')}`);
  }

  await testE1();
  await testPlayer(undefined, 'P1', 'no token');
  if (value('TOKEN_EXPIRED')) {
    await testPlayer('TOKEN_EXPIRED', 'P2', 'TOKEN_EXPIRED');
  } else {
    record('P2', 'GET /player', 'TOKEN_EXPIRED', '200, from_game false', 'SKIP: missing TOKEN_EXPIRED', 'SKIP');
  }
  if (value('TOKEN_TAMPERED')) {
    await testPlayer('TOKEN_TAMPERED', 'P3', 'TOKEN_TAMPERED');
  } else {
    record('P3', 'GET /player', 'TOKEN_TAMPERED', '200, from_game false', 'SKIP: missing TOKEN_TAMPERED', 'SKIP');
  }
  if (value('TOKEN_STARS')) {
    await testPlayerStars();
  } else {
    record('P4', 'GET /player', 'TOKEN_STARS', '200, from_game true, stars 16', 'SKIP: missing TOKEN_STARS', 'SKIP');
  }
  await testStandings(undefined, 'S1', 'no token', { from_game: false, supporting: false });
  if (value('TOKEN_STARS')) {
    await testStandings('TOKEN_STARS', 'S2', 'TOKEN_STARS', { from_game: true, supporting: false });
  } else {
    record('S2', 'GET /standings', 'TOKEN_STARS', '200, from_game true, supporting false, standings []', 'SKIP: missing TOKEN_STARS', 'SKIP');
  }

  if (ALLOW_WRITES) {
    await writeTests();
  } else {
    console.log('ALLOW_WRITES is not "true": skipping write tests (W1-W14 and standings checks).');
  }

  manualChecks();

  const counts = {};
  for (const row of RESULTS) counts[row.result] = (counts[row.result] || 0) + 1;
  console.log('');
  console.log(`Summary: ${Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(' ')}`);

  const file = writeReport();
  console.log(`Report: ${file}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
