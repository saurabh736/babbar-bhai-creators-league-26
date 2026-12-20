import strings from '../strings.js';

const SPARKLE_PATH = 'M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10Z';
const SVG_NS = 'http://www.w3.org/2000/svg';

function makeSparkle(modifier) {
  const span = document.createElement('span');
  span.className = `sparkle ${modifier}`;
  span.setAttribute('aria-hidden', 'true');

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', SPARKLE_PATH);
  svg.append(path);
  span.append(svg);
  return span;
}

function makeBabbarImage(className, displaySize) {
  const img = document.createElement('img');
  img.className = `${className} float`;
  img.src = 'assets/babbar.png';
  img.alt = strings.babbarAlt;
  img.width = displaySize;
  img.height = displaySize;
  img.setAttribute('fetchpriority', 'high');
  return img;
}

function makeTitle() {
  const title = document.createElement('h1');
  title.className = 'hero__title display';

  const cream = document.createElement('span');
  cream.className = 'hero__title-cream';
  cream.textContent = strings.babbarBhais;

  const gold = document.createElement('span');
  gold.className = 'hero__title-gold gold-text';
  gold.textContent = strings.revenge;

  title.append(cream, gold);
  return title;
}

function buildFullHero(section) {
  section.className = 'hero hero--public';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow hero__eyebrow';
  eyebrow.textContent = strings.hitwicketPresents;

  const tagline = document.createElement('p');
  tagline.className = 'hero__tagline';
  tagline.textContent = strings.tagline;

  const art = document.createElement('div');
  art.className = 'hero__art';

  const rays = document.createElement('div');
  rays.className = 'rays';
  rays.setAttribute('aria-hidden', 'true');

  const glow = document.createElement('div');
  glow.className = 'hero__glow';
  glow.setAttribute('aria-hidden', 'true');

  art.append(rays);
  art.append(makeSparkle('sparkle--1'));
  art.append(makeSparkle('sparkle--2'));
  art.append(makeSparkle('sparkle--3'));
  art.append(makeSparkle('sparkle--4'));
  art.append(glow);
  art.append(makeBabbarImage('hero__img', 390));

  const hook = document.createElement('p');
  hook.className = 'hero__hook';
  hook.append(`${strings.storyHook} `);
  const hinglish = document.createElement('span');
  hinglish.className = 'gold-text hero__hook-gold';
  hinglish.textContent = strings.storyHinglish;
  hook.append(hinglish);

  const countdownSlot = document.createElement('div');
  countdownSlot.className = 'countdown-slot';

  section.append(eyebrow, makeTitle(), tagline, art, hook, countdownSlot);
}

function buildCompactHero(section) {
  section.className = 'hero hero--compact';

  const rays = document.createElement('div');
  rays.className = 'rays';
  rays.setAttribute('aria-hidden', 'true');

  const row = document.createElement('div');
  row.className = 'hero__row';

  const main = document.createElement('div');
  main.className = 'hero__main';

  const countdownSlot = document.createElement('div');
  countdownSlot.className = 'countdown-slot';

  main.append(countdownSlot, makeTitle());

  row.append(main, makeBabbarImage('hero__img', 220));

  section.append(rays);
  section.append(makeSparkle('sparkle--c1'));
  section.append(makeSparkle('sparkle--c2'));
  section.append(row);
}

/**
 * Renders the hero (full for public, compact for in-game views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('hero');
  if (!section) return;

  section.textContent = '';

  if (state.view === 'public') {
    buildFullHero(section);
  } else {
    buildCompactHero(section);
  }
}
