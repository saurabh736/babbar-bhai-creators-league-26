import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSV_PATH = path.join(ROOT, 'data', 'creators-source.csv');
const JSON_PATH = path.join(ROOT, 'data', 'creators.json');
const PHOTO_DIR = path.join(ROOT, 'assets', 'creators');
const PHOTO_URL_PREFIX = 'assets/creators/';
// Photos hosted on our CDN are kept exactly as written in the CSV; no local file is looked up.
const CDN_PHOTO_PREFIX = 'https://cdn.octathorpeweb.com/';
const BIO_LIMIT = 160;
const COLUMNS = [
  'slug',
  'display_name',
  'bio',
  'youtube',
  'youtube_followers',
  'instagram',
  'instagram_followers',
  'photo',
  'code',
];
const WARNING_ORDER = [
  'MISSING NAME',
  'MISSING PHOTO',
  'MISSING BIO',
  'LONG BIO',
  'NO SOCIAL LINK',
  'CODE MISSING',
  'DUPLICATE SLUG',
  'DUPLICATE CODE',
  'UNUSED PHOTO',
];

function fail(message) {
  console.error(`creators:build failed: ${message}`);
  process.exit(1);
}

/**
 * Parses CSV text into rows of raw string cells.
 * Handles quoted fields ("" escapes), commas, emojis, CRLF and line breaks inside quotes.
 * @param {string} text Raw CSV file text.
 * @returns {string[][]} Rows of cells.
 */
function parseCsv(text) {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  const endRow = () => {
    row.push(cell);
    cell = '';
    if (row.some((value) => value !== '')) rows.push(row);
    row = [];
  };

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      // CRLF line endings: the \n that follows ends the row.
    } else if (ch === '\n') {
      endRow();
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) endRow();
  return rows;
}

/**
 * Prints one aligned table of warnings and errors.
 * @param {{ type: string, subject: string, detail: string }[]} entries Warnings to print.
 */
function printTable(entries) {
  const head = ['WARNING', 'CREATOR / FILE', 'DETAIL'];
  const widths = [head[0], head[1], head[2]].map((label, i) =>
    Math.max(label.length, ...entries.map((entry) => [entry.type, entry.subject, entry.detail][i].length)),
  );
  const line = `+${widths.map((width) => '-'.repeat(width + 2)).join('+')}+`;
  const format = (cells) =>
    `| ${cells.map((text, i) => text.padEnd(widths[i])).join(' | ')} |`;

  console.log(line);
  console.log(format(head));
  console.log(line);
  for (const entry of entries) {
    console.log(format([entry.type, entry.subject, entry.detail]));
  }
  console.log(line);
}

if (!fs.existsSync(CSV_PATH)) fail('data/creators-source.csv not found');
if (!fs.existsSync(PHOTO_DIR)) fail('assets/creators/ folder not found');

const rows = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
if (rows.length === 0) fail('data/creators-source.csv is empty');

const header = rows[0].map((cell) => cell.trim().toLowerCase());
const index = {};
for (const column of COLUMNS) {
  const at = header.indexOf(column);
  if (at === -1) fail(`column "${column}" is missing from the CSV header`);
  index[column] = at;
}

const photoFiles = fs.readdirSync(PHOTO_DIR).filter((name) => !name.startsWith('.'));
const usedPhotos = new Set();
const warnings = [];
const creators = [];
const slugCount = new Map();
const codeCount = new Map();

/**
 * Records a warning for one creator or file.
 * @param {string} type Warning label.
 * @param {string} subject Creator slug or file name.
 * @param {string} detail Short explanation.
 */
function warn(type, subject, detail) {
  warnings.push({ type, subject, detail });
}

/**
 * Parses a follower-count cell into a whole number, or null when empty or invalid.
 * @param {string} raw Raw CSV cell.
 * @returns {number | null}
 */
function parseFollowers(raw) {
  if (raw === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

for (let i = 1; i < rows.length; i += 1) {
  const row = rows[i];
  const cell = (name) => String(row[index[name]] ?? '').trim();

  const slug = cell('slug');
  const name = cell('display_name');
  const bio = cell('bio');
  const youtubeCell = cell('youtube');
  const instagramCell = cell('instagram');
  const youtube = youtubeCell === '' ? null : youtubeCell;
  const instagram = instagramCell === '' ? null : instagramCell;
  const youtubeFollowers = parseFollowers(cell('youtube_followers'));
  const instagramFollowers = parseFollowers(cell('instagram_followers'));
  const photoCell = cell('photo');
  const codeCell = cell('code');
  const code = codeCell === '' ? null : codeCell;

  if (slug === '') {
    warn('MISSING SLUG', `row ${i + 1}`, 'row has no slug and was skipped');
    continue;
  }

  let photo = null;
  if (photoCell.startsWith(CDN_PHOTO_PREFIX)) {
    photo = photoCell;
  } else if (photoCell !== '' && photoFiles.includes(photoCell)) {
    photo = `${PHOTO_URL_PREFIX}${photoCell}`;
    usedPhotos.add(photoCell);
  }

  creators.push({
    slug,
    name,
    bio,
    youtube,
    youtube_followers: youtubeFollowers,
    instagram,
    instagram_followers: instagramFollowers,
    photo,
    code,
  });

  slugCount.set(slug, (slugCount.get(slug) || 0) + 1);
  if (code) codeCount.set(code, (codeCount.get(code) || 0) + 1);

  if (name === '') warn('MISSING NAME', slug, 'display_name is empty');
  if (photo === null) {
    warn(
      'MISSING PHOTO',
      slug,
      photoCell === '' ? 'photo column empty, initials avatar will show' : `${photoCell} not found in assets/creators/`,
    );
  }
  if (bio === '') warn('MISSING BIO', slug, 'bio is empty');
  if (bio.length > BIO_LIMIT) {
    warn('LONG BIO', slug, `${bio.length} chars (limit ${BIO_LIMIT}), clamped to 3 lines in the list`);
  }
  if (!youtube && !instagram) warn('NO SOCIAL LINK', slug, 'no YouTube or Instagram link');
  if (code === null) warn('CODE MISSING', slug, 'hidden on the real site and in the built dist');
}

for (const [slug, count] of slugCount) {
  if (count > 1) warn('DUPLICATE SLUG', slug, `used by ${count} rows`);
}
for (const [code, count] of codeCount) {
  if (count > 1) warn('DUPLICATE CODE', code, `used by ${count} creators`);
}
for (const file of photoFiles) {
  if (!usedPhotos.has(file)) warn('UNUSED PHOTO', file, 'no row in the CSV points at this file');
}

warnings.sort((a, b) => WARNING_ORDER.indexOf(a.type) - WARNING_ORDER.indexOf(b.type));

const withPhoto = creators.filter((creator) => creator.photo).length;
const withCode = creators.filter((creator) => creator.code).length;
const leftOut = creators.length - withCode;

fs.writeFileSync(JSON_PATH, `${JSON.stringify(creators, null, 2)}\n`, 'utf8');

console.log('creators:build');
console.log('');
console.log(`read    data/creators-source.csv (${rows.length - 1} rows)`);
console.log(`wrote   data/creators.json (${creators.length} creators)`);
console.log(`photos  ${withPhoto} with a photo, ${creators.length - withPhoto} with an initials avatar`);
console.log(`codes   ${withCode} with a code, ${leftOut} left out of the real-mode list`);
console.log('');
if (warnings.length === 0) {
  console.log('warnings: none');
} else {
  console.log(`warnings (${warnings.length})`);
  console.log('');
  printTable(warnings);
}
