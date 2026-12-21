# Changelog

## Compact hero logo floor

- The compact hero (nocreator and supporter) no longer lets the event logo drop below 110 px: the logo now has a 110 px floor and Babbar Bhai shrinks instead on narrow screens (220 px tall at 430 px down to 160 px at 360 px, aspect ratio preserved via `clamp()`).

## Vertical creator list, portrait gate and new fonts (0.9.3)

- Replaced the swipeable creator row with a searchable vertical list: 48px search box, live "Showing X of Y creators" count, no-match state with Clear, one gold-framed row per creator (64px medallion + crown, name, handle, 2-line pitch, social icons, "Your creator" tag, Support button). Order stays shuffled per load and never changes while searching.
- Added a full-screen portrait overlay on phones held sideways (`orientation: landscape` + `max-height: 500px`), with a rotating-phone icon, and a `manifest.webmanifest` declaring portrait orientation.
- Switched fonts: Teko (500/600/700) for headings/numbers, Poppins (400/500/600/700) for body and buttons, Cinzel (600/800) kept for small labels; retuned sizes and weights.

## Event logo across the site (0.9.2)

- Added `logo-520.webp` and `logo-160.webp` from `assets/src/event-logo.png`; the public hero title is now the logo (260 px, gold glow, one-time scale-in), the compact hero logo scales to fit beside Babbar Bhai, the header uses it at 40 px and the footer at 64 px.
- Moved the lion trophy to the standings heading (48 px).
- Regenerated the favicon, apple-touch-icon and the `og-image.jpg` placeholder from the logo, and preloads the hero logo alongside Babbar Bhai.
- Mock mode now loads `js/mock.js` before the startup token is captured, fixing a false "link expired" notice when switching to `?mock=public` from another scenario in the same tab.

## dist/ always runs in real mode

- `js/config.js` gains `IS_BUILD` (default `false`); when `true`, `MODE` is always `real` on every host and `?mode=` / `?mock=` are ignored.
- `tools/build.mjs` flips `IS_BUILD` to `true` in `dist/js/config.js` after copying, and fails loudly if the marker is missing.
- `DEPLOY.md` notes that production `API_BASE` must point at the API host or the server must reverse-proxy `/events/babbar/*`.

## Hosting hand-off for Tech

- Added `tools/build.mjs` (Node built-ins) which produces a clean `dist/` with `index.html`, `css/`, `js/` (without `js/mock.js`), `data/` and `assets/` (without `assets/src/`); it prints the file list and total size.
- Added `DEPLOY.md` with hosting, headers, caching, compression, launch TODOs, CORS, creator-update, smoke-test and rollback instructions.
- `dist/` is git-ignored.

## Handle null/invalid event dates

- `GET /event` may return `null` or an invalid date for `event_start` or `event_end`; the countdown now treats a missing start as unknown, hides entirely once the start has passed with no end, and hides the date line unless both dates are valid.
- `eventFromResponse` keeps `event_start` when `event_end` is missing (end becomes `null`) so the pre-start countdown still works.
- Added `?mock=noend` (start yesterday, `event_end: null`) and `?mock=nostart` (`event_start: null`) to the mock and the test switcher.
- `tools/api-test.mjs` E1 keeps failing on a null date and says "event_end is null on the server".

## Real mode safety, staging proxy and API test runner (0.9.1)

- Real mode is the default on every host except localhost/LAN; `?mode=` / `?mock=` are ignored there and `js/mock.js` is loaded only via dynamic import in mock mode (no mock code, switcher or token seeding off local hosts).
- `API_BASE` is chosen by hostname: `''` on local hosts, `STAGING_API_BASE` on staging hosts, a `// TODO Tech` production placeholder elsewhere.
- Added `dev/proxy.mjs` (Node built-ins): serves the site on port 8080 and forwards `/events/babbar/*` to `API_TARGET` from `local/.env`, forwarding method/body/content-type/x-auth-token and logging only method, path, status and ms.
- Added `local/.env.example` listing every token, code, `API_TARGET` and `ALLOW_WRITES` variable; `local/.env` stays git-ignored.
- Added `tools/api-test.mjs` (Node built-ins): read-only contract checks (E1, P1–P4, S1, S2), optional write tests (W1–W14), race and rate-limit tests, standings-order verification, shape checks and manual bonus/link checks; writes a token-masked results markdown.
- CSP keeps `connect-src 'self'` with a comment naming the staging host and the production placeholder.
- VERSION and `?v=` bumped to 0.9.1.

## Launch readiness for phones (0.9.0)

- Images converted to WebP, sized for 2x display (babbar 600, rewards 300, trophy 96); original PNGs moved to `assets/src/`.
- Added favicon, apple-touch-icon, meta description, theme-color, Open Graph and Twitter card tags with an `og-image.jpg` placeholder.
- Confirmed the Google Fonts link loads only the weights used (Anton 400, Cinzel 600/800, Inter 400–800).
- Fixed layout shift on player views: token visitors get the compact hero from the first paint, and mock scenarios seed a token to match real arrivals.
- Fixed the hero image aspect ratio (it was squeezed by `max-width`), added a `<main>` landmark, and gave the confirm sheet its text colour.
- Enlarged touch targets: test switcher links, FAQ rows and footer links are now at least 44 px.
- Lighthouse mobile: 98/100/100 (public), 98/100/100 (nocreator), 97/100/100 (supporter). axe-core: 0 violations.
- Removed the broken sample creator photo so the page loads with no console errors (the missing-image fallback is tested by pointing a sample at a missing file).
- VERSION and `?v=` bumped to 0.9.0.

## Expired link detection follows the real API contract

- `GET /player` has no `expired` field; an expired link is a token that was present at load plus `from_game:false`.
- `?mock=expired` now returns the exact contract bodies: `GET /player` → `{success:true, from_game:false}` and `GET /standings` → `{success:true, from_game:false, supporting:false, standings:[]}` (with a token seeded in `sessionStorage`).
- A visitor with no token and `from_game:false` sees the plain public page with no notice.
- The mock `expired` scenario is in the test switcher.

## Robustness: skeletons, notices, offline and failure states

- Static content renders instantly while panel, creators and standings show shimmer skeletons.
- Gold notices with Retry cover expired links, player-load failures and full connection failures.
- Standings get a load-error state with Retry; Refresh disables while offline.
- Confirm Lock in disables while offline; unknown event times keep creators pickable.
- Pre-start nocreator panel and creators show the picking-open date; ended events show "Final standings".
- Offline banner plus a quiet re-fetch after 5 minutes hidden.

## Treasury rewards, scroll motion and battery saver

## Confirm sheet and full pick flow

## Standings with podium, chasers list and refresh

## Player panel with team, stars and reward states

## Swipeable creator cards with Support buttons

## Public content sections: invite, bonus, how, legend, FAQs, footer

## Header, hero, countdown and ticker on mock data

## Global style system and style guide

## Project housekeeping and code review against engineering rules

## Step 1: skeleton, data layer, mock API, token handling, test switcher
