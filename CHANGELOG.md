# Changelog

## Supporter panel drops the Supporters stat (0.9.22)

- The supporter panel's stats row no longer shows the "Supporters" count: it now has two tiles, "Your stars" and "Creator stars". The `.panel__stats` grid is two columns and `strings.supporters` is gone.
- With this, no exact supporter count is shown anywhere on the page (the standings lost theirs in 0.9.21). The server still sends `supporter_count` and the ranking still uses it; it is just not displayed.
- `PROJECT_BRIEF.md` and `TESTING.md` updated. Rebuilt `dist/`.

## Standings show stars only (0.9.21)

- Removed the exact supporter counts from the standings: the podium columns no longer show "N fans" and ranked rows in The chasers no longer show "N supporters" (visible text or the row's `aria-label`). Unranked rows keep "Not ranked yet", and every row still shows rank, name and stars.
- `strings.podiumFans`, `strings.supportersWord`, `strings.fansWord` and the `.podium__fans` rule are gone. The supporter panel's own "Supporters" stat (the player's creator) is unchanged.
- `PROJECT_BRIEF.md` notes the rule (stars only, never the supporter count) and `TESTING.md` has a check for it. Rebuilt `dist/`.

## Creator grid photos no longer stretched (0.9.20)

- Fixed the stretched creator photos in the grid: the tile `<img>` was created without the `creator-tile__medal-img` class, so the CSS sizing and `object-fit: cover` never applied and the 320×320 photo rendered as an 80×320 fill inside the 80 px circle. The class is now set, so every tile photo is an 80×80 crop at its natural aspect ratio.
- Checked the other creator-photo images (supporter list, confirm sheet, info sheet, panel, standings, faces strip): all keep their own class or matching selector and render square with `object-fit: cover`.
- Rebuilt `dist/`.

## New event dates and the launch video (0.9.19)

- Event dates are now 23 to 31 December 2026 (IST). Every hardcoded copy was updated: `PROJECT_BRIEF.md` (a 9-day event, 23 to 31 December 2026), `README.md` (a 9-day event) and the exported mockup in `design-reference/main.html` ("23 to 31 December · IST"). Old CHANGELOG entries were left alone.
- The active mock scenarios (`public`, `nocreator`, `supporter`) now report the real window, 23 December 2026 00:00 IST to 31 December 2026 23:59 IST; `prestart` and `ended` keep their relative dates. Real mode still builds the date line and countdown from `event_start` / `event_end` (GET /event), always formatted in `Asia/Kolkata`, so 31 December 23:59 IST shows as 31 December whatever the device time zone.
- `index.html`: `og:image` and `twitter:image` now point at `assets/og-image.jpg?v=2` (the replaced 1200×630 share image, used as delivered).
- New launch video first in `VIDEOS`: `8Sp-2Ln5-0k`, "Babbar Bhai's Revenge: Launch" (vertical Short), poster `assets/video-8Sp-2Ln5-0k.webp` (540×960, used as delivered). The teaser `kCQ6VknWVZo` stays second.
- The video section heading is now "The story" (`strings.videosTitle`, replacing the single/many pair).
- Phone layout: the launch card is full card width and the teaser sits below it at about 70% width, centred (never side by side); above 480 px they cap at 360 px and 252 px. Tap-to-play, one player at a time and the full 9:16 iframe are unchanged.
- Rebuilt `dist/`.

## Compact creator grid with follower counts (0.9.18)

