# Testing checklist

Open the site through VS Code Live Server. Every mock call waits 600 ms.

## Mock scenarios (`?mock=`)

- [ ] `index.html?mock=public` — full hero (eyebrow, title, tagline, Babbar Bhai over rays, story hook) with a full countdown card labelled "Ends in" and 4 digit boxes; 27 shuffled creator names are listed.
- [ ] `index.html?mock=nocreator` — compact hero with a one-line "Ends in" countdown; header button says "Pick your creator"; 27 shuffled creator names are listed.
- [ ] `index.html?mock=supporter` — compact hero with a one-line "Ends in" countdown; header button says "Standings"; 27 shuffled creator names are listed.
- [ ] `index.html?mock=prestart` — full public hero with a countdown card labelled "The battle begins in" counting down.
- [ ] `index.html?mock=ended` — full public hero whose countdown shows "The event is over" and no digit boxes.
- [ ] `index.html?mock=noend` — public hero renders with no countdown and no broken text (`event_end` is null; no "Ends in", no NaN, no "Invalid Date").
- [ ] `index.html?mock=nostart` — public hero renders with no countdown and no broken text (`event_start` is null, dates treated as unknown).
- [ ] `index.html?mock=noevent` — hero renders without a countdown (countdown hidden, nothing broken).
- [ ] `index.html?mock=public` — the date line under the countdown reads "23 to 31 December · IST" (the active mock window); it stays 23 to 31 December with the device set to another time zone.

## POST results (`?post=`)

- [ ] `?post=ok` — `POST /support` returns 200 `{success:true, status:"supported", creator_code}`.
- [ ] `?post=already` — `POST /support` returns 409 `{success:false, status:"already_supporting", creator_code:"MEMON"}`.
- [ ] `?post=invalid_code` — `POST /support` returns 400 `{success:false, status:"invalid_code"}`.
- [ ] `?post=code_not_found` — `POST /support` returns 400 `{success:false, status:"code_not_found"}`.
- [ ] `?post=not_in_league` — `POST /support` returns 400 `{success:false, status:"not_in_league"}`.
- [ ] `?post=code_inactive` — `POST /support` returns 400 `{success:false, status:"code_inactive"}`.
- [ ] `?post=code_not_started` — `POST /support` returns 400 `{success:false, status:"code_not_started"}`.
- [ ] `?post=code_expired` — `POST /support` returns 400 `{success:false, status:"code_expired"}`.
- [ ] `?post=event_not_active` — `POST /support` returns 400 `{success:false, status:"event_not_active"}`.
- [ ] `?post=401` — `POST /support` returns 401 `{success:false, status:"unauthorized"}`.
- [ ] `?post=429` — `POST /support` returns 429 `{success:false, status:"rate_limited"}`.
- [ ] `?post=network` — `POST /support` returns `{status:0, body:null}`.
- [ ] `?post=server500` — `POST /support` returns 500 `{success:false, status:"server_error"}`.

## Token and test switcher

- [ ] `index.html?token=abc123` — the token is removed from the address bar, kept in `sessionStorage`, and `abc123` does not appear in the console.
- [ ] Mock mode shows the fixed bottom `.test-switcher` bar; real mode (`?mode=real`) hides it.
- [ ] Switching `?mock=` or `?post=` from the bar keeps the other URL parameters.

## Header and countdown

- [ ] The header is sticky and stays on top while the page scrolls.
- [ ] Public view header button scrolls to `#invite`; nocreator scrolls to `#creators`; supporter scrolls to `#standings`.
- [ ] Countdown digits update every second; the digit containers are `aria-hidden`, and the visually-hidden `aria-live` text updates once a minute.
- [ ] At 360px and 430px there is no horizontal scroll.
- [ ] With `prefers-reduced-motion` on, nothing moves and all header/hero/countdown/ticker content is visible.

## Public content sections

