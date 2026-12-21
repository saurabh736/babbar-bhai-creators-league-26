import strings from '../strings.js';
import { VIDEOS } from '../config.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const EMBED_BASE = 'https://www.youtube-nocookie.com/embed/';
const EMBED_PARAMS = '?autoplay=1&playsinline=1&rel=0&modestbranding=1';

// The one playing card, so starting another turns it back into its poster.
let active = null;

function makePlayIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('videos__play-icon');

  const triangle = document.createElementNS(SVG_NS, 'path');
  triangle.setAttribute('d', 'M9 6.5v11l9-5.5z');
  triangle.setAttribute('fill', 'currentColor');

  svg.append(triangle);
  return svg;
}

function stopActive() {
  if (!active) return;
  active.iframe.remove();
  active.poster.hidden = false;
  active = null;
}

function startPlayback(video, media, poster) {
  stopActive();

  const iframe = document.createElement('iframe');
  iframe.className = 'videos__iframe';
  iframe.title = video.title;
  iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

  // The iframe has no width/height attributes: .videos__iframe sizes it
  // (position absolute, inset 0, width/height 100%), so YouTube fills the
  // wrapper's rendered box. Reading getBoundingClientRect() here used to pin
  // the player to a pixel size measured while the section was still animating
  // in, which left it small in the top-left with black bars on the right and
  // bottom. The poster tap already happens long after the entrance animation
  // ends, so the wrapper is at its final size when the player is created.
  poster.hidden = true;
  media.append(iframe);
  void iframe.getBoundingClientRect();
  iframe.src = `${EMBED_BASE}${video.id}${EMBED_PARAMS}`;

  active = { iframe, poster };
  iframe.focus();
}

function makePosterButton(video, media) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'videos__poster';
  button.setAttribute('aria-label', strings.playVideo.replace('{title}', video.title));

  const img = document.createElement('img');
  img.className = 'videos__img';
  img.src = `assets/video-${video.id}.webp`;
  img.alt = '';
  img.width = video.format === 'wide' ? 960 : 540;
  img.height = video.format === 'wide' ? 540 : 960;
  img.loading = 'lazy';

  const play = document.createElement('span');
  play.className = 'videos__play';
  play.setAttribute('aria-hidden', 'true');
  play.append(makePlayIcon());

  button.append(img, play);
  button.addEventListener('click', () => startPlayback(video, media, button));
  return button;
}

function makeCard(video) {
  const item = document.createElement('article');
  item.className = `videos__item videos__item--${video.format} reveal`;

  const frame = document.createElement('div');
  frame.className = 'gold-frame videos__frame';

  const media = document.createElement('div');
  media.className = 'videos__media';
  media.append(makePosterButton(video, media));

  frame.append(media);

  const name = document.createElement('h3');
  name.className = 'videos__name';
  name.textContent = video.title;

  const hint = document.createElement('p');
  hint.className = 'videos__hint';
  hint.textContent = strings.tapToPlay;

  item.append(frame, name, hint);
  return item;
}

function buildBlock(videos) {
  const block = document.createElement('div');
  block.className = 'videos__block';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow videos__eyebrow';
  eyebrow.textContent = strings.videosEyebrow;

  const title = document.createElement('h2');
  title.className = 'section-title videos__title';
  title.textContent = videos.length === 1 ? strings.videosTitleSingle : strings.videosTitleMany;

  const list = document.createElement('div');
  list.className = 'videos__list';
  for (const video of videos) {
    list.append(makeCard(video));
  }

  block.append(eyebrow, title, list);
  return block;
}

/**
 * Renders the event videos: after the ticker in the public view, or inside the
 * Legend card in the in-game views. Never both at once; nothing if VIDEOS is empty.
 * @param {object} state Shared app state.
 */
export function render(state) {
  active = null;

  const section = document.getElementById('videos');
  if (section) {
    section.textContent = '';
    section.hidden = true;
  }

  const inLegend = document.querySelector('#legend .videos__block');
  if (inLegend) inLegend.remove();

  const videos = Array.isArray(VIDEOS) ? VIDEOS : [];
  if (videos.length === 0) return;

  const block = buildBlock(videos);

  if (state.view === 'public') {
    if (!section) return;
    section.hidden = false;
    section.className = 'videos';
    section.append(block);
    return;
  }

  const legendBody = document.querySelector('#legend .legend__body');
  if (legendBody) legendBody.append(block);
}
