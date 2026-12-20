import strings from '../strings.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

let lastSupportButton = null;
let activeObserver = null;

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

function makeInitials(creator) {
  const frame = document.createElement('div');
  frame.className = 'gold-frame creator-card__initials';

  const inner = document.createElement('div');
  inner.className = 'creator-card__initials-inner';
  inner.textContent = initialsOf(creator.name);

  frame.append(inner);
  return frame;
}

function makeCrown() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('creator-card__crown');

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
  link.className = 'creator-card__social';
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

function makeMedia(creator, index) {
  const media = document.createElement('div');
  media.className = 'creator-card__media';

  const rays = document.createElement('div');
  rays.className = 'rays';
  rays.setAttribute('aria-hidden', 'true');
  media.append(rays);

  if (creator.image) {
    const img = document.createElement('img');
    img.className = 'creator-card__img';
    img.src = `assets/creators/${creator.image}`;
    img.alt = creator.name;
    img.width = 230;
    img.height = 230;
    img.loading = index >= 2 ? 'lazy' : 'eager';
    img.addEventListener('error', () => {
      img.replaceWith(makeInitials(creator));
    });
    media.append(img);
  } else {
    media.append(makeInitials(creator));
  }

  media.append(makeCrown());

  const no = document.createElement('div');
  no.className = 'creator-card__no';
  no.textContent = `No. ${creator.no}`;
  media.append(no);

  return media;
}

function makeSupportButton(creator, status, event) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'gold-btn creator-card__support';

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

function makeCard(creator, state, index) {
  const item = document.createElement('li');
  item.className = 'creator-card__item';
  item.dataset.index = String(index);

  const frame = document.createElement('div');
  frame.className = 'gold-frame creator-card';

  const inner = document.createElement('div');
  inner.className = 'creator-card__inner';

  inner.append(makeMedia(creator, index));

  const name = document.createElement('div');
  name.className = 'gold-text creator-card__name';
  name.textContent = creator.name;

  const handle = document.createElement('div');
  handle.className = 'creator-card__handle';
  handle.textContent = creator.handle;

  const pitch = document.createElement('p');
  pitch.className = 'creator-card__pitch';
  pitch.textContent = creator.pitch;

  const socials = document.createElement('div');
  socials.className = 'creator-card__socials';
  const youtube = makeSocialLink(creator, 'youtube');
  const instagram = makeSocialLink(creator, 'instagram');
  if (youtube) socials.append(youtube);
  if (instagram) socials.append(instagram);

  inner.append(name, handle, pitch, socials);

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
 * Renders the swipeable creator cards.
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('creators');
  if (!section) return;

  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }
  section.textContent = '';

  const creators = state.creators || [];
  if (!creators.length) {
    section.className = 'creators';
    const message = document.createElement('p');
    message.className = 'creators__empty';
    message.textContent = strings.creatorsAnnouncedSoon;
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

  const subline =
    state.view === 'nocreator' ? strings.creatorsSubNocreator : strings.creatorsSubPublic;
  const sub = document.createElement('p');
  sub.className = 'creators__sub';
  sub.textContent = `${subline} ${strings.creatorsSwipeHint}`;

  head.append(eyebrow, title, sub);

  const row = document.createElement('ul');
  row.className = 'creators__row';
  row.setAttribute('aria-label', strings.creatorsListLabel);

  const cards = creators.map((creator, index) => {
    const card = makeCard(creator, state, index);
    row.append(card);
    return card;
  });

  const indicator = document.createElement('div');
  indicator.className = 'creators__indicator';

  const dots = [];
  let counter = null;

  if (creators.length <= 10) {
    creators.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'creators__dot';
      dot.setAttribute(
        'aria-label',
        `${strings.showCreator} ${index + 1} ${strings.creatorsOf} ${creators.length}`,
      );
      indicator.append(dot);
      dots.push(dot);
    });
  } else {
    counter = document.createElement('div');
    counter.className = 'creators__counter';
    counter.textContent = `1 / ${creators.length}`;
    indicator.append(counter);
  }

  function setActive(index) {
    dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
    if (counter) counter.textContent = `${index + 1} / ${creators.length}`;
  }

  function scrollToCard(card, index) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
    setActive(index);
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => scrollToCard(cards[index], index));
  });

  row.addEventListener('focusin', (event) => {
    const card = event.target.closest('.creator-card__item');
    if (!card) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  });

  activeObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
      }
    },
    { root: row, rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );
  cards.forEach((card) => activeObserver.observe(card));

  setActive(0);
  section.append(head, row, indicator);
}
