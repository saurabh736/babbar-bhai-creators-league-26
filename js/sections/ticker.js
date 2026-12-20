import strings from '../strings.js';

/**
 * Renders the scrolling gold ticker band.
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('ticker');
  if (!section) return;

  section.textContent = '';
  section.className = 'ticker';
  section.setAttribute('aria-hidden', 'true');

  const track = document.createElement('div');
  track.className = 'ticker__track';
  track.textContent = `${strings.ticker} ${strings.ticker}`;

  section.append(track);
}
