import strings from '../strings.js';

const viewTargets = {
  public: 'invite',
  nocreator: 'creators',
  supporter: 'standings',
};

const viewLabels = {
  public: strings.getTheGame,
  nocreator: strings.pickYourCreator,
  supporter: strings.standings,
};

function isAfterEvent(event) {
  if (!event || !event.end) return false;
  const end = Date.parse(event.end);
  return Number.isFinite(end) && Date.now() > end;
}

/**
 * Renders the sticky header for the current view.
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('header');
  if (!section) return;

  section.textContent = '';
  section.className = 'header';

  const brand = document.createElement('div');
  brand.className = 'header__brand';

  const logo = document.createElement('img');
  logo.className = 'header__logo';
  logo.src = 'assets/logo-160.webp';
  logo.alt = '';
  logo.width = 40;
  logo.height = 40;

  const title = document.createElement('div');
  title.className = 'header__title';
  const [firstLine, secondLine] = strings.headerTitle.split(' ');
  const lineOne = document.createElement('span');
  lineOne.className = 'header__title-line gold-text';
  lineOne.textContent = firstLine;
  const lineTwo = document.createElement('span');
  lineTwo.className = 'header__title-line gold-text';
  lineTwo.textContent = secondLine;
  title.append(lineOne, lineTwo);

  brand.append(logo, title);

  const cta = document.createElement('a');
  cta.className = 'gold-btn header__cta';
  cta.href = `#${viewTargets[state.view]}`;
  cta.textContent =
    state.view === 'supporter' && isAfterEvent(state.event)
      ? strings.finalTitle
      : viewLabels[state.view];

  section.append(brand, cta);
}
