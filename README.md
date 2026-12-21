# Creator's League

## About

One-page, mobile-first site for **Babbar Bhai's Revenge**, a 10-day event in Hitwicket. Players support one creator in the Creator's League and their stars add to that creator's total. Supporters of the top 3 creators win in-game rewards. See `PROJECT_BRIEF.md` for the full brief.

## Run locally

Open the project folder in VS Code and open `index.html` with Live Server (right-click `index.html` → "Open with Live Server"). There is no build step and no npm install.

For the real API through the staging proxy, run `node dev/proxy.mjs` (see [Local proxy](#local-proxy)).

## Modes

`MODE` (see `js/config.js`) is chosen from the hostname:

- On `localhost`, `127.0.0.1` and LAN addresses (`192.168.x.x`, `10.x.x.x`) the site is in **mock mode by default**; add `?mode=real` to call the real API instead.
- On every other host the site runs in **real mode**; `?mode=` and `?mock=` are ignored, `js/mock.js` is never loaded, the test switcher is never shown and no mock tokens are seeded.

`API_BASE` is `''` (same origin) on local hosts, `STAGING_API_BASE` (`https://staging.hitwicketsuperstars.com`) on staging hosts, and a `// TODO Tech` production placeholder elsewhere.

## Mock mode and the test switcher

Mock mode exists only on local/LAN hosts. In mock mode, a test switcher bar is fixed to the bottom of the page. It has a link for every `?mock=` scenario and a dropdown for `?post=`. Switching keeps all other URL parameters.

### `?mock=` scenarios

Every mock call waits 600 ms.

| Value | What it does |
|---|---|
| `public` (default) | Public visitor: `GET /player` returns `{success:true, from_game:false}`, standings are empty, event is live (`during`). Clears any mock token left over from another scenario. |
| `nocreator` | Player from the game with no creator: stores a mock token in `sessionStorage`, `from_game:true`, `stars_contributed:12`, `creator_code:null`; standings empty; event live (`during`). |
| `supporter` | Supporter of `?creator=` (default `SAMPLE_B`): stores a mock token in `sessionStorage`, `from_game:true`, `stars_contributed:18`, `creator_code` from `?creator`; standings in server order — ranks 1–6, then three unranked rows (two sample creators plus an unknown `SAMPLE_X`); ranks 4 and 5 tie on `total_stars` with different `supporter_count`; event live (`during`). |
| `prestart` | Player from the game with no creator (mock token stored); event starts in 2 days (`before`): Support buttons are disabled "Opens on `<date>`" and the panel shows "Picking opens on `<date>`.". |
| `ended` | Event ended yesterday (`after`). Without `?creator=` the page shows the public view; with `?creator=` it shows the supporter view with "Final standings". |
| `expired` | Stale game link: a token is stored in `sessionStorage`, and `GET /player` returns the contract body `{success:true, from_game:false}` (same as no token) while `GET /standings` returns `{success:true, from_game:false, supporting:false, standings:[]}`. The page shows the public view with the "Your game link has expired…" notice and clears the token. |
| `noend` | Public visitor; event started yesterday and `GET /event` returns `event_end: null`. The countdown and date line are hidden, with no broken text. |
| `nostart` | Public visitor; `GET /event` returns `event_start: null`. The event dates are treated as unknown, so the countdown is hidden. |
| `noevent` | Public visitor; `GET /event` returns 404, so the countdown state is `unknown`. |

### Other mock parameters

- `?creator=SAMPLE_X` — which creator the `supporter` scenario supports (default `SAMPLE_B`). Use any code from `data/creators.json`, or an unknown code such as `SAMPLE_X` to test the unknown-creator fallback.
- `?get=network` — makes every mock `GET` call fail like a network error.
- `?get=event_fail` / `?get=player_fail` / `?get=standings_fail` — makes only that one `GET` call fail.
- `?get=slow` — makes every mock call wait 4 seconds instead of 600 ms (to see the loading skeletons).

### Edge states

- While the first load is in progress, the panel, creators and standings show gold shimmer skeletons; everything else renders immediately.
- Players from the game arrive with a token, so the compact hero renders straight away; a visitor without a token gets the full public hero. This avoids the page jumping when `GET /player` answers. In mock mode the `nocreator`, `supporter`, `prestart` and `expired` scenarios seed a `sessionStorage` token to mirror that, and `public` / `noevent` clear any mock token left behind.
- If every request fails, a gold "We're having trouble connecting." notice with a Retry button appears above the header.
- An expired link is detected as: a token was present at load (in the URL or `sessionStorage`) and `GET /player` returned `from_game:false`. The page shows the public view with the "Your game link has expired…" notice and clears the stored token. Without a token, `from_game:false` is just a normal public visitor.
- If `GET /player` fails but a token is present, a "We couldn't load your details…" notice with Retry appears and the invite is hidden.
- Going offline shows a red "You're offline" banner; the standings Refresh and the confirm-sheet Lock in buttons are disabled until back online.
- The page quietly re-fetches player and standings if it was hidden for more than 5 minutes.

### `?post=` results

Used by `POST /support` (default `ok`).

| Value | Response |
|---|---|
| `ok` | 200 `{success:true, status:"supported", creator_code}` |
| `already` | 409 `{success:false, status:"already_supporting", creator_code:"SAMPLE_D"}` |
| `invalid_code` | 400 `{success:false, status:"invalid_code"}` |
| `code_not_found` | 400 `{success:false, status:"code_not_found"}` |
| `not_in_league` | 400 `{success:false, status:"not_in_league"}` |
| `code_inactive` | 400 `{success:false, status:"code_inactive"}` |
| `code_not_started` | 400 `{success:false, status:"code_not_started"}` |
| `code_expired` | 400 `{success:false, status:"code_expired"}` |
| `event_not_active` | 400 `{success:false, status:"event_not_active"}` |
| `401` | 401 `{success:false, status:"unauthorized"}` |
| `429` | 429 `{success:false, status:"rate_limited"}` |
| `network` | Network failure: `{status:0, body:null}` |
| `server500` | 500 `{success:false, status:"server_error"}` |

## Real mode

Add `?mode=real` to the URL on a local host to call the real API instead of the mock. A `?token=` value is read once from the URL, kept in `sessionStorage` only, and removed from the address bar; it is sent only as the `x-auth-token` header.

## Local proxy

`dev/proxy.mjs` (Node built-ins only) serves the static site on `http://localhost:8080` and forwards `GET/POST /events/babbar/*` to the staging API:

1. Copy `local/.env.example` to `local/.env` and set `API_TARGET` (default `https://staging.hitwicketsuperstars.com`).
2. Run `node dev/proxy.mjs`.
3. Open `http://localhost:8080/index.html?mode=real&token=…`.

The proxy forwards the method, JSON body, `Content-Type` and `x-auth-token`, and returns the upstream status and body unchanged. It logs only `method path -> status (ms)` — never the token or the body.

## API test runner

`tools/api-test.mjs` (Node built-ins only) talks to `API_TARGET` from `local/.env` directly and runs the read-only contract checks (E1, P1–P4, S1, S2) plus optional write tests (W1–W14, standings checks) behind `ALLOW_WRITES=true`.

1. Fill `local/.env` with the token and code variables listed in `local/.env.example`.
2. `node tools/api-test.mjs`.
3. The runner prints a summary and writes `local/api-results-<date-time>.md` (git-ignored) with a row per test: ID, endpoint, case, expected, actual, result and blocker.

Tokens are read only from `local/.env` and never printed — the runner refers to them by name, and masks any value that happens to appear in a failed response. A missing variable skips that test and says which name is missing.

The race test (W13) and rate-limit test (W14) need fresh, untouched accounts because a POST locks the choice and the 5-per-minute limit is per user; use the game's Reset support / link button and wait for the rate window before rerunning.

## Images, icons and link previews

- `assets/src/` keeps the original PNG masters (including `event-logo.png`). The page never loads them.
- The event logo is used in the hero title (`logo-520.webp` 520×520, shown at 260 px in the public hero; `logo-160.webp` at up to 140 px in the compact hero), the header (40 px) and the footer (64 px). `babbar.webp` (600×600) is Babbar Bhai, `trophy.webp` (96×96) is the lion trophy in the standings heading, and `chest.webp` / `royal-vanguard.webp` / `tropic-wave.webp` / `santa-suit.webp` (300×300) are the rewards. Creator photos go in `assets/creators/` at 400 px wide (there are no creator photos in the repo yet).
- Icons: `assets/favicon-32.png` and `assets/apple-touch-icon.png` (180×180) are generated from the event logo (centred on `#0E0A12`).
- Link previews: `assets/og-image.jpg` (1200×630) is a placeholder: the logo on the left, Babbar Bhai on the right, faint gold rays on `#0E0A12`. **// TODO Growth:** replace it with final art and switch `og:image` / `twitter:image` to absolute URLs once the production domain is live.
- The exported mockup in `design-reference/` still shows the old text hero title; the live site uses the event logo instead.

## Browser support

Built for current iOS Safari and Android Chrome. The confirm sheet uses the native `<dialog>` element, so it needs Safari 15.4 or newer on iOS (older iOS versions do not open the sheet at all). Everything else on the page degrades gracefully: without JavaScript the page shows a short message, and without motion support nothing moves.

## Folder structure

```
index.html          WebP images, favicon, apple-touch-icon, og-image.jpg (used by the page)
assets/src/         Original PNG masters (not used by the page)hell (header, hero, ticker, invite, panel, bonus, creators, standings, how, rewards, legend, faqs, footer)
css/style.css       Colour variables, base styles, test switcher
js/config.js        MODE, API_BASE, VERSION
js/token.js         Token read/store/clear
js/api.js           API calls (real and mock dispatch)
js/mock.js          Mock API scenarios and POST results
js/strings.js       All user-facing text
js/app.js           App startup, view and countdown state, creators list, test switcher
dev/proxy.mjs       Local server + staging proxy (Node built-ins, port 8080)
tools/api-test.mjs  Real-API contract test runner (Node built-ins)
local/.env.example  Template for local/.env (git-ignored tokens and codes)
dev/styleguide.html Global style guide preview (not part of the live site)
dev/styleguide.css  Layout styles used only by the style guide
data/creators.json  Sample creator data
assets/             Images
design-reference/   Exported mockup HTML (reference only)
PROJECT_BRIEF.md    Project brief
README.md           This file
TESTING.md          Manual test checklist
CHANGELOG.md        Step-by-step change log
```

## Build and deploy

`node tools/build.mjs` writes a clean `dist/` folder with only what the live site needs (`index.html`, `css/`, `js/` without `js/mock.js`, `data/`, `assets/` without `assets/src/`). Hosting instructions for Tech — headers, caching, compression, CORS, launch TODOs, smoke test and rollback — are in [`DEPLOY.md`](DEPLOY.md).

## Release checklist

- Bump `VERSION` in `js/config.js` and update the `?v=` query parameter on both `css/style.css` and `js/app.js` links in `index.html`.
- Update `CHANGELOG.md`.
- Run every line in `TESTING.md`.
- Tag the release in git.
