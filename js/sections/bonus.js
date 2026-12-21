import strings from '../strings.js';

const SPARKLE_PATH = 'M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10Z';
const SVG_NS = 'http://www.w3.org/2000/svg';
const LION_SIZE = { width: 360, height: 464 };
const POINTS_SIZE = { width: 160, height: 118 };

function makeSparkle() {
  const span = document.createElement('span');
  span.className = 'bonus__sparkle';
  span.setAttribute('aria-hidden', 'true');

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', SPARKLE_PATH);
  svg.append(path);
  span.append(svg);
  return span;
}

function makeImage(src, alt, size, className) {
  const img = document.createElement('img');
  img.className = className;
  img.src = src;
  img.alt = alt;
  img.width = size.width;
  img.height = size.height;
  img.loading = 'lazy';
  return img;
}

function makeLabel(text, className) {
  const label = document.createElement('p');
  label.className = className;
  label.textContent = text;
  return label;
}

/**
 * Renders the joining bonus card (public and nocreator views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('bonus');
  if (!section) return;

  section.textContent = '';
  if (state.view === 'supporter') {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  section.className = 'bonus';

  const frame = document.createElement('div');
  frame.className = 'gold-frame bonus__frame glow-pulse';

  const card = document.createElement('div');
  card.className = 'bonus__card';

  const eyebrow = makeLabel(strings.bonusEyebrow, 'eyebrow bonus__eyebrow');

  const heading = document.createElement('h2');
  heading.className = 'gold-text bonus__heading';
  heading.textContent = strings.bonusHeading;

  const row = document.createElement('div');
  row.className = 'bonus__row';

  const lionWrap = document.createElement('div');
  lionWrap.className = 'bonus__lion-wrap';

  const glow = document.createElement('span');
  glow.className = 'bonus__glow';
  glow.setAttribute('aria-hidden', 'true');

  const tilt = document.createElement('div');
  tilt.className = 'bonus__lion-tilt';
  tilt.append(
    makeImage('assets/lion-of-ranchi.webp', strings.bonusAltLion, LION_SIZE, 'bonus__lion float'),
  );
  lionWrap.append(glow, tilt);

  const points = document.createElement('div');
  points.className = 'bonus__points';

  const art = document.createElement('span');
  art.className = 'bonus__points-art';
  art.append(
    makeImage(
      'assets/training-points.webp',
      strings.bonusPointsLabel,
      POINTS_SIZE,
      'bonus__points-icon',
    ),
    makeSparkle(),
  );

  const value = document.createElement('span');
  value.className = 'gold-text bonus__value';
  value.textContent = strings.bonusPointsValue;

  const pointsLabel = document.createElement('span');
  pointsLabel.className = 'bonus__points-label';
  pointsLabel.textContent = strings.bonusPointsLabel;

  points.append(art, value, pointsLabel);
  row.append(lionWrap, points);

  const title = makeLabel(strings.bonusTitle, 'bonus__title');
  const body = makeLabel(strings.bonusBody, 'bonus__body');

  card.append(eyebrow, heading, row, title, body);
  frame.append(card);
  section.append(frame);
}
