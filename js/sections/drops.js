import strings from '../strings.js';
import { SOCIAL_LINKS } from '../config.js';
import { makeInstagramIcon, makeYouTubeIcon } from '../icons.js';

function makeSocialButton(href, label, makeIcon) {
  const link = document.createElement('a');
  link.className = 'btn-outline drops__btn';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const text = document.createElement('span');
  text.textContent = label;

  link.append(makeIcon('drops__icon'), text);
  return link;
}

/**
 * Renders the "Daily drops" strip just above the footer (all views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('drops');
  if (!section) return;

  section.textContent = '';
  section.className = 'drops';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow drops__eyebrow';
  eyebrow.textContent = strings.dropsEyebrow;

  const line = document.createElement('p');
  line.className = 'drops__line';
  line.textContent = strings.dropsLine;

  const actions = document.createElement('div');
  actions.className = 'drops__actions';
  actions.append(
    makeSocialButton(SOCIAL_LINKS.instagram, strings.dropsInstagram, makeInstagramIcon),
    makeSocialButton(SOCIAL_LINKS.youtube, strings.dropsYouTube, makeYouTubeIcon),
  );

  section.append(eyebrow, line, actions);
}
