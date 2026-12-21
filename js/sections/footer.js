import strings from '../strings.js';
import { SOCIAL_LINKS, WEBSITE_URL, FOOTER_LINKS } from '../config.js';
import { makeInstagramIcon, makeYouTubeIcon } from '../icons.js';
import { makeStoreBadges } from '../badges.js';

function makeSocialLink(href, label, makeIcon) {
  const link = document.createElement('a');
  link.className = 'footer__social-link';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', label);
  link.append(makeIcon('footer__icon'));
  return link;
}

function makeWebsiteLink() {
  const link = document.createElement('a');
  link.className = 'footer__site';
  link.href = WEBSITE_URL;
  link.textContent = strings.footerWebsite;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function makeLegalLinks() {
  const links = document.createElement('div');
  links.className = 'footer__links footer__links--muted';

  const legal = [
    [FOOTER_LINKS.terms, strings.footerTerms],
    [FOOTER_LINKS.privacy, strings.footerPrivacy],
    [FOOTER_LINKS.support, strings.footerSupport],
  ];

  for (const [href, label] of legal) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    links.append(link);
  }
  return links;
}

/**
 * Renders the footer (all views).
 * @param {object} state Shared app state.
 */
export function render(state) {
  const section = document.getElementById('footer');
  if (!section) return;

  section.textContent = '';
  section.className = 'footer';

  const logo = document.createElement('img');
  logo.className = 'footer__logo';
  logo.src = 'assets/logo-160.webp';
  logo.alt = strings.logoAlt;
  logo.width = 64;
  logo.height = 64;

  const copyright = document.createElement('div');
  copyright.textContent = strings.footerCopyright;

  const social = document.createElement('div');
  social.className = 'footer__social';
  social.append(
    makeSocialLink(SOCIAL_LINKS.instagram, strings.footerInstagram, makeInstagramIcon),
    makeSocialLink(SOCIAL_LINKS.youtube, strings.footerYouTube, makeYouTubeIcon),
  );

  section.append(
    logo,
    social,
    makeStoreBadges('store-badges footer__badges'),
    makeWebsiteLink(),
    makeLegalLinks(),
    copyright,
  );
}
