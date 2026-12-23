import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';
import { MIN_FOLLOWERS_SHOWN } from '../config.js';
import { makeSocialIcon, formatCount, primaryPlatform, socialEntries } from '../creator-social.js';
import { openCreatorSheet } from './creator-sheet.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function normalize(query) {
  return query
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/@/g, '')
    .trim();
}

function makeCrown(className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add(className);

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M3 18h18l-1.6-10-4.4 4-3-7-3 7-4.4-4z');
  path.setAttribute('fill', '#FFC21A');
  path.setAttribute('stroke', '#7A5A12');
  path.setAttribute('stroke-width', '1');

  svg.append(path);
  return svg;
}

function makeSocialLink(creator, platform) {
  const url = platform === 'youtube' ? creator.youtube : creator.instagram;
  if (typeof url !== 'string' || !url.startsWith('https://')) return null;

  const link = document.createElement('a');
  link.className = 'creator-row__social';
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute(
    'aria-label',
    `${creator.name} ${platform === 'youtube' ? strings.onYouTube : strings.onInstagram}`,
  );
  link.append(makeSocialIcon(platform));
  return link;
}

function makeMedallion(creator, index) {
  const medal = document.createElement('div');
  medal.className = 'gold-frame creator-row__medal';

  const inner = document.createElement('div');
  inner.className = 'creator-row__medal-inner';

  const photoSrc = creatorPhotoSrc(creator);

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'creator-row__medal-img';
    img.src = photoSrc;
    img.alt = strings.creatorPhotoAlt.replace('{name}', creator.name);
    img.width = 320;
    img.height = 320;
    img.loading = index >= 2 ? 'lazy' : 'eager';
    img.addEventListener('error', () => {
      img.remove();
      inner.textContent = initialsOf(creator.name);
    });
    inner.append(img);
  } else {
    inner.textContent = initialsOf(creator.name);
  }

  medal.append(inner, makeCrown('creator-row__crown'));
  return medal;
}

function makeRow(creator, state, index) {
  const item = document.createElement('li');
  item.className = 'creator-row reveal';

  const frame = document.createElement('div');
  frame.className = 'gold-frame creator-row';

  const inner = document.createElement('div');
  inner.className = 'creator-row__inner';

  inner.append(makeMedallion(creator, index));

  const body = document.createElement('div');
  body.className = 'creator-row__body';

  const name = document.createElement('div');
  name.className = 'gold-text creator-row__name';
  name.textContent = creator.name;

  body.append(name);

  // The bio is clamped to three lines here; the confirm sheet shows it in full.
  if (creator.bio) {
    const bio = document.createElement('p');
    bio.className = 'creator-row__pitch';
    bio.textContent = creator.bio;
    body.append(bio);
  }

  if (state.view === 'supporter' && state.player?.creator_code === creator.code) {
    const tag = document.createElement('span');
    tag.className = 'creator-row__tag';
    tag.textContent = strings.yourCreatorTag;
    body.append(tag);
  }

  inner.append(body);

  const socials = document.createElement('div');
  socials.className = 'creator-row__socials';
  const youtube = makeSocialLink(creator, 'youtube');
  const instagram = makeSocialLink(creator, 'instagram');
  if (youtube) socials.append(youtube);
  if (instagram) socials.append(instagram);
  inner.append(socials);

  frame.append(inner);
  item.append(frame);
  return item;
}

/**
 * Renders the creators section: a compact photo grid for the public and no-creator
 * views, and the existing vertical list for the supporter view.
 * @param {object} state Shared app state.
 */
export function render(state) {
  if (state.view === 'supporter') {
    renderList(state);
    return;
  }
  renderGrid(state);
}

/**
 * Renders the searchable vertical creator list (supporter view only).
 * @param {object} state Shared app state.
 */
function renderList(state) {
  const section = document.getElementById('creators');
  if (!section) return;

  section.textContent = '';

  const creators = state.creators || [];
  if (!creators.length) {
    section.className = 'creators';
    const message = document.createElement('p');
    message.className = 'creators__empty';
    message.textContent = strings.creatorsJoiningSoon;
    section.append(message);
    return;
  }

  section.className = 'creators';

  const head = document.createElement('div');
  head.className = 'creators__head';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow creators__eyebrow';
  eyebrow.textContent = strings.creatorsEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title creators__title';
  title.textContent =
    state.view === 'nocreator' ? strings.creatorsTitleNocreator : strings.creatorsTitlePublic;

  const sub = document.createElement('p');
  sub.className = 'creators__sub';
  sub.textContent =
    state.view === 'nocreator' ? strings.creatorsSubNocreator : strings.creatorsSubPublic;

  head.append(eyebrow, title, sub);

  const search = document.createElement('div');
  search.className = 'creators__search';

  const label = document.createElement('label');
  label.className = 'creators__search-label';
  label.htmlFor = 'creators-search';
  label.textContent = strings.findYourCreator;

  const input = document.createElement('input');
  input.className = 'creators__search-input';
  input.id = 'creators-search';
  input.type = 'search';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-controls', 'creators-list');

  search.append(label, input);

  const count = document.createElement('p');
  count.className = 'creators__count';
  count.setAttribute('aria-live', 'polite');

  const list = document.createElement('ol');
  list.className = 'creators__list';
  list.id = 'creators-list';
  list.setAttribute('aria-label', strings.creatorsListLabel);

  const rows = creators.map((creator, index) => makeRow(creator, state, index));
  for (const row of rows) list.append(row);

  const needles = creators.map((creator) => normalize(creator.name));

  const none = document.createElement('div');
  none.className = 'creators__none';
  none.hidden = true;
  const noneText = document.createElement('p');
  noneText.textContent = strings.noCreatorFound;
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'btn-outline';
  clear.textContent = strings.clearSearch;
  clear.addEventListener('click', () => {
    input.value = '';
    applyFilter();
    input.focus();
  });
  none.append(noneText, clear);

  function applyFilter() {
    const query = normalize(input.value);
    let shown = 0;
    rows.forEach((row, index) => {
      const match = !query || needles[index].includes(query);
      row.hidden = !match;
      if (match) shown += 1;
    });
    count.textContent = strings.showingCount
      .replace('{shown}', String(shown))
      .replace('{total}', String(creators.length));
    const noMatches = shown === 0;
    none.hidden = !noMatches;
    list.hidden = noMatches;
  }

  input.addEventListener('input', applyFilter);

  section.append(head, search, count, list, none);
  applyFilter();
}

