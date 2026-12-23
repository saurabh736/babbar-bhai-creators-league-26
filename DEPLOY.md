# Deployment notes for Tech

## What it is

A static site: no server-side code and no build step other than `node tools/build.mjs`, which produces a clean `dist/` folder. Serve `dist/` as the web root, with `index.html` as the default page.

## Hosting

- HTTPS only.
- Serve the `dist/` directory as the web root.
- `index.html` is the default document.

## Response headers

Set these on every response served from `dist/`:

- `Content-Security-Policy` — same as the `<meta>` tag in `index.html`, plus the production API origin in `connect-src`, e.g.
  `default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://cdn.octathorpeweb.com; connect-src 'self' https://api.example.com; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'`
  `frame-src https://www.youtube-nocookie.com` covers the tap-to-play video embeds and nothing else from YouTube or Google.
- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security` once HTTPS is confirmed.

## Caching

- `index.html` — `Cache-Control: no-cache`
- `css/` and `js/` — long cache (they carry `?v=VERSION`), e.g. `Cache-Control: public, max-age=31536000, immutable`
- `assets/` — 7 days, e.g. `Cache-Control: public, max-age=604800`
- `data/creators.json` — 5 minutes, e.g. `Cache-Control: public, max-age=300`

## Compression

Enable gzip or brotli for `text/html`, `text/css`, `text/javascript` and `application/json`.

## Before launch (Tech to fill in)

- `PROD_API_BASE` in `js/config.js` (currently a `// TODO Tech` placeholder).
- On the production domain, `API_BASE` must point at the API host (`PROD_API_BASE`), or the server must reverse-proxy `/events/babbar/*` to the API. Otherwise every call goes to the website's own host and fails.
- Add the production API origin to `connect-src` in the CSP meta tag in `index.html`.
- Set absolute `https` URLs for `og:image` and `og:url` once the final domain is known.

## Backend requirements

Allow CORS on `/events/babbar/*` for the final site domain:

- Methods: `GET`, `POST`, `OPTIONS`
- Headers: `x-auth-token`, `Content-Type`

## Updating creators during the event

Edit `data/creators.json` and add photos under `assets/creators/` (400 px wide WebP), then rebuild with `node tools/build.mjs` and redeploy only the changed files.

## Post-deploy smoke test

1. Open the page with no token — public view, with the event dates shown.
2. Open it from the in-game popup — player view.
3. In the DevTools Network tab, confirm no request goes to `mock.js` and the `token` parameter disappears from the address bar.

## Rollback

Redeploy the previous `dist/` (tag the release in git).