- The Contenders is now a 3-column photo grid (public and no-creator views) instead of the tall cards: each tile is one button ("View <name>") with a round 84 px gold-ringed photo, the name in Teko on two lines and a one-line social summary. Search and "Showing X of Y creators" stay; order stays random.
- New follower data: `data/creators-source.csv` and `data/creators.json` now carry `youtube_followers` and `instagram_followers`; `tools/build-creators.mjs` reads them as whole numbers or null (and writes empty social URLs as null).
- `js/creator-social.js` picks the platform with more followers and formats compact counts (1574 → 1.6K, 14600 → 14.6K, 90000 → 90K, 762000 → 762K, 1200000 → 1.2M). A number is shown only at/above `MIN_FOLLOWERS_SHOWN` (1000, in `js/config.js`); below that or missing, the tile and sheet show the platform icons with no number. The site works the same if the backend omits the two fields.
- Tapping a tile opens a new bottom sheet (`js/sections/creator-sheet.js`): large photo, name, full bio, one button per platform (opens in a new tab, `rel="noopener noreferrer"`), then "Support <name>" (no-creator, continues to the existing lock-in sheet) or "Get the game" (public). Closes with the X, a tap outside, Escape or the phone back button; focus returns to the tile.
- New faces strip (`js/sections/faces.js`) just below the hero in the public and no-creator views: 48 px round photos scrolling sideways with "<count> creators. Pick your side.", tappable to scroll to the grid, static under reduced motion, paused off-screen, and screen-reader-hidden except for one link.
- Rebuilt `dist/`.

## Creators list visible on phones (0.9.17)

- Fixed the creators list being invisible on phones: the `.creators__list` container was picking up the scroll `reveal` class, and with 36 creators (~7000 px tall) a phone screen could never reach the 15% threshold, so the whole list stayed at `opacity: 0`. The list container is now never given `reveal` (its rows still reveal one by one).
- Shared reveal code (`js/motion.js`) now observes with `threshold: 0` and `rootMargin: '0px 0px -10% 0px'`, so any container reveals as soon as its top edge enters the viewport, whatever its height (standings list, FAQs, rewards). A light scroll sweep (one `requestAnimationFrame` per burst) also marks visible every block whose top edge has already reached the viewport, which covers a fast scroll that jumps over a row and the last block of the page, which can stop inside the bottom margin.
- Safety net: when `IntersectionObserver` is missing, `setupMotion()` returns before adding `js-motion`, so no block is ever hidden and the page stays fully visible.
- Rebuilt `dist/`.

## Creator photos from the CDN (0.9.16)

- `data/creators-source.csv` now has a creator code for all 36 creators and CDN photo URLs (`https://cdn.octathorpeweb.com/v1/creators/<slug>.webp`) for 35 of them; `animated-hindi-toon` has no photo and shows the gold initials avatar.
- CSP: `img-src` now allows `https://cdn.octathorpeweb.com` (no wildcards) in the `index.html` meta tag, the header example in `DEPLOY.md` and the rule in `PROJECT_BRIEF.md`. Nothing else in the CSP changed.
- New `js/creator-photo.js` picks the photo source for the creator list, confirm sheet, player panel and standings: a URL on the CDN host is used exactly as it is, a relative path such as `assets/creators/<slug>.webp` still works, and anything else (no photo, another host) or an image that fails to load falls back to the gold initials avatar.
- `tools/build-creators.mjs` keeps a CDN URL from the photo column unchanged and does not look for a local file; plain file names behave as before (map to `assets/creators/<file>`, warn when missing or unused).
- Mock data now speaks the real codes: the mock standings rows and the default `?creator=` use the codes from `data/creators.json` (`MURLI`, `DESIAI`, `MEMON`, `MASS`, `BHASKAR`, `TARANG`, `BAPPA`, `RAHIL`), with `UNKNOWN-CODE` still there to test the quiet skip. Without this the mock supporter view lost every standings row once creators had real codes. `README.md` and `TESTING.md` updated to match.
- Regenerated `data/creators.json` and rebuilt `dist/`. All 36 creators now have codes, so real mode and the built `dist/` list all 36 creators.

## Four late photos and nine more creators (0.9.15)

- Four late photos wired into existing rows of `data/creators-source.csv`: `veteran-krrish-gaming`, `game-cricket-category`, `sarpanch-style` and `hitwicket-dynamic` (photo column filled, notes cleared; nothing else in those rows changed). The photos are used as delivered — nothing resized or re-encoded.
- Nine creator rows added: `akatsuki-gamer`, `logic-lens-3d`, `ai-verse-ki-kahaniya`, `frost-gaming`, `animated-hindi-toon` (photo on hold — it shows a gold initials avatar), `digital-sheru-ig`, `digital-sheru`, `the-sheru-bhai` and `next-gen-toons`. Every existing `code` value is untouched — no creator has a code yet.
- `npm run creators:build` now writes 36 creators: 35 with a photo, 1 with an initials avatar (`animated-hindi-toon`), no duplicate slugs and no unused photo files. `data/creators.json` regenerated and `dist/` rebuilt. No code changes.

