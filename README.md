# Creator's League

## About

One-page, mobile-first site for **Babbar Bhai's Revenge**, a 10-day event in Hitwicket. Players support one creator in the Creator's League and their stars add to that creator's total. Supporters of the top 3 creators win in-game rewards. See `PROJECT_BRIEF.md` for the full brief.

## Run locally

Open the project folder in VS Code and open `index.html` with Live Server (right-click `index.html` → "Open with Live Server"). There is no build step and no npm install.

## Mock mode and the test switcher

`MODE` defaults to `mock` (see `js/config.js`). In mock mode, a test switcher bar is fixed to the bottom of the page. It has a link for every `?mock=` scenario and a dropdown for `?post=`. Switching keeps all other URL parameters.

### `?mock=` scenarios

Every mock call waits 600 ms.

| Value | What it does |
|---|---|
| `public` (default) | Public visitor: `GET /player` returns `{success:true, from_game:false}`, standings are empty, event is live (`during`). |
| `nocreator` | Player from the game with no creator: `from_game:true`, `stars_contributed:12`, `creator_code:null`; standings empty; event live (`during`). |
| `supporter` | Supporter of `?creator=` (default `SAMPLE_B`): `from_game:true`, `stars_contributed:18`, `creator_code` from `?creator`; standings in server order — ranks 1–6, then three unranked rows (two sample creators plus an unknown `SAMPLE_X`); ranks 4 and 5 tie on `total_stars` with different `supporter_count`; event live (`during`). |
| `prestart` | Player from the game with no creator; event starts in 2 days (`before`): Support buttons are disabled "Opens on `<date>`" and the panel shows "Picking opens on `<date>`.". |
| `ended` | Event ended yesterday (`after`). Without `?creator=` the page shows the public view; with `?creator=` it shows the supporter view with "Final standings". |
| `expired` | Stale game link: a token is stored in `sessionStorage`, and `GET /player` returns the contract body `{success:true, from_game:false}` (same as no token) while `GET /standings` returns `{success:true, from_game:false, supporting:false, standings:[]}`. The page shows the public view with the "Your game link has expired…" notice and clears the token. |
| `noevent` | Public visitor; `GET /event` returns 404, so the countdown state is `unknown`. |

### Other mock parameters

- `?creator=SAMPLE_X` — which creator the `supporter` scenario supports (default `SAMPLE_B`). Use any code from `data/creators.json`, or an unknown code such as `SAMPLE_X` to test the unknown-creator fallback.
- `?get=network` — makes every mock `GET` call fail like a network error.
- `?get=event_fail` / `?get=player_fail` / `?get=standings_fail` — makes only that one `GET` call fail.
- `?get=slow` — makes every mock call wait 4 seconds instead of 600 ms (to see the loading skeletons).

### Edge states

- While the first load is in progress, the panel, creators and standings show gold shimmer skeletons; everything else renders immediately.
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

Add `?mode=real` to the URL to call the live API instead of the mock. Set `API_BASE` in `js/config.js` to the API origin, and add that host to `connect-src` in the CSP meta tag in `index.html`. In real mode the test switcher is hidden. A `?token=` value is read once from the URL, kept in `sessionStorage` only, and removed from the address bar; it is sent only as the `x-auth-token` header.

## Folder structure

```
index.html          Page shell (header, hero, ticker, invite, panel, bonus, creators, standings, how, rewards, legend, faqs, footer)
css/style.css       Colour variables, base styles, test switcher
js/config.js        MODE, API_BASE, VERSION
js/token.js         Token read/store/clear
js/api.js           API calls (real and mock dispatch)
js/mock.js          Mock API scenarios and POST results
js/strings.js       All user-facing text
js/app.js           App startup, view and countdown state, creators list, test switcher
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

## Release checklist

- Bump `VERSION` in `js/config.js` and update the `?v=` query parameter on both `css/style.css` and `js/app.js` links in `index.html`.
- Update `CHANGELOG.md`.
- Run every line in `TESTING.md`.
- Tag the release in git.
