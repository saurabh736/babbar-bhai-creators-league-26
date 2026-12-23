const params = new URLSearchParams(window.location.search);

// Bump VERSION and the ?v= query params on css/style.css and js/app.js in index.html together.
export const VERSION = '0.9.22';

// Follower counts below this are shown as icons only, without a number.
export const MIN_FOLLOWERS_SHOWN = 1000;

// tools/build.mjs flips this to true in dist/js/config.js, so a built site always
// runs in real mode even on localhost (js/mock.js is not shipped in dist/).
export const IS_BUILD = false;

// TODO Tech: replace with the production API origin before launch.
const PROD_API_BASE = '';
const STAGING_API_BASE = 'https://staging.hitwicketsuperstars.com';

function getHostname() {
  try {
    return window.location.hostname;
  } catch {
    return '';
  }
}

function isLocalHost(hostname) {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('10.')
  );
}

function isStagingHost(hostname) {
  return hostname.startsWith('staging.') || hostname.includes('staging');
}

const hostname = getHostname();
const local = isLocalHost(hostname);

// Mock is the default only on localhost/LAN hosts, and only there does ?mode=real
// switch to the real API. On every other host, and always in a build, the site runs
// in real mode and the ?mode= / ?mock= parameters are ignored.
export const MODE = IS_BUILD ? 'real' : local && params.get('mode') !== 'real' ? 'mock' : 'real';

// Local hosts call their own origin: dev/proxy.mjs forwards /events/babbar/* to
// staging. Deployed hosts call the API origin directly.
export const API_BASE = local ? '' : isStagingHost(hostname) ? STAGING_API_BASE : PROD_API_BASE;

// TODO Growth: Adjust tracking links for the event CSL (Android) and CPP (iOS) go here.
export const STORE_LINKS = {
  googlePlay: '#',
  appStore: '#',
};

// Hitwicket social links.
export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/hitwicketsuperstars/',
  youtube: 'https://www.youtube.com/@HitwicketGame',
};

export const WEBSITE_URL = 'https://hitwicket.com/';

export const FOOTER_LINKS = {
  terms: '#',
  privacy: '#',
  support: '#',
};

// Ordered list of event videos. Put the trailer first in the list when it is
// ready (format 'wide'). Shorts use format 'short' (9:16), wide videos 'wide'
// (16:9). An empty list hides the video section entirely. Nothing loads from
// YouTube until a poster is tapped.
export const VIDEOS = [
  { id: '8Sp-2Ln5-0k', title: "Babbar Bhai's Revenge: Launch", format: 'short' },
  { id: 'kCQ6VknWVZo', title: "Babbar Bhai's Revenge: Teaser", format: 'short' },
];
