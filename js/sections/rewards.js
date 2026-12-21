import strings from '../strings.js';

function findYourRank(state) {
  if (state.view !== 'supporter') return null;
  const code = state.player?.creator_code;
  if (!code) return null;
  const row = (state.standings || []).find((entry) => entry.creator_code === code);
  return row && (row.rank === 1 || row.rank === 2 || row.rank === 3) ? row.rank : null;
}

function makeRibbon() {
  const wrap = document.createDocumentFragment();

  const ribbon = document.createElement('span');
  ribbon.className = 'rewards__ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  ribbon.textContent = strings.yourCreatorHere;

  const sr = document.createElement('span');
  sr.className = 'visually-hidden';
  sr.textContent = strings.yourCreatorHere;

  wrap.append(ribbon, sr);
  return wrap;
}

function makeImage(file, alt, width, height, className) {
  const img = document.createElement('img');
  if (className) img.className = className;
  img.src = `assets/${file}`;
  img.alt = alt;
  img.width = width;
  img.height = height;
  img.loading = 'lazy';
  return img;
}

/**
 * Renders "The Treasury" supporter rewards section.
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('rewards');
  if (!section) return;

  section.textContent = '';
  section.className = 'rewards';
  section.hidden = false;

  const yourRank = findYourRank(state);

  const head = document.createElement('div');
  head.className = 'rewards__head';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow rewards__eyebrow';
  eyebrow.textContent = strings.rewardsEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title rewards__title';
  title.textContent = strings.rewardsTitle;

  head.append(eyebrow, title);

  const rank1 = document.createElement('div');
  rank1.className = 'gold-frame rewards__rank1 glow-pulse';

  const rank1Inner = document.createElement('div');
  rank1Inner.className = 'rewards__rank1-inner';

  const rays = document.createElement('div');
  rays.className = 'rays rewards__rays';
  rays.setAttribute('aria-hidden', 'true');

  const rank1Label = document.createElement('p');
  rank1Label.className = 'rewards__label';
  rank1Label.textContent = strings.rank1Label;

  const rank1Art = document.createElement('div');
  rank1Art.className = 'rewards__rank1-art';
  rank1Art.append(
    makeImage('chest.webp', strings.altSuperChest, 150, 150, 'float rewards__img-chest'),
    makeImage(
      'royal-vanguard.webp',
      strings.altRoyalVanguard,
      150,
      150,
      'float rewards__img-vanguard',
    ),
  );

  const rank1Title = document.createElement('p');
  rank1Title.className = 'gold-text rewards__rank1-title';
  rank1Title.textContent = strings.reward1Title;

  const rank1Sub = document.createElement('p');
  rank1Sub.className = 'rewards__sub';
  rank1Sub.textContent = strings.reward1Sub;

  rank1Inner.append(rays, rank1Label, rank1Art, rank1Title, rank1Sub);
  if (yourRank === 1) rank1Inner.append(makeRibbon());
  rank1.append(rank1Inner);

  const grid = document.createElement('div');
  grid.className = 'rewards__grid';

  const rank2 = document.createElement('div');
  rank2.className = 'gold-frame is-silver rewards__small';
  const rank2Inner = document.createElement('div');
  rank2Inner.className = 'rewards__small-inner';
  const rank2Label = document.createElement('p');
  rank2Label.className = 'rewards__label rewards__label--silver';
  rank2Label.textContent = strings.rank2Label;
  const rank2Art = document.createElement('div');
  rank2Art.className = 'rewards__small-art';
  rank2Art.append(
    makeImage('chest.webp', strings.altSuperChest, 76, 76),
    makeImage('tropic-wave.webp', strings.altTropicWave, 76, 76),
  );
  const rank2Title = document.createElement('p');
  rank2Title.className = 'rewards__small-title';
  rank2Title.textContent = strings.reward2Title;
  rank2Inner.append(rank2Label, rank2Art, rank2Title);
  if (yourRank === 2) rank2Inner.append(makeRibbon());
  rank2.append(rank2Inner);

  const rank3 = document.createElement('div');
  rank3.className = 'gold-frame is-bronze rewards__small';
  const rank3Inner = document.createElement('div');
  rank3Inner.className = 'rewards__small-inner';
  const rank3Label = document.createElement('p');
  rank3Label.className = 'rewards__label rewards__label--bronze';
  rank3Label.textContent = strings.rank3Label;
  const rank3Art = document.createElement('div');
  rank3Art.className = 'rewards__small-art';
  rank3Art.append(makeImage('santa-suit.webp', strings.altSantaSuit, 92, 92));
  const rank3Title = document.createElement('p');
  rank3Title.className = 'rewards__small-title';
  rank3Title.textContent = strings.reward3Title;
  rank3Inner.append(rank3Label, rank3Art, rank3Title);
  if (yourRank === 3) rank3Inner.append(makeRibbon());
  rank3.append(rank3Inner);

  grid.append(rank2, rank3);

  const note = document.createElement('p');
  note.className = 'rewards__note';
  note.textContent = strings.rewardsNote;

  section.append(head, rank1, grid, note);
}