- [ ] `?mock=public` — invite, bonus, how, legend, FAQs and footer all render; the header button reveals `#invite` fully below the sticky header.
- [ ] `?mock=nocreator` — invite is hidden; bonus, how, legend, FAQs and footer render.
- [ ] `?mock=supporter` — invite and bonus are hidden; how, legend, FAQs and footer render.
- [ ] Invite step 3 reads "Pick your creator here. You're all set." and How it works step I reads "Your choice is locked for the whole event. Choose carefully." — no Hinglish in any instruction or warning on the page (the hero Hinglish hook is unchanged).
- [ ] FAQ chevron rotates when a `<details>` opens and does not animate under `prefers-reduced-motion`.
- [ ] Tabbing through the page shows a visible focus ring on every link, button and FAQ summary.
- [ ] No horizontal scroll at 360px.

## Store badges, social links and daily drops

- [ ] `?mock=public` — the invite card ends with the official Google Play and App Store badges (no text buttons): `assets/badge-google-play.png` (alt "Get it on Google Play") and `assets/badge-app-store.svg` (alt "Download on the App Store"), both links from `STORE_LINKS` with `target="_blank"` and `rel="noopener noreferrer"`.
- [ ] Both badges have the same visible height (Google's PNG has built-in padding, so its image is taller), neither is stretched, they sit side by side with a 12px gap at 390 and 430px and wrap to two lines at 360px.
- [ ] The footer (all views) has a smaller badge row, the Instagram and YouTube icon links (aria-label "Hitwicket on Instagram" / "Hitwicket on YouTube") and a `hitwicket.com` link.
- [ ] The "Daily drops" strip sits just above the footer in all views: eyebrow "◆ Daily drops ◆", the follow line "New Babbar Bhai drops during the event. Follow Hitwicket so you don't miss one." and two outline buttons with icons, "Instagram" and "YouTube".
- [ ] Every external link is `https`, opens in a new tab (`target="_blank"`) with `rel="noopener noreferrer"`: Instagram → https://www.instagram.com/hitwicketsuperstars/, YouTube → https://www.youtube.com/@HitwicketGame, website → https://hitwicket.com/.
- [ ] Discord and X are gone from the config and the page.
- [ ] The share image `assets/og-image.jpg` is 1200×630 and under 150 KB, and `og:image`, `og:image:width/height` and `twitter:image` point to it (both image links carry `?v=2`).
- [ ] The launch poster `assets/video-8Sp-2Ln5-0k.webp` and the teaser poster `assets/video-kCQ6VknWVZo.webp` are both 540×960 and show their own art.
- [ ] At 360, 390 and 430px there is no horizontal scroll; no console or CSP errors.

## Joining bonus

- [ ] `?mock=public` and `?mock=nocreator` — the bonus card sits in the gold frame with the glow pulse and light sweep, on a dark card: "A ROYAL WELCOME GIFT" (Cinzel), "JOINING BONUS" (Teko, gold foil), the Lion of Ranchi card on the left (tilted −6deg, floating, soft green-gold glow behind) and the training points icon (~72px) on the right with "+10,000" and "Training points".
- [ ] Under the row: "Reliable Lion of Ranchi + 10,000 training points" and "For eligible new players who pick a creator.". Nothing says the bonus was granted.
- [ ] `?mock=supporter` — the bonus section is hidden.
- [ ] At 360, 390 and 430px the reward row fits on one line (lion card ~120px at 360px, ~150px at 390px and above), "+10,000" stays on one line, and the section has no horizontal scroll.
- [ ] Both images are `assets/lion-of-ranchi.webp` and `assets/training-points.webp` with `width`, `height`, `loading="lazy"` and the alt text "Reliable Lion of Ranchi player card" and "Training points".
- [ ] The lion card floats and the training icon sparkles; both stop under `prefers-reduced-motion`, and the section still rises in with the existing reveal.
- [ ] No console or CSP errors; no inline styles.

## Creators

- [ ] `?mock=public` — "Meet the creators" vertical list of gold-framed rows (64px square medal + crown, name, bio clamped to 3 lines, social icons), no Support buttons. Mock mode lists all 36 creators (each keeps the real code from `data/creators.json`; a creator with no code gets `MOCK-<slug>`) and the count reads "Showing 36 of 36 creators".
- [ ] `?mock=nocreator` — "Pick your creator" list with an enabled full-width Support button on every row.
- [ ] `?mock=supporter` — "Meet the creators" list with no Support buttons and a gold "Your creator" tag on the player's creator row.
- [ ] Before the event starts, Support buttons show the disabled "Opens on <date>" label (requires a mock/real event where `from_game` is true and the event is upcoming).
- [ ] Typing in "Find your creator" filters live by name (case/accent-insensitive); the live count reads "Showing X of 36 creators"; no match shows "No creator found…" with a Clear button.
- [ ] Reloading reshuffles the order between loads; searching (and clearing) never changes the order.
- [ ] Clicking Support dispatches `creator:pick` with the correct `code` and `name`, and the confirm sheet shows the name, the medal and the full bio (long bios are not clamped there).
- [ ] Photos: 35 creators show their `https://cdn.octathorpeweb.com/v1/creators/<file>.webp` URL exactly as written in `data/creators.json` (no path added before it), with `width`/`height` 320, `object-fit: cover` in the square medal, `loading="lazy"` below the first two rows and alt "<name> profile picture"; the 1 without a photo (Animated Hindi Toon) shows gold initials. A relative `assets/creators/<slug>.webp` path still works, and a photo that fails to load, or that points at any other host, falls back to gold initials with no broken image icon.
- [ ] Social buttons appear only for the platforms the creator has (YouTube, Instagram or both), each opening a new tab with `rel="noopener noreferrer"`.
- [ ] Rows rise in as they scroll into view; nothing moves under `prefers-reduced-motion`.
- [ ] On a phone (360×640) with the full 36-creator list, the list itself is visible (`opacity: 1`) from the first paint, and after scrolling slowly and then quickly every row is visible. The same holds with a long list, and the page is still fully visible with `IntersectionObserver` removed from `window`.
- [ ] Real mode (`?mode=real`) with the current CSV: all 36 creators have a code, so the list shows all 36 and the page does not crash.
- [ ] After editing `data/creators-source.csv` and running `npm run creators:build`: `data/creators.json` has one object per row with `slug, name, bio, youtube, instagram, photo, code`, and the warnings table lists missing photos, bios over 160 characters, missing codes and any unused photo file in `assets/creators/`.
- [ ] At 360px there is no horizontal scroll and the list rows, header button, hero tagline and countdown labels do not wrap badly.

## Videos

- [ ] `?mock=public` — a video section appears directly after the gold ticker: eyebrow "◆ Watch the revenge ◆", title "The story", and two gold-framed 9:16 cards: the launch video first ("Babbar Bhai's Revenge: Launch", full card width) and the teaser below it ("Babbar Bhai's Revenge: Teaser", about 70% wide, centred). Each has its poster, a round gold play button and "Tap to play".
- [ ] The two cards are stacked, never side by side, and there is no horizontal scroll at 360, 390 and 480 px.
- [ ] `?mock=nocreator` and `?mock=supporter` — the same two videos render inside the Legend card, below its text, with the faded Babbar Bhai image behind; there is no separate video section after the ticker.
- [ ] The videos never appear in both places at once (switch between `?mock=public` and an in-game mock).
- [ ] On first load, DevTools Network shows no request to `youtube.com`, `youtube-nocookie.com` or `ytimg.com`; each poster loads from `assets/video-<id>.webp`.
- [ ] Tapping a poster replaces it with the `youtube-nocookie.com/embed/<id>` iframe, focus moves to the iframe, and the video plays (if autoplay is blocked, the player still loads with no configuration error).
- [ ] Each iframe fills its whole 9:16 media box (no small player in the top-left corner) and carries `title`, `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"` and `referrerpolicy="strict-origin-when-cross-origin"`.
- [ ] Starting the launch video turns the teaser back into its poster, and the other way round: only one video plays at a time.
- [ ] With a wide video temporarily added (`format: 'wide'`): the wide card is full width at 16:9 and the heading stays "The story".
- [ ] With `VIDEOS` empty: no video heading, no cards and no empty section after the ticker, and nothing extra inside the Legend.
- [ ] Under `prefers-reduced-motion` the play button does not pulse and the light sweep stops.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no inline styles.

## Player panel

- [ ] `?mock=public` — the panel section is hidden.
- [ ] `?mock=nocreator` — team card (team, ID, stars progress bar) and the gold "You're missing out" card with "Choose your creator" button.
- [ ] `?mock=supporter&creator=DESIAI` — rank 1 panel: "#1", stats, and the rank-1 reward line "Hold 1st: 2 Super Chests + Royal Vanguard." with chest + Royal Vanguard images.
- [ ] Rank 2 line reads "Finish 2nd: 1 Super Chest + Tropic Wave. Earn more stars and go for #1!" and rank 3 reads "Finish 3rd: Santa Suit. The top 2 are within reach!" — no Hinglish in any rank line.
- [ ] `?mock=supporter&creator=MURLI` — rank 2 panel: "#2" and the rank-2 reward line with chest + Tropic Wave images.
- [ ] Rank 3 creator (`MEMON`) — "#3" and the rank-3 Santa Suit reward line.
- [ ] Rank 5 creator (`BHASKAR`) — no images, "Push your creator into the top 3 to win rewards."
- [ ] Unranked creator (`BAPPA`) — "Not ranked yet" and "Earn stars to put your creator on the board."
- [ ] `?creator=UNKNOWN-CODE` — unknown code shows the code as the name with initials from the code.
- [ ] The progress bar exposes `role="progressbar"` with `aria-valuemin/max/now` and a label.
- [ ] `?mock=supporter&creator=MURLI` — the stats row has two tiles only, "18/30 Your stars" and "1,240 Creator stars"; there is no "Supporters" tile and no supporter count anywhere in the panel.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no inline styles.

## Standings

- [ ] `?mock=supporter&creator=MURLI` — podium shows 2nd/1st/3rd in that order with the player's creator tagged "YOU" on the 2nd spot.
- [ ] `?mock=supporter&creator=BHASKAR` — the player's creator appears in "The chasers" list with a gold border and "YOU".
- [ ] `?mock=supporter&creator=BAPPA` — the player's creator shows "Not ranked yet" in the list.
- [ ] No creator anywhere in the standings shows a supporter/fan count: podium columns show rank and stars only, and ranked chaser rows show name and stars only (no "96 supporters" / "112 fans" text, visible or in the row's aria-label).
- [ ] Supporter view only: the Standings section sits above the creator cards ("The Throne", then "The Contenders"); public and no-creator keep the creators first, then standings.
- [ ] `?mock=ended&creator=MURLI` — eyebrow "◆ The Winners ◆" and title "Final standings".
- [ ] Ranks 4 and 5 keep the server's order despite the tied `total_stars`.
- [ ] The mock's deliberately unknown `UNKNOWN-CODE` row is skipped quietly: no row in "The chasers", no podium column, no console error.
- [ ] Refresh shows "Updated just now", blocks double taps with a "Wait 7s" countdown, and keeps old data on failure.
- [ ] `?get=network` makes refresh fail and show the network error without clearing the standings.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no new inline styles.

## Confirm sheet and pick flow

- [ ] The sheet shows "Creator code: <code>" under the creator name (for example "Creator code: MURLI"), rendered as text; the line is hidden when a creator has no code.
- [ ] The warning reads "This choice is final for the event. You can't change it later. Your stars will count for <name>." — plain English, no Hinglish anywhere in the sheet.
- [ ] `?post=ok` — sheet closes, view switches to supporter, panel shows "You're in <name>'s army!", standings/picked data refreshes.
- [ ] `?post=already` — sheet closes, supporter view for `MEMON`, banner "You're already supporting <name>."
- [ ] `?post=invalid_code` and `?post=code_not_found` — `codeNotFound` error in the sheet, stays, Lock in re-enabled, focus moves to Go back.
- [ ] `?post=not_in_league` — `notInLeague` error in the sheet, stays, Lock in re-enabled.
- [ ] `?post=code_inactive`, `?post=code_not_started`, `?post=code_expired` — `codeNotValidNow` error in the sheet, stays, Lock in re-enabled.
- [ ] `?post=event_not_active` — `eventNotActive` error, Lock in stays disabled.
- [ ] `?post=401` — `reopenFromGame` error, Lock in stays disabled.
- [ ] `?post=429` — `tooMany` error with a live "Try again in 60s…" countdown that re-enables after 60 seconds.
- [ ] `?post=network` and `?post=server500` — `networkError` error, Lock in re-enabled.
- [ ] Double-tapping Lock in sends only one request.
- [ ] Opening the sheet focuses Go back (not Lock in).
- [ ] Esc and backdrop close return focus to the Support button; closing is blocked while a request is in flight.

## Rewards and motion

- [ ] The Treasury renders in all views: rank-1 gold card with rays, Rank 2 silver, Rank 3 bronze, and the note.
- [ ] `?mock=supporter&creator=DESIAI` — "Your creator is here" ribbon on the Rank 1 card.
- [ ] `?mock=supporter&creator=MURLI` — ribbon on the Rank 2 card.
- [ ] `?mock=supporter&creator=MEMON` — ribbon on the Rank 3 card.
- [ ] `?mock=supporter&creator=BHASKAR` — no ribbon.
- [ ] The ribbon updates after a refresh or a pick.
- [ ] Sections fade/rise in on scroll; nothing is hidden with JS disabled or reduced motion.
- [ ] Off-screen animated sections get `.is-offscreen` and their animations pause.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no new inline styles.

## Edge states and slow/failing requests

- [ ] `index.html` with no params — panel, creators and standings show gold shimmer skeletons, then fill in once the API responds.
- [ ] `index.html?get=slow` — the three skeletons stay visible while the mock waits 4 seconds.
- [ ] `index.html?get=network` — public view with a gold "We're having trouble connecting." notice and a Retry button.
- [ ] `index.html?get=player_fail&token=abc123` — public view, invite hidden, "We couldn't load your details…" notice with Retry.
- [ ] `index.html?get=standings_fail&mock=supporter&creator=MURLI` — supporter view with the standings replaced by "Couldn't connect…" and a Retry button.
- [ ] `index.html?get=event_fail&mock=nocreator` — nocreator view still renders, Support buttons stay enabled, countdown hidden.
- [ ] `index.html?mock=expired` — public view with the "Your game link has expired…" notice, no player panel, and `sessionStorage.cl_token` is cleared after load (the mock stores a token, `GET /player` returns `{success:true, from_game:false}`).
- [ ] `index.html` (no token, `from_game:false`) — normal public page with the invite and no notice.
- [ ] `index.html?token=abc&mock=public` — token present at load and `GET /player` returns `from_game:false`, so the "Your game link has expired…" notice shows, the token is cleared from `sessionStorage`, and the address bar no longer has `token`.
- [ ] `index.html?token=abc&mock=supporter` — valid token (`from_game:true`), supporter view, no expired notice, token kept in `sessionStorage`.
- [ ] `index.html?mock=prestart` — Support buttons are disabled "Opens on <date>" and the panel shows "Picking opens on <date>.".
- [ ] `index.html?mock=ended&creator=MURLI` — header CTA and standings title read "Final standings".
- [ ] Going offline (DevTools) shows the red "You're offline" banner; the standings Refresh and the confirm-sheet Lock in are disabled until back online.
- [ ] Clicking a Retry button re-runs the failing request and updates the page (no console errors).
- [ ] No horizontal scroll at 360px; no console or CSP errors; no inline styles.

## Launch readiness

### Images and weight

- [ ] Every `img` on the page loads a `.webp` file from `assets/` or a creator photo from `https://cdn.octathorpeweb.com/`; the Network tab shows no `.png` requests (the masters in `assets/src/` are never requested).
- [ ] `babbar.webp` is 600×600, `trophy.webp` 96×96, the four reward images 300×300; every `img` has `width` and `height` attributes matching its box, and below-the-fold images have `loading="lazy"`.
- [ ] Total first load (HTML + CSS + JS + fonts + images) is under 1.5 MB (about 350 KB on the mock).
- [ ] Creative images keep their aspect ratio (the hero image is square at 360, 390 and 430 px; no stretching).

### Head tags and previews

- [ ] The tab shows the gold trophy favicon; iOS "Add to Home Screen" uses the 180×180 apple-touch-icon.
- [ ] `<meta name="description">`, `theme-color` `#0E0A12`, `og:title`, `og:description`, `og:image` (`assets/og-image.jpg`, 1200×630), `og:type` and the Twitter card tags are present.
- [ ] Pasting the URL in a link preview shows the title "Babbar Bhai's Revenge: Creator's League" and the description; no internal numbers and no trend name appear anywhere.

### Fonts

- [ ] Google Fonts loads with `display=swap` and both `preconnect` hints; the request loads Teko 500/600/700, Poppins 400/500/600/700 and Cinzel 600 + 800, and no other weights.

### Lighthouse (mobile) and axe

- [ ] Lighthouse mobile on `?mock=public`, `?mock=nocreator` and `?mock=supporter`: Performance, Accessibility and Best Practices are all 90 or more.
- [ ] axe-core on the three views and with the confirm sheet open reports no serious or critical violations.

### Security

- [ ] The Network tab shows requests only to our own files and to `fonts.googleapis.com` / `fonts.gstatic.com`.
- [ ] `?token=abc123` — the token is removed from the address bar, kept in `sessionStorage` only, never appears in a request URL, console output, `localStorage` or cookies, and is sent only as the `x-auth-token` header on `GET /player`, `GET /standings` and `POST /support` (not `GET /event`).
- [ ] No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function` anywhere in `js/`.

### Phones

- [ ] At 360, 390, 430 px and in landscape (844×390) there is no horizontal scroll; text and images are not cut off; the header, hero, panel, cards, standings, rewards and footer all fit.
- [ ] Every link, button and FAQ row is at least 44 px tall and wide. Known exception: the carousel dots are 24×24 (nine dots cannot be 44 px wide on a 360 px screen); they meet the 24 px WCAG 2.2 AA minimum.
- [ ] The confirm sheet opens as a native dialog, fits the viewport in portrait and landscape, scrolls internally if needed, closes with Esc / backdrop / Go back, and is blocked while a request is in flight.
- [ ] On iOS Safari 15.4 or newer the confirm sheet opens and closes normally (native `<dialog>`); older iOS does not support it.
- [ ] No console or CSP errors on load in any view.

## Portrait gate

- [ ] On a phone size rotated to landscape (height ≤ 500px), a full-screen overlay with a rotating phone icon and "Please turn your phone upright" appears above everything, including an open confirm sheet; `main` is `aria-hidden`.
- [ ] Rotating back to portrait closes the overlay, restores `main`, and leaves the page (and any open confirm sheet) exactly where it was.
- [ ] A desktop window in landscape (height > 500px) shows no overlay.
- [ ] `manifest.webmanifest` is linked and declares portrait orientation.

## Real API

### Modes and safety

- [ ] `localhost`, `127.0.0.1` and `192.168.x.x` / `10.x.x.x` hosts default to mock mode and show the test switcher; `?mode=real` switches to the real API.
- [ ] Any other host runs real mode: `?mode=` and `?mock=` are ignored, `js/mock.js` is never requested (Network tab), the test switcher is not shown, and no mock token is seeded.
- [ ] `js/config.js` exports `API_BASE = ''` on local hosts and `STAGING_API_BASE` on staging hosts; `PROD_API_BASE` is a `// TODO Tech` placeholder.
- [ ] `index.html` keeps `connect-src 'self'` and has a comment naming the staging API host and where to add the production host.

### Proxy

- [ ] `node dev/proxy.mjs` serves the site on `http://localhost:8080` and forwards `/events/babbar/*` to `API_TARGET` (from `local/.env`).
- [ ] The proxy forwards method, JSON body, `Content-Type` and `x-auth-token`, returns the upstream status and body, and logs only `method path -> status (ms)` — never the token or body.

### Test runner

- [ ] With no `local/.env`, `node tools/api-test.mjs` prints which token and code variables are missing by name, still runs the no-token checks (E1, P1, S1), and writes the results file.
- [ ] With `local/.env` filled and `ALLOW_WRITES` unset/false, only the read-only tests (E1, P1–P4, S1, S2) run; the write tests are skipped with a note.
- [ ] With `ALLOW_WRITES=true`, W1–W14 and the standings checks run in order; the race (W13) and rate-limit (W14) tests use fresh accounts, and rerunning needs the Reset support/link button.
- [ ] The results table is written to `local/api-results-<date-time>.md`; FAIL rows include status and a token-masked body; no token value is ever printed.

