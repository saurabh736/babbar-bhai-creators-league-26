import strings from '../strings.js';

const dayMs = 24 * 60 * 60 * 1000;
const hourMs = 60 * 60 * 1000;
const minuteMs = 60 * 1000;
const secondMs = 1000;

let appState = null;
let meta = null;
let refs = null;
let intervalId = null;
let lastAriaMinute = -1;

function parseDate(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function hasValidDates(event) {
  return Boolean(event) && parseDate(event.start) !== null && parseDate(event.end) !== null;
}

function computeState(event) {
  if (!event) return 'unknown';
  const start = parseDate(event.start);
  if (start === null) return 'unknown';
  const end = parseDate(event.end);

  const now = Date.now();
  if (now < start) return 'before';
  if (end !== null && now > end) return 'after';
  if (end === null) return 'noend';
  return 'during';
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function buildDateLine(event) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  });
  const startParts = formatter.formatToParts(new Date(event.start));
  const endParts = formatter.formatToParts(new Date(event.end));
  const part = (parts, type) => parts.find((p) => p.type === type)?.value || '';

  const startDay = part(startParts, 'day');
  const endDay = part(endParts, 'day');
  const startMonth = part(startParts, 'month');
  const endMonth = part(endParts, 'month');

  const timeZoneLabel = 'IST';

  const range =
    startMonth === endMonth
      ? `${startDay} to ${endDay} ${endMonth}`
      : `${startDay} ${startMonth} to ${endDay} ${endMonth}`;

  return `${range} · ${timeZoneLabel}`;
}

function describeRemaining(countdownState, remaining) {
  const days = Math.floor(remaining / dayMs);
  const hours = Math.floor((remaining % dayMs) / hourMs);
  const minutes = Math.floor((remaining % hourMs) / minuteMs);
  const prefix = countdownState === 'before' ? 'Event starts in' : 'Event ends in';

  const parts = [];
  if (days) parts.push(`${days} day${days === 1 ? '' : 's'}`);
  if (hours) parts.push(`${hours} hour${hours === 1 ? '' : 's'}`);
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? '' : 's'}`);
  return parts.length ? `${prefix} ${parts.join(' ')}` : prefix;
}

function createFullDom(slot, event) {
  const root = document.createElement('div');
  root.className = 'countdown countdown--full';

  const label = document.createElement('p');
  label.className = 'countdown__label eyebrow';

  const grid = document.createElement('div');
  grid.className = 'countdown__grid';
  grid.setAttribute('aria-hidden', 'true');

  const values = {};
  for (const unit of ['days', 'hours', 'mins', 'secs']) {
    const box = document.createElement('div');
    box.className = 'countdown__box gold-frame';

    const inner = document.createElement('div');
    inner.className = 'countdown__box-inner';

    const value = document.createElement('span');
    value.className = 'countdown__value gold-text';

    const unitEl = document.createElement('span');
    unitEl.className = 'countdown__unit';
    unitEl.textContent = strings[unit];

    inner.append(value, unitEl);
    box.append(inner);
    grid.append(box);
    values[unit] = value;
  }

  const date = document.createElement('p');
  date.className = 'countdown__date';
  if (hasValidDates(event)) {
    date.textContent = buildDateLine(event);
  } else {
    date.hidden = true;
  }

  const sr = document.createElement('p');
  sr.className = 'countdown__sr visually-hidden';
  sr.setAttribute('aria-live', 'polite');

  root.append(label, grid, date, sr);
  slot.append(root);

  refs = { compact: false, label, grid, date, sr, values };
}

function createCompactDom(slot) {
  const root = document.createElement('div');
  root.className = 'countdown countdown--compact';

  const line = document.createElement('p');
  line.className = 'countdown__line';
  line.setAttribute('aria-hidden', 'true');

  const sr = document.createElement('p');
  sr.className = 'countdown__sr visually-hidden';
  sr.setAttribute('aria-live', 'polite');

  root.append(line, sr);
  slot.append(root);

  refs = { compact: true, line, sr };
}

function updateDom(countdownState, remaining) {
  if (refs.compact) {
    if (countdownState === 'after') {
      refs.line.textContent = strings.eventOver;
      refs.sr.textContent = strings.eventOver;
      return;
    }
    const days = Math.floor(remaining / dayMs);
    const hours = Math.floor((remaining % dayMs) / hourMs);
    const mins = Math.floor((remaining % hourMs) / minuteMs);
    const label = countdownState === 'before' ? strings.startsIn : strings.endsIn;
    refs.line.textContent = `${label} ${days}${strings.daysShort} ${pad(hours)}${strings.hoursShort} ${pad(mins)}${strings.minsShort}`;
  } else {
    refs.label.textContent =
      countdownState === 'before'
        ? strings.startsIn
        : countdownState === 'after'
          ? strings.eventOver
          : strings.endsIn;
    refs.grid.hidden = countdownState === 'after';

    if (countdownState !== 'after') {
      const days = Math.floor(remaining / dayMs);
      const hours = Math.floor((remaining % dayMs) / hourMs);
      const mins = Math.floor((remaining % hourMs) / minuteMs);
      const secs = Math.floor((remaining % minuteMs) / secondMs);
      refs.values.days.textContent = pad(days);
      refs.values.hours.textContent = pad(hours);
      refs.values.mins.textContent = pad(mins);
      refs.values.secs.textContent = pad(secs);
    }
  }

  updateAria(countdownState, remaining);
}

function updateAria(countdownState, remaining) {
  const minute = Math.floor(Date.now() / minuteMs);

  if (countdownState === 'after') {
    refs.sr.textContent = strings.eventOver;
    lastAriaMinute = minute;
    return;
  }
  if (minute === lastAriaMinute) return;

  lastAriaMinute = minute;
  refs.sr.textContent = describeRemaining(countdownState, remaining);
}

function tick() {
  if (!appState || !meta || !refs) return;
  if (document.hidden) return;

  const countdownState = computeState(appState.event);
  if (countdownState !== meta.countdownState) {
    render(appState);
    return;
  }
  if (countdownState === 'after' || countdownState === 'unknown') return;

  const remaining = Math.max(0, meta.target - Date.now());
  updateDom(countdownState, remaining);
}

function start() {
  if (intervalId) return;
  intervalId = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', onVisibilityChange);
}

function stop() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  document.removeEventListener('visibilitychange', onVisibilityChange);
}

function onVisibilityChange() {
  if (!document.hidden) tick();
}

/**
 * Renders the countdown into the hero's countdown slot.
 * @param {object} state Shared app state.
 */
export function render(state) {
  appState = state;

  const slot = document.querySelector('.countdown-slot');
  if (!slot) return;

  const countdownState = computeState(state.event);
  if (countdownState === 'unknown' || countdownState === 'noend' || !state.event) {
    stop();
    slot.remove();
    return;
  }

  const target =
    countdownState === 'before' ? Date.parse(state.event.start) : Date.parse(state.event.end);
  if (!Number.isFinite(target)) {
    stop();
    slot.remove();
    return;
  }

  slot.textContent = '';
  const compact = state.view !== 'public';
  if (compact) {
    createCompactDom(slot);
  } else {
    createFullDom(slot, state.event);
  }

  meta = { countdownState, target, compact };
  updateDom(countdownState, Math.max(0, target - Date.now()));
  start();
}
