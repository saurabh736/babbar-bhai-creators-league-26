import strings from '../strings.js';
import { creatorPhotoSrc } from '../creator-photo.js';

const numberFormat = new Intl.NumberFormat('en-IN');

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function initialsOfCode(code) {
  return String(code)
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function ordinal(value) {
  const rem100 = value % 100;
  const rem10 = value % 10;
  if (rem100 >= 11 && rem100 <= 13) return `${value}th`;
  if (rem10 === 1) return `${value}st`;
  if (rem10 === 2) return `${value}nd`;
  if (rem10 === 3) return `${value}rd`;
  return `${value}th`;
}

function eventPhase(event) {
  if (!event || !event.start || !event.end) return 'unknown';
  const start = Date.parse(event.start);
  const end = Date.parse(event.end);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'unknown';

  const now = Date.now();
  if (now < start) return 'before';
  if (now > end) return 'after';
  return 'during';
}

function formatStartDate(event) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(event.start));
}

function findRow(state, code) {
  return (state.standings || []).find((row) => row.creator_code === code) || null;
}

function findCreator(state, code) {
  return (state.creators || []).find((creator) => creator.code === code) || null;
}

function makeTeamHead(state) {
  const head = document.createElement('div');
  head.className = 'panel__team-head';

  const left = document.createElement('div');
  const label = document.createElement('div');
  label.className = 'panel__label';
  label.textContent = strings.yourTeam;
  const name = document.createElement('div');
  name.className = 'panel__team-name';
  name.textContent = state.player?.team_name || '';
  left.append(label, name);

  const id = document.createElement('div');
  id.className = 'panel__id';
  id.textContent = `ID: ${state.player?.short_id || ''}`;

  head.append(left, id);
  return head;
}

function makeStarsBar(stars) {
  const wrap = document.createElement('div');
  wrap.className = 'panel__stars';

  const head = document.createElement('div');
  head.className = 'panel__stars-head';

  const label = document.createElement('span');
  label.textContent = strings.starsReady;

  const value = document.createElement('b');
  value.className = 'gold-text panel__stars-value';
  value.textContent = `${stars} / 30`;

  head.append(label, value);

  const bar = document.createElement('div');
  bar.className = 'panel__bar';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '30');
  bar.setAttribute('aria-valuenow', String(stars));
  bar.setAttribute('aria-label', strings.starsReady);

  const fill = document.createElement('div');
  fill.className = 'panel__bar-fill';
  fill.style.setProperty('width', `${Math.min(100, (stars / 30) * 100)}%`);
  bar.append(fill);

  wrap.append(head, bar);
  return wrap;
}

function renderNocreator(section, state) {
  const stars = state.player?.stars_contributed ?? 0;
  const phase = eventPhase(state.event);

  const card = document.createElement('div');
  card.className = 'gold-frame panel__card';

  const inner = document.createElement('div');
  inner.className = 'panel__card-inner';
  inner.append(makeTeamHead(state), makeStarsBar(stars));
  card.append(inner);

  if (phase === 'after') {
    const over = document.createElement('div');
    over.className = 'gold-frame panel__card';
    const overInner = document.createElement('div');
    overInner.className = 'panel__card-inner';
    const text = document.createElement('p');
    text.className = 'panel__event-over';
    text.textContent = strings.eventOverSeeYou;
    overInner.append(text);
    over.append(overInner);
    section.append(card, over);
    return;
  }

  const missing = document.createElement('div');
  missing.className = 'panel__missing glow-pulse';

  const label = document.createElement('div');
  label.className = 'panel__missing-label';
  label.textContent = strings.missingOutLabel;

  const title = document.createElement('div');
  title.className = 'panel__missing-title';
  title.textContent = strings.missingOutTitle;

  const body = document.createElement('p');
  body.className = 'panel__missing-body';
  if (phase === 'before') {
    body.textContent = strings.pickingOpensOn.replace('{date}', formatStartDate(state.event));
  } else {
    body.textContent =
      stars > 0
        ? strings.missingOutBody.replace('{n}', String(stars))
        : strings.missingOutBodyZero;
  }

  const button = document.createElement('a');
  button.className = 'panel__missing-btn';
  button.href = '#creators';
  button.textContent = strings.chooseYourCreator;

  missing.append(label, title, body, button);

  section.append(card, missing);
}

function makeMedal(creator, code) {
  const frame = document.createElement('div');
  frame.className = 'gold-frame panel__medal';

  const inner = document.createElement('div');
  inner.className = 'panel__medal-inner';

  const initials = creator ? initialsOf(creator.name) : initialsOfCode(code);

  const photoSrc = creator ? creatorPhotoSrc(creator) : null;

  if (photoSrc) {
    const img = document.createElement('img');
    img.className = 'panel__medal-img';
    img.src = photoSrc;
    img.alt = strings.creatorPhotoAlt.replace('{name}', creator.name);
    img.width = 320;
    img.height = 320;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.remove();
      inner.textContent = initials;
    });
    inner.append(img);
  } else {
    inner.textContent = initials;
  }

  frame.append(inner);
  return frame;
}

