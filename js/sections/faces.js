import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function makeFace(creator) {
  const face = document.createElement('span');
  face.className = 'gold-frame faces__face';

  const inner = document.createElement('span');
  inner.className = 'faces__face-inner';

  const photoSrc = creatorPhotoSrc(creator);

  if (photoSrc) {
    const img = document.createElement('img');
    img.src = photoSrc;
    img.alt = '';
    img.width = 48;
    img.height = 48;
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

  face.append(inner);
  return face;
}

/**
 * Renders the moving strip of creator faces just below the hero.
 * Shown in the public and no-creator views; hidden in the supporter view.
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('faces');
  if (!section) return;

  section.className = 'faces';

  const creators = state.creators || [];

  // Hidden for the supporter view, and until the creator list has loaded (so the
  // count in the label is never a temporary "0").
  if (state.view === 'supporter' || creators.length === 0) {
    section.hidden = true;
    return;
  }
  section.hidden = false;

  const count = creators.length;

  section.textContent = '';

  const link = document.createElement('a');
  link.className = 'faces__link';
  link.href = '#creators';
  link.setAttribute('aria-label', strings.facesLabel.replace('{count}', String(count)));

  const label = document.createElement('span');
  label.className = 'faces__label';
  label.setAttribute('aria-hidden', 'true');
  label.textContent = strings.facesLabel.replace('{count}', String(count));

  const marquee = document.createElement('span');
  marquee.className = 'faces__marquee';
  marquee.setAttribute('aria-hidden', 'true');

  const track = document.createElement('span');
  track.className = 'faces__track';
  track.setAttribute('aria-hidden', 'true');

  if (creators.length > 0) {
    // Two copies make the sideways loop seamless.
    for (const creator of creators) track.append(makeFace(creator));
    for (const creator of creators) track.append(makeFace(creator));
  }

  marquee.append(track);
  link.append(label, marquee);
  section.append(link);
}