## Two more creators: Akatsuki Gamer and Logic Lens 3D (0.9.14)

- Added `akatsuki-gamer` (Akatsuki Gamer — YouTube only) and `logic-lens-3d` (Logic Lens 3D — Instagram only) at the end of `data/creators-source.csv`, with their 320×320 photos `assets/creators/akatsuki-gamer.webp` and `assets/creators/logic-lens-3d.webp` used as delivered (nothing resized or re-encoded). `npm run creators:build` now writes 29 creators — 25 with a photo and 4 with an initials avatar (`veteran-krrish-gaming`, `sarpanch-style`, `hitwicket-dynamic`, `game-cricket-category`), no duplicate slugs, and still no code on any creator (all 29 stay hidden in real mode until codes are added).
- `data/creators.json` regenerated and `dist/` rebuilt. No code changes.

## Plain English copy, creator code in the confirm sheet, standings above creators (0.9.13)

- Instructions, warnings and status messages are now plain English. Confirm sheet warning: "This choice is final for the event. You can't change it later. Your stars will count for {creator name}." (the Hinglish line "Baad mein change nahi hoga." is gone). How it works step I: "Your choice is locked for the whole event. Choose carefully." Rank 1 reward line: "Hold 1st: 2 Super Chests + Royal Vanguard." (dropped "Bas aise hi, boss!"). Rank 2: "Finish 2nd: 1 Super Chest + Tropic Wave. Earn more stars and go for #1!" Rank 3: "Finish 3rd: Santa Suit. The top 2 are within reach!" Missing-out card title: "You're missing out" (was "Arre! You're missing out"). Invite step 3: "Pick your creator here. You're all set." (was "Done, boss."). The error and status messages were already English. The hero tagline and the hero Hinglish hook are unchanged.
- Confirm sheet: under the creator name it now shows `Creator code: <code>` (set with `textContent`, hidden when the creator has no code).
- Supporter view only: the Standings section now sits above the creator cards. Public and no-creator views keep the old order (creators, then standings).
- Daily drops line: "New Babbar Bhai drops during the event. Follow Hitwicket so you don't miss one."

## Video player fills its frame (0.9.12)

- The tapped YouTube player no longer gets fixed pixel `width`/`height` attributes measured with `getBoundingClientRect()` at tap time — those attributes could capture a layout that was still settling and pin the player small in the top-left with black bars on the right and bottom. The iframe now relies only on `.videos__iframe` (`position: absolute; inset: 0; width: 100%; height: 100%; border: 0`) inside the `aspect-ratio: 9/16` wrapper, so it fills the whole frame at every width from 360 to 480 px. The poster, "Tap to play" behaviour, the privacy-friendly `youtube-nocookie` embed, `playsinline=1` and the CSP are unchanged.
- The component already supports a future 16:9 trailer through the existing `format: 'wide'` option in `VIDEOS` (`js/config.js`): `.videos__item--wide` switches the wrapper to `aspect-ratio: 16/9` and the poster to 960×540. No extra code was needed for that.

## New share image with brighter gold title (0.9.11)

- `assets/og-image.jpg` is the new share image: 1200×630 px, 109,933 bytes (107.4 KB), with the title in the brighter gold foil from 0.9.10. The markup did not change — `og:image` and `twitter:image` still point at `assets/og-image.jpg`, with `og:image:width` 1200 and `og:image:height` 630.
- `PROJECT_BRIEF.md`: the "Look" gold foil line now documents the `--gold-foil` stops (`#ECB830 0%`, `#FFEEB0 25%`, `#FFCD3C 50%`, `#FFEEB0 75%`, `#ECB830 100%`). Nothing else in the brief changed.

## Brighter gold foil heading gradient (0.9.10)

