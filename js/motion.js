const blockedRevealClasses = ['rays', 'sparkle', 'ticker__track', 'visually-hidden', 'podium'];

let revealObserver = null;
let batteryObserver = null;
const batteryObserved = new WeakSet();

function setupReveal() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );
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

  document.documentElement.classList.add('js-motion');
  setupReveal();
  setupBattery();
}