function makeStat(valueText, labelText, gold) {
  const box = document.createElement('div');
  box.className = 'panel__stat';

  const value = document.createElement('div');
  value.className = gold ? 'gold-text panel__stat-value' : 'panel__stat-value';
  value.textContent = valueText;

  const label = document.createElement('div');
  label.className = 'panel__stat-label';
  label.textContent = labelText;

  box.append(value, label);
  return box;
}

function makeRewardImage(file) {
  const img = document.createElement('img');
  img.className = 'panel__reward-img';
  img.src = `assets/${file}`;
  img.alt = '';
  img.width = 44;
  img.height = 44;
  return img;
}

function endedRewardText(rank, stars) {
  if (rank != null && rank <= 3) {
    if (stars >= 1) return strings.endedTopQualified.replace('{ordinal}', ordinal(rank));
    return strings.endedTopNotQualified;
  }
  if (rank != null) return strings.endedOther.replace('{ordinal}', ordinal(rank));
  return strings.rewardNotRanked;
}

function makeReward(rank, stars, phase) {
  const reward = document.createElement('div');
  reward.className = 'panel__reward';

  const text = document.createElement('div');
  text.className = 'panel__reward-text';

  if (phase === 'after') {
    text.textContent = endedRewardText(rank, stars);
    reward.append(text);
    return reward;
  }

  if (rank === 1) {
    reward.append(makeRewardImage('chest.webp'), makeRewardImage('royal-vanguard.webp'));
    text.textContent = strings.rewardRank1;
  } else if (rank === 2) {
    reward.append(makeRewardImage('chest.webp'), makeRewardImage('tropic-wave.webp'));
    text.textContent = strings.rewardRank2;
  } else if (rank === 3) {
    reward.append(makeRewardImage('santa-suit.webp'));
    text.textContent = strings.rewardRank3;
  } else if (rank != null) {
    text.textContent = strings.rewardLower;
  } else {
    text.textContent = strings.rewardNotRanked;
  }

  reward.append(text);
  return reward;
}

function renderSupporter(section, state) {
  const player = state.player || {};
  const stars = player.stars_contributed ?? 0;
  const code = player.creator_code;
  const row = findRow(state, code);
  const creator = findCreator(state, code);
  const rank = row ? row.rank : null;
  const totalStars = row ? row.total_stars : 0;
  const supporters = row ? row.supporter_count : 0;
  const phase = eventPhase(state.event);
  const displayName = creator ? creator.name : code;

  const frame = document.createElement('div');
  frame.className = 'gold-frame panel__card panel__supporter glow-pulse';

  const inner = document.createElement('div');
  inner.className = 'panel__card-inner panel__supporter-inner';

  inner.append(makeTeamHead(state));

  const creatorRow = document.createElement('div');
  creatorRow.className = 'panel__creator';

  const medal = makeMedal(creator, code);

  const info = document.createElement('div');
  info.className = 'panel__creator-info';
  const infoLabel = document.createElement('div');
  infoLabel.className = 'panel__label';
  infoLabel.textContent = strings.yourCreator;
  const name = document.createElement('div');
  name.className = 'gold-text panel__creator-name';
  name.textContent = displayName;
  info.append(infoLabel, name);

  const rankBlock = document.createElement('div');
  rankBlock.className = 'panel__rank';
  const rankLabel = document.createElement('div');
  rankLabel.className = 'panel__rank-label';
  rankLabel.textContent = strings.rank;

  if (rank != null) {
    const rankValue = document.createElement('div');
    rankValue.className = 'gold-text panel__rank-value';
    rankValue.textContent = `#${rank}`;
    rankValue.setAttribute('aria-label', `${strings.rank} ${rank}`);
    rankBlock.append(rankLabel, rankValue);
  } else {
    const rankNote = document.createElement('div');
    rankNote.className = 'panel__rank-note';
    rankNote.textContent = strings.notRanked;
    rankBlock.append(rankLabel, rankNote);
  }

  creatorRow.append(medal, info, rankBlock);
  inner.append(creatorRow);

  const stats = document.createElement('div');
  stats.className = 'panel__stats';
  stats.append(
    makeStat(`${stars}/30`, strings.yourStars, true),
    makeStat(numberFormat.format(totalStars), strings.creatorStars, false),
    makeStat(numberFormat.format(supporters), strings.supporters, false),
  );
  inner.append(stats);

  inner.append(makeReward(rank, stars, phase));

  frame.append(inner);
  section.append(frame);
}

/**
 * Renders the player panel (hidden for public visitors).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('panel');
  if (!section) return;

  section.textContent = '';

  if (state.view === 'public') {
    section.hidden = true;
    section.className = '';
    return;
  }

  section.hidden = false;
  section.className = 'panel';

  const heading = document.createElement('h2');
  heading.className = 'visually-hidden';
  heading.id = 'panel-heading';
  heading.tabIndex = -1;
  heading.textContent = strings.panelHeading;
  section.append(heading);

  if (state.view === 'nocreator') {
    renderNocreator(section, state);
  } else {
    renderSupporter(section, state);
  }
}