- The gold gradient behind "CREATOR'S LEAGUE", the section titles and every other `.gold-text` label used to run from `#B8860B` (dark gold) at both ends to `#FFC21A` in the middle, so the first and last letters of a heading read almost brown. The gradient is now a single `--gold-foil` variable in `:root` (it was duplicated in the `.section-title` and `.gold-text` rules, which now both point at the variable) with brighter end stops: `#ECB830 0%`, `#FFEEB0 25%`, `#FFCD3C 50%`, `#FFEEB0 75%`, `#ECB830 100%`.
- Nothing else changed: the `foil` animation (6s linear, 200% background-size), the silver and bronze variants, the text-shadow, the fonts and the sizes are as they were.

## Remaining creator photos (0.9.9)

- Added the last three creator photos to `assets/creators/` — `hit-kings.webp`, `supremacy-xi.webp` and `hw-shubham.webp`, used exactly as delivered (nothing resized, cropped or re-encoded) — and refreshed `data/creators-source.csv`. `npm run creators:build` now writes 23 creators with a photo and 4 with a gold initials avatar (`veteran-krrish-gaming`, `sarpanch-style`, `hitwicket-dynamic`, `game-cricket-category`); the warnings table no longer has any unused-photo, duplicate, missing-bio or no-social-link rows, and still lists the four long bios (over 160 characters).
- No code changes: `data/creators.json` regenerated and `dist/` rebuilt. `assets/creators/` is 23 files, 394.8 KB.

## Real creators from the CSV (0.9.8)

- `data/creators-source.csv` is the editable creator list (columns `slug, display_name, bio, youtube, instagram, photo, code, notes`; 27 creators, no personal data) and the new `npm run creators:build` (`tools/build-creators.mjs`, Node built-ins only) turns it into `data/creators.json` with `slug, name, bio, youtube, instagram, photo, code`. The CSV is parsed properly (quotes, commas, emojis, line breaks inside quoted cells), names and bios are only trimmed, and the script prints a warnings table: missing photo, missing bio, bio over 160 characters, no social link, missing code, duplicate slug, duplicate code, and photo files in `assets/creators/` that no row uses. A `package.json` holds the script and has no dependencies.
- Photos: 20 of the 27 creators have a 320×320 WebP at `assets/creators/<slug>.webp`, prepared outside the repo and used as they are — nothing is resized, cropped, converted, re-encoded or downloaded. The other 7 show a gold initials avatar. Every creator image carries width/height 320, `object-fit: cover` in the square medal frame, `loading="lazy"` below the first two rows and the alt text "<name> profile picture".
- The creator card now shows name and bio (clamped to 3 lines) instead of handle and pitch, and the confirm sheet shows the full bio. Social buttons still appear only for the platforms the creator actually has, opening a new tab with `rel="noopener noreferrer"`. The list stays vertical, shuffled on every reload and searchable by name.
- Real mode and the built `dist/` list only creators that have a code, and the build prints how many rows were left out (all 27 for now, so the section shows "Creators are joining soon."). Mock mode gives the rest a `MOCK-<slug>` placeholder code so the full list and pick flow can be tested; the mock standings now use the real slugs with those codes, plus a deliberately unknown `UNKNOWN-CODE` row. `GET /standings` rows whose `creator_code` is not in `data/creators.json` are skipped quietly instead of showing the raw code.
- Removed the nine SAMPLE_A–SAMPLE_I sample creators (there were no sample images in the repo), and `data/creators-source.csv` is no longer copied into `dist/`.
- Docs: `README.md` (new Creators section, mock codes, folder structure) and `PROJECT_BRIEF.md` (Files section, assets note, unknown-code rule) now cover editing the CSV and running `creators:build`.

## Store badges, social links and new key art (0.9.6)

