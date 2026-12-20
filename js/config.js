const params = new URLSearchParams(window.location.search);

// Bump VERSION and the ?v= query params on css/style.css and js/app.js in index.html together.
export const VERSION = '0.0.1';
export const MODE = params.get('mode') === 'real' ? 'real' : 'mock';
export const API_BASE = '';

// TODO Growth: replace with real store URLs.
export const STORE_LINKS = {
  googlePlay: '#',
  appStore: '#',
};

// TODO Growth: replace with real social and legal URLs.
export const SOCIAL_LINKS = {
  instagram: '#',
  youtube: '#',
  discord: '#',
  x: '#',
};

export const FOOTER_LINKS = {
  terms: '#',
  privacy: '#',
  support: '#',
};
