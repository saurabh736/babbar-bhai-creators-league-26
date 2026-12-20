import strings from '../strings.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeGiftIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('bonus__icon');

  const box = document.createElementNS(SVG_NS, 'rect');
  box.setAttribute('x', '3');
  box.setAttribute('y', '9');
  box.setAttribute('width', '18');
  box.setAttribute('height', '12');
  box.setAttribute('rx', '1.5');

  const ribbon = document.createElementNS(SVG_NS, 'path');
  ribbon.setAttribute(
    'd',
    'M3 13h18M12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1c2-4 6-4 6-1s-6 1-6 1',
  );

  svg.append(box, ribbon);
  return svg;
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

  const card = document.createElement('div');
  card.className = 'bonus__card glow-pulse';
  card.append(makeGiftIcon());

  const text = document.createElement('div');
  text.className = 'bonus__text';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow bonus__eyebrow';
  eyebrow.textContent = strings.bonusEyebrow;

  const title = document.createElement('p');
  title.className = 'bonus__title';
  title.textContent = strings.bonusTitle;

  const body = document.createElement('p');
  body.className = 'bonus__body';
  body.textContent = strings.bonusBody;

  text.append(eyebrow, title, body);
  card.append(text);
  section.append(card);
}
