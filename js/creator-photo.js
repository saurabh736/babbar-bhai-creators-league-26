// Creator photos are either full URLs on our CDN or relative paths inside the site.
// Anything else (no photo, another host) is rejected so the caller shows the gold
// initials avatar instead.
const CDN_PHOTO_PREFIX = 'https://cdn.octathorpeweb.com/';
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:|^\/\//i;

/**
 * Returns the image src to use for a creator's photo: the CDN URL exactly as it is,
 * or a relative path such as assets/creators/<slug>.webp. Returns null when the
 * creator has no photo or points at any other host.
 * @param {object} creator Creator from data/creators.json.
 * @returns {string | null}
 */
export function creatorPhotoSrc(creator) {
  const photo = creator && typeof creator.photo === 'string' ? creator.photo.trim() : '';
  if (photo === '') return null;
  if (photo.startsWith(CDN_PHOTO_PREFIX)) return photo;
  return HAS_SCHEME.test(photo) ? null : photo;
}
