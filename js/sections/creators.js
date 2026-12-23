import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

let lastSupportButton = null;

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function eventStatus(event) {
  if (!event || !event.start || !event.end) return 'unknown';
  const start = Date.parse(event.start);
  const end = Date.parse(event.end);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'unknown';

  const now = Date.now();
  if (now < start) return 'before';
  if (now > end) return 'after';
  return 'during';
}

function formatStartDate(event) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(event.start));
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

function makeSocialIcon(platform) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');

  if (platform === 'youtube') {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '2');
    rect.setAttribute('y', '5');
    rect.setAttribute('width', '20');
    rect.setAttribute('height', '14');
    rect.setAttribute('rx', '4');
    const play = document.createElementNS(SVG_NS, 'path');
    play.setAttribute('d', 'M10 9l5 3-5 3z');
    svg.append(rect, play);
  } else {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '3');
    rect.setAttribute('y', '3');
    rect.setAttribute('width', '18');
    rect.setAttribute('height', '18');
    rect.setAttribute('rx', '5');
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '4');
    svg.append(rect, circle);
  }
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

function makeSupportButton(creator, status, event) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'gold-btn creator-row__support';

  if (status === 'before') {
    button.disabled = true;
    button.textContent = `${strings.opensOn} ${formatStartDate(event)}`;
    return button;
  }

  button.textContent = `${strings.support} ${creator.name}`;
  button.addEventListener('click', () => {
    lastSupportButton = button;
    document.dispatchEvent(
      new CustomEvent('creator:pick', { detail: { code: creator.code, name: creator.name } }),
    );
  });
  return button;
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

  if (state.view === 'nocreator') {
    const status = eventStatus(state.event);
    if (status === 'before' || status === 'during' || status === 'unknown') {
      inner.append(makeSupportButton(creator, status, state.event));
    }
  }

  frame.append(inner);
  item.append(frame);
  return item;
}

/**
 * Returns the last Support button that was clicked (for focus return later).
 * @returns {HTMLButtonElement | null}
 */
export function getLastSupportButton() {
  return lastSupportButton;
}

/**
 * Renders the searchable vertical creator list.
 * @param {object} state Shared app state.
 */
export function render(state) {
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