function tileSocial(creator) {
  const line = document.createElement('span');
  line.className = 'creator-tile__social';

  const primary = primaryPlatform(creator);
  if (primary && primary.count !== null && primary.count >= MIN_FOLLOWERS_SHOWN) {
    line.append(makeSocialIcon(primary.platform));
    const count = document.createElement('span');
    count.className = 'creator-tile__count';
    count.textContent = formatCount(primary.count);
    line.append(count);
  } else {
    for (const entry of socialEntries(creator)) line.append(makeSocialIcon(entry.platform));
  }
  return line;
}

function makeTile(creator, index, view) {
  const item = document.createElement('li');
  item.className = 'creator-tile reveal';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'creator-tile__button';
  button.setAttribute('aria-label', strings.viewCreator.replace('{name}', creator.name));

  const medal = document.createElement('span');
  medal.className = 'gold-frame creator-tile__medal';

  const inner = document.createElement('span');
  inner.className = 'creator-tile__medal-inner';

  const photoSrc = creatorPhotoSrc(creator);

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'creator-tile__medal-img';
    img.src = photoSrc;
    img.alt = '';
    img.width = 320;
    img.height = 320;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      img.remove();
      inner.textContent = initialsOf(creator.name);
    });
    inner.append(img);
  } else {
    inner.textContent = initialsOf(creator.name);
  }

  medal.append(inner);

  const name = document.createElement('span');
  name.className = 'creator-tile__name';
  name.textContent = creator.name;

  button.append(medal, name, tileSocial(creator));
  button.addEventListener('click', () => {
    openCreatorSheet(creator, { view, returnFocusTo: button });
  });

  item.append(button);
  return item;
}

/**
 * Renders the compact photo grid used in the public and no-creator views.
 * @param {object} state Shared app state.
 */
function renderGrid(state) {
  const section = document.getElementById('creators');
  if (!section) return;

  section.textContent = '';
  section.className = 'creators';

  const creators = state.creators || [];
  if (!creators.length) {
    const message = document.createElement('p');
    message.className = 'creators__empty';
    message.textContent = strings.creatorsJoiningSoon;
    section.append(message);
    return;
  }

  const head = document.createElement('div');
  head.className = 'creators__head';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow creators__eyebrow';
  eyebrow.textContent = strings.creatorsEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title creators__title';
  title.textContent =
    state.view === 'nocreator' ? strings.creatorsTitleNocreator : strings.creatorsTitlePublic;

  const sub = document.createElement('p');
  sub.className = 'creators__sub';
  sub.textContent =
    state.view === 'nocreator' ? strings.creatorsSubNocreator : strings.creatorsSubPublic;

  head.append(eyebrow, title, sub);

  const search = document.createElement('div');
  search.className = 'creators__search';

  const label = document.createElement('label');
  label.className = 'creators__search-label';
  label.htmlFor = 'creators-search';
  label.textContent = strings.findYourCreator;

  const input = document.createElement('input');
  input.className = 'creators__search-input';
  input.id = 'creators-search';
  input.type = 'search';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-controls', 'creators-grid');

  search.append(label, input);

  const count = document.createElement('p');
  count.className = 'creators__count';
  count.setAttribute('aria-live', 'polite');

  const grid = document.createElement('ol');
  grid.className = 'creators__grid';
  grid.id = 'creators-grid';
  grid.setAttribute('aria-label', strings.creatorsListLabel);

  const tiles = creators.map((creator, index) => makeTile(creator, index, state.view));
  for (const tile of tiles) grid.append(tile);

  const needles = creators.map((creator) => normalize(creator.name));

  const none = document.createElement('div');
  none.className = 'creators__none';
  none.hidden = true;
  const noneText = document.createElement('p');
  noneText.textContent = strings.noCreatorFound;
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'btn-outline';
  clear.textContent = strings.clearSearch;
  clear.addEventListener('click', () => {
    input.value = '';
    applyFilter();
    input.focus();
  });
  none.append(noneText, clear);

  function applyFilter() {
    const query = normalize(input.value);
    let shown = 0;
    tiles.forEach((tile, index) => {
      const match = !query || needles[index].includes(query);
      tile.hidden = !match;
      if (match) shown += 1;
    });
    count.textContent = strings.showingCount
      .replace('{shown}', String(shown))
      .replace('{total}', String(creators.length));
    const noMatches = shown === 0;
    none.hidden = !noMatches;
    grid.hidden = noMatches;
  }

  input.addEventListener('input', applyFilter);

  section.append(head, search, count, grid, none);
  applyFilter();
}
