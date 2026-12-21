import strings from '../strings.js';

/**
 * Renders "The Legend" card (all views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('legend');
  if (!section) return;

  section.textContent = '';
  section.className = 'legend';

  const frame = document.createElement('div');
  frame.className = 'gold-frame legend__frame';

  const inner = document.createElement('div');
  inner.className = 'legend__inner';

  const image = document.createElement('img');
  image.className = 'legend__img';
  image.src = 'assets/babbar.webp';
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  image.width = 230;
  image.height = 230;

  const body = document.createElement('div');
  body.className = 'legend__body';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow legend__eyebrow';
  eyebrow.textContent = strings.legendEyebrow;

  const title = document.createElement('h2');
  title.className = 'gold-text legend__title';
  title.textContent = strings.legendTitle;

  const text = document.createElement('p');
  text.className = 'legend__text';
  text.textContent = strings.legendText;

  const goldLine = document.createElement('p');
  goldLine.className = 'legend__gold';
  goldLine.textContent = strings.legendGold;

  body.append(eyebrow, title, text, goldLine);
  inner.append(image, body);
  frame.append(inner);
  section.append(frame);
}
