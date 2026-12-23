// Never reveal these: they animate on their own (rays, sparkle, ticker, podium) or they can be
// taller than the screen (the creator list), where a reveal would hide a whole screenful.
const blockedRevealClasses = [
  'rays',
  'sparkle',
  'ticker__track',
  'visually-hidden',
  'podium',
  'creators__list',
  'creators__grid',
];

let revealObserver = null;
let batteryObserver = null;
let sweepQueued = false;
let sweepListening = false;
const batteryObserved = new WeakSet();

function markVisible(block) {
  block.classList.add('is-visible');
  revealObserver.unobserve(block);
}

// A fast scroll can jump a block clean over the viewport, and the last block of the page can
// stop inside the bottom margin, so neither ever gets an intersection entry. This catches up
// every block whose top edge has already reached the viewport.
function revealPassedBlocks() {
  for (const block of document.querySelectorAll('.reveal:not(.is-visible)')) {
    if (block.getBoundingClientRect().top < window.innerHeight) markVisible(block);
  }
}

function scheduleRevealSweep() {
  if (sweepQueued) return;
  sweepQueued = true;
  requestAnimationFrame(() => {
    sweepQueued = false;
    revealPassedBlocks();
  });
}

function setupReveal() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        let any = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          markVisible(entry.target);
          any = true;
        }
        if (any) revealPassedBlocks();
      },
      // threshold 0 with a short bottom margin reveals an element as soon as its top edge enters
      // the viewport, so a container of any height (a long list, an open accordion) still reveals.
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    );
  }

  if (!sweepListening) {
    sweepListening = true;
    window.addEventListener('scroll', scheduleRevealSweep, { passive: true });
  }

  for (const section of document.querySelectorAll('section[id]')) {
    if (section.id === 'header' || section.hidden) continue;

    for (const block of section.children) {
      if (!(block instanceof HTMLElement)) continue;
      if (block.hidden) continue;
      if (blockedRevealClasses.some((name) => block.classList.contains(name))) continue;
      if (block.classList.contains('reveal') && block.classList.contains('is-visible')) continue;

      block.classList.add('reveal');
      if (!block.classList.contains('is-visible')) revealObserver.observe(block);
    }
  }

  // Also observe nested reveal blocks (e.g. individual creator rows).
  for (const block of document.querySelectorAll('.reveal:not(.is-visible)')) {
    revealObserver.observe(block);
  }

  revealPassedBlocks();
}

function setupBattery() {
  if (!batteryObserver) {
    batteryObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        }
      },
      { threshold: 0 },
    );
  }

  for (const section of document.querySelectorAll('section[id]')) {
    if (section.id === 'header') continue;
    if (batteryObserved.has(section)) continue;
    batteryObserved.add(section);
    batteryObserver.observe(section);
  }
}

/**
 * Sets up scroll reveal and off-screen animation pausing (skipped under reduce-motion).
 */
export function setupMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Without IntersectionObserver no block would ever be marked visible, so skip the motion
  // class and the reveal classes entirely: the page stays fully visible, like with no JS.
  if (!('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js-motion');
  setupReveal();
  setupBattery();
}
