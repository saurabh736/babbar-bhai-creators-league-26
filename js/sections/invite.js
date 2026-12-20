import strings from '../strings.js';
import { STORE_LINKS } from '../config.js';

function makeExternalLink(url, className, text) {
  const link = document.createElement('a');
  link.className = className;
  link.href = url;
  link.textContent = text;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

/**
 * Renders the royal invitation card (public view only).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('invite');
  if (!section) return;

  section.textContent = '';
  if (state.view !== 'public') {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  section.className = 'invite';

  const frame = document.createElement('div');
  frame.className = 'gold-frame invite__frame';

  const inner = document.createElement('div');
  inner.className = 'invite__inner';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = strings.inviteEyebrow;

  const title = document.createElement('h2');
  title.className = 'gold-text invite__title';
  title.textContent = strings.inviteTitle;

  const intro = document.createElement('p');
  intro.className = 'invite__intro';
  intro.textContent = strings.inviteIntro;

  const steps = document.createElement('ol');
  steps.className = 'invite__steps';
  for (const stepText of [strings.inviteStep1, strings.inviteStep2, strings.inviteStep3]) {
    const item = document.createElement('li');
    item.className = 'invite__step';

    const medallion = document.createElement('span');
    medallion.className = 'gold-btn invite__step-num';
    medallion.textContent = String(steps.children.length + 1);

    const label = document.createElement('span');
    label.className = 'invite__step-text';
    label.textContent = stepText;

    item.append(medallion, label);
    steps.append(item);
  }

  const actions = document.createElement('div');
  actions.className = 'invite__actions';
  actions.append(
    makeExternalLink(STORE_LINKS.googlePlay, 'gold-btn invite__btn', strings.googlePlay),
    makeExternalLink(STORE_LINKS.appStore, 'btn-outline invite__btn', strings.appStore),
  );

  inner.append(eyebrow, title, intro, steps, actions);
  frame.append(inner);
  section.append(frame);
}
