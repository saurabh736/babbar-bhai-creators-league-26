import strings from '../strings.js';
import { SOCIAL_LINKS, FOOTER_LINKS } from '../config.js';

function makeSocialLinks() {
  const links = document.createElement('div');
  links.className = 'footer__links';

  const socials = [
    [SOCIAL_LINKS.instagram, strings.footerSocialLabels[0]],
    [SOCIAL_LINKS.youtube, strings.footerSocialLabels[1]],
    [SOCIAL_LINKS.discord, strings.footerSocialLabels[2]],
    [SOCIAL_LINKS.x, strings.footerSocialLabels[3]],
  ];

  for (const [href, label] of socials) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    links.append(link);
  }
  return links;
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

  section.append(logo, makeSocialLinks(), makeLegalLinks(), copyright);
}
