import strings from '../strings.js';

const stepData = [
  { title: strings.howStep1Title, body: strings.howStep1Body },
  { title: strings.howStep2Title, body: strings.howStep2Body },
  { title: strings.howStep3Title, body: strings.howStep3Body },
  { title: strings.howStep4Title, body: strings.howStep4Body },
];

/**
 * Renders the "How it works" section (all views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('how');
  if (!section) return;

  section.textContent = '';
  section.className = 'how';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow how__eyebrow';
  eyebrow.textContent = strings.howEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title how__title';
  title.textContent = strings.howTitle;

  const list = document.createElement('div');
  list.className = 'how__list';

  stepData.forEach((step, index) => {
    const item = document.createElement('div');
    item.className = 'card how__step';

    const medal = document.createElement('div');
    medal.className = 'gold-frame how__medal';
    medal.textContent = strings.romanNumerals[index];

    const body = document.createElement('div');
    body.className = 'how__step-body';

    const stepTitle = document.createElement('p');
    stepTitle.className = 'how__step-title';
    stepTitle.textContent = step.title;

    const stepBody = document.createElement('p');
    stepBody.className = 'how__step-text';
    stepBody.textContent = step.body;

    body.append(stepTitle, stepBody);
    item.append(medal, body);
    list.append(item);
  });

  section.append(eyebrow, title, list);
}