- Added the official store badges, unmodified: `assets/badge-google-play.png` ("Get it on Google Play", 646×250 with Google's built-in padding) and `assets/badge-app-store.svg` ("Download on the App Store", black, English, from Apple's marketing tools). The invite card's Google Play / App Store text buttons are now badge image links, side by side with a 12px gap, the Google image scaled by 250/168 so both badge shapes have the same visible height (they wrap to two lines only at 360px). A smaller badge row was added to the footer.
- `STORE_LINKS` stays as `#` placeholders with the Adjust note: the event CSL (Android) and CPP (iOS) tracking links go there.
- New key art: `assets/og-image.jpg` (1200×630, 82.6 KB) from `assets/src/og-image-1200x630.jpg`, and the teaser poster `assets/video-kCQ6VknWVZo.webp` (540×960) from `assets/src/poster-1080x1920.jpg`.
- Hitwicket social links in config: `SOCIAL_LINKS` now has Instagram (`https://www.instagram.com/hitwicketsuperstars/`) and YouTube (`https://www.youtube.com/@HitwicketGame`) only (Discord and X removed), plus `WEBSITE_URL = 'https://hitwicket.com/'`.
- Footer: Instagram and YouTube icon links (inline SVG, aria-labelled by "Hitwicket on Instagram" / "Hitwicket on YouTube") and a `hitwicket.com` text link. New slim "Daily drops" strip just above the footer in all views (eyebrow, follow line, Instagram and YouTube outline buttons with icons). All external links are `https` and open with `target="_blank"` `rel="noopener noreferrer"`.
- CSP unchanged — every image is local.

## Joining bonus card (0.9.5)

- Rebuilt the joining bonus card inside the gold frame (glow pulse and light sweep) on a dark card background: Cinzel label "A royal welcome gift", gold-foil heading "Joining bonus", then a reward row — the Lion of Ranchi card on the left (tilted −6°, floating gently, soft green-gold glow behind; ~150 px wide at 390 px, shrinking to ~120 px at 360 px) and the training points icon (~72 px) on the right with "+10,000" and "Training points". The existing two lines sit under the row. Visibility is unchanged (public and nocreator only).
- Added `assets/lion-of-ranchi.webp` (360×464, 22.4 KB) and `assets/training-points.webp` (160×118, 5.7 KB), both trimmed to their edges, from the masters in `assets/src/`. Both images are lazy-loaded with width, height and alt text.
- Removed the old gift icon and the solid gold card; the lion card floats, the training icon sparkles, and both stop under reduce-motion.
- Housekeeping: fixed the garbled folder-structure line in `README.md` and removed the redundant `allowfullscreen` attribute from the video iframe (`allow` already includes fullscreen, and the browser warned about having both).
- Layout stability for the Lighthouse gate: matched the `Cinzel Fallback` width to Cinzel (`size-adjust: 136%`) so the hero tagline wraps identically before and after the font loads, and made the mock-only test switcher a single non-wrapping row so its height no longer changes when web fonts load.
- Video player fix: the tapped video iframe is now attached to the card and given its final width and height before YouTube starts loading (and is no longer `loading="lazy"`), and it is absolutely positioned to fill the media box — so the player opens at the full size of the designated 9:16 (or 16:9) area instead of falling back to YouTube's default small layout.

## Event videos (0.9.4)

- Added tap-to-play event videos: a new `#videos` section directly after the ticker in the public view, and the same videos inside the Legend card in the nocreator and supporter views (never both). `VIDEOS` in `js/config.js` is the ordered list (the trailer goes first when ready, `format: 'wide'`); an empty list hides the video section entirely.
- Each card is a gold-framed local poster (`assets/video-<id>.webp`, 540×960 for shorts, 960×540 for wide) with a round gold play button that pulses gently (stopped under reduce-motion) and a "Tap to play" label. Tapping swaps the poster for a `youtube-nocookie.com` iframe (autoplay, `playsinline`, focus moved to the iframe); starting one video turns any other playing video back into its poster.
- Added `frame-src https://www.youtube-nocookie.com` to the CSP meta tag and the `DEPLOY.md` headers — nothing else from YouTube or Google is allowed, and the page never contacts YouTube until a poster is tapped.
- Added the first poster (`kCQ6VknWVZo`, centre-cropped from `maxresdefault.jpg` because `oardefault.jpg` returns 404 for this video), kept the original in `assets/src/`, and documented the poster step in `README.md`.
- Added a metric-matched `Cinzel Fallback` (`size-adjust: 128%`) for the hero tagline so it wraps the same before and after the web font loads; this removes the hero layout shift that pushed Lighthouse mobile Performance below 90.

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
