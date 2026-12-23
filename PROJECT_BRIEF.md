# Creator's League website: project brief

Read this file before every task. If a task conflicts with this file, follow the task and tell me.

## What this is
A one-page, mobile-first website for **Babbar Bhai's Revenge**, a 9-day event in the mobile cricket game Hitwicket (23 to 31 December 2026). Players support one creator in the **Creator's League** (always written with the apostrophe on this site). A player's stars (max 30) add to their creator's total. Supporters of the top 3 creators win in-game rewards.

Players arrive from the game on a phone, with a token in the URL. Anyone else is a public visitor.

## Tech rules
- Plain HTML, CSS and JavaScript (ES modules). No frameworks, no build step, no npm packages. It must run by opening index.html through VS Code Live Server.
- Mobile first. Design width 390 px; must look right from 360 to 480 px; above 480 px the page is centred at max-width 480 px.
- All user-facing text lives in js/strings.js. Texts marked `// TODO Growth` are drafts.
- Never hardcode event dates. They come from GET /event.
- Never re-sort standings. The server's order is final.
- Creator cards are shuffled on every page load.

## Token rules (security)
- Read `?token=` from the URL once, keep it in sessionStorage only, then remove it from the address bar with history.replaceState.
- Send it only as the `x-auth-token` header, never in a URL or log. Never console.log it.
- `<meta name="referrer" content="no-referrer">` on the page.

## Three views (decided by GET /player and GET /standings)
| | public | nocreator | supporter |
|---|---|---|---|
| When | from_game false | from_game true, creator_code null | from_game true, creator_code set |
| Header button | "Get the game" (scrolls to invite) | "Pick your creator" (scrolls to creators) | "Standings" (scrolls to standings) |
| Hero | full | compact | compact |
| Your panel | hidden (invite section shown instead) | team, ID, stars bar, missing-out card | team, ID, creator, rank, your stars, creator stars, reward line |
| Creators | photo grid; tiles open a sheet with "Get the game" | photo grid; tiles open a sheet with "Support <name>" | vertical list (unchanged) |
| Standings | hidden | hidden | podium + list |

## Page sections, top to bottom
1. Header (sticky): trophy logo, "CREATOR'S LEAGUE", one gold button per view.
2. Hero: "HITWICKET PRESENTS", "BABBAR BHAI'S" + "REVENGE" (gold foil), "Creator vs Creator · One lion · One revenge", Babbar Bhai art on turning gold rays with sparkles, a 2 line story hook, countdown (Starts in / Ends in / Event over).
3. Faces strip (public and no-creator views): one row of 48 px round creator photos moving slowly sideways with the text "<count> creators. Pick your side." (count from the data). Tapping it scrolls smoothly to the grid. Static under prefers-reduced-motion, paused when off-screen, and hidden from screen readers except for one link to the grid.
4. Gold ticker: "CREATOR VS CREATOR ◆ ONE LION ◆ ONE REVENGE ◆ PICK YOUR SIDE ◆" scrolling.
5. Invite (public only): "Your royal invitation", 3 steps to open the page from the game, Google Play and App Store buttons.
6. Your panel (nocreator or supporter).
7. Joining bonus: "Reliable Lion of Ranchi + 10,000 training points, for eligible new players who pick a creator." Never say the bonus was granted.
8. The Contenders (public and no-creator views): a searchable grid of compact tiles — 3 columns from 360 to 480 px, then about 120 px columns as the page widens. Each tile is one button labelled "View <name>": round photo (~84 px) with the gold ring, the name in Teko (max 2 lines, centred), and one small social line. The social line shows the icon of the platform with more followers plus its compact count when that count is at least MIN_FOLLOWERS_SHOWN (1000), otherwise the icons of the creator's platforms with no number. No bio on the tile; a missing or failed photo shows the gold initials avatar. Random order on each reload, never sorted by followers, with the search box and "Showing X of Y creators". Tapping a tile opens a bottom sheet (reusing the confirm-sheet look): large photo, name and full bio, one button per platform (icon, platform name and count when at/above the limit, else icon and name only; opens in a new tab with rel="noopener noreferrer"), then a main button — "Support <name>" (no-creator, continues to the existing lock-in sheet, keeping the POST /support logic and the locked-for-the-event warning) or "Get the game" (public). The sheet closes with the X, a tap outside, Escape or the phone back button, and focus returns to the tile.
9. Standings (supporter only): "The Throne", top-3 podium (2nd, 1st, 3rd), then the rest as a list. Own creator marked "YOU". rank null shows "Not ranked yet" and a dash. Stars only — never show a creator's exact supporter count, in the standings or in the supporter panel (which shows your stars and creator stars only). Refresh button.
10. How it works: 4 steps with Roman numerals.
11. The Treasury: Rank 1 large glowing card (2 Super Chests + Royal Vanguard), Rank 2 silver (1 Super Chest + Tropic Wave), Rank 3 bronze (Santa Suit). "Earn at least 1 star to qualify. Sent by in-game mail after the event."
12. The Legend: broad story only. Never list the 10 matches.
13. FAQs: accordion.
14. Footer: logo, socials, Terms, Privacy, Support.

Event videos (heading "The story"): two tap-to-play 9:16 cards. The launch video comes first at full card width; the teaser sits below it at about 70% width, centred (never side by side). In the in-game views the same cards sit inside the Legend card. The poster is a local image; nothing loads from YouTube until a poster is tapped, and starting one video stops the other. Each player fills its whole 9:16 frame.

## Look
- Colours: --page #0E0A12; --section #1B1424; --card #2A2036; --line #3A2E4A; --gold #FFC21A; --gold-dark #B8860B; --gold-light #FFE7A3; --tan #F3C98B; --text #FFF4DC; --muted #C2B6D3; --silver #E2E6EC; --bronze #E8A36A; --error-bg #3A1820; --error #E5676F.
- Gold foil text: linear-gradient(100deg, #ECB830 0%, #FFEEB0 25%, #FFCD3C 50%, #FFEEB0 75%, #ECB830 100%) clipped to text, background-size 200%, moving slowly (the `--gold-foil` variable in css/style.css).
- Gold frame: 1.5 to 2 px border made from a gold gradient (#FFE7A3, #B8860B, #FFC21A, #7A5A12) around dark cards.
- Gold buttons: vertical gradient #FFE7A3 to #FFC21A to #D99A06, dark text, light sweep animation.
- Fonts (Google Fonts): Anton for headings and numbers, Cinzel 600/800 for small spaced-out labels, Inter for body text.
- Feel: grand and luxurious, like Babbar Bhai: rich, gold, confident. No emoji. Icons are inline SVG.
- Design reference: the HTML files in design-reference/ (exported from the mockup). Match their look, spacing and sizes. Their image paths (/_blob/...) must be replaced by files in assets/.

## Motion
Turning gold rays, floating Babbar Bhai and rewards, twinkling sparkles, light sweep on gold buttons, moving foil on headings, scrolling ticker, pulsing glow on the Rank 1 card, sections rising in when scrolled into view (IntersectionObserver). Reveal uses `threshold: 0` with `rootMargin: '0px 0px -10% 0px'` so an element of any height reveals, and containers that can be taller than the screen (the creator list) never get the reveal class. Everything must stop under `@media (prefers-reduced-motion: reduce)`, and JS motion must check `matchMedia('(prefers-reduced-motion: reduce)')`. Content must be visible even if animations never run, including when IntersectionObserver is missing.

## Assets (assets/)
logo (event logo: lion crest with "Babbar Bhai's Revenge"; used in the hero title, header, footer, favicon and share image), babbar.png (Babbar Bhai), trophy.png (lion trophy, used as decoration in the standings heading), lion-of-ranchi.png (Reliable Lion of Ranchi player card, joining bonus), training-points.png (training points icon, joining bonus), chest.png (Super Chest), royal-vanguard.png, tropic-wave.png, santa-suit.png. Creator photos are 320×320 WebP served from our CDN at `https://cdn.octathorpeweb.com/v1/creators/<slug>.webp`; the photo column in the CSV holds that URL, and the site uses it exactly as it is. A plain file name still works for local work and maps to `assets/creators/<file>`. Photos are edited outside the repo and never resized, cropped or re-encoded by the site or its tools. A creator with no photo, a photo on any other host, or a photo that fails to load shows the gold initials avatar.

## API contract
Base: API_BASE + "/events/babbar". Header `x-auth-token: <token>` on every call except GET /event. A missing or bad token on the GET calls means an anonymous visitor, not an error.

- GET /event → 200 {success, event_start, event_end} (ISO date-times). 404 {success:false, message} if not configured.
- GET /player → no token: {success:true, from_game:false}. Valid: {success, from_game:true, team_name, short_id, stars_contributed (0 to 30), creator_code (string or null)}.
- GET /standings → no token: {success, from_game:false, supporting:false, standings:[]}. No creator: {success, from_game:true, supporting:false, standings:[]}. Supporter: {success, from_game:true, supporting:true, standings:[{creator_code, total_stars, supporter_count, rank (number or null)}]}. Match rows to data/creators.json by creator_code; a row whose creator_code is not in data/creators.json is skipped quietly.
- POST /support, body {"code":"..."} → {success, status, creator_code?}. Limit 5 per minute per user. The server checks in this order and the first failure wins: 401 (no, expired or tampered token) → 429 (6th call within a minute) → 400 event_not_active → 400 invalid_code (empty or malformed) → 409 already_supporting → 400 code_not_found (well-formed but unknown) → 400 code_inactive / code_not_started / code_expired → 400 not_in_league → 200 supported. The response never says whether the joining bonus was granted.
- Tokens last 2 days. An expired or tampered token on the GET calls returns 200 with from_game false (never 401).
- Ranking (done by the server): total stars, then supporter count, then who reached that total first, then creator code name. A creator with 0 stars has rank null.

### Staging
- Base: https://staging.hitwicketsuperstars.com + /events/babbar (prefix to be confirmed on the first call). Event key babbar_bhai_revenge, event version 13.
- Admin test tools (staging only): Babbar Event Test page at admin.staging.hitwicketsuperstars.com/babbarTest: load an account by user id, generate valid/expired/tampered tokens, set stars per difficulty, link a creator code outside the event, set account age, seed standings, reset support and link.
- Test codes: LEAGUEA, LEAGUEB, LEAGUEC (league), PLAINONE (valid, not in league), one inactive, one not started, one expired, NOSUCH99 (does not exist).

| Result | Show (strings.js key) | Then |
|---|---|---|
| 200 supported | success | refetch player and standings, switch to supporter view |
| 409 already_supporting | alreadySupporting | refetch, show supporter view for the returned creator |
| 400 invalid_code / code_not_found | codeNotFound | stay |
| 400 not_in_league | notInLeague | stay |
| 400 code_inactive / code_not_started / code_expired | codeNotValidNow | stay |
| 400 event_not_active | eventNotActive | stay |
| 401 | reopenFromGame | stay |
| 429 | tooMany | disable confirm for 60 s |
| network error or 5xx | networkError | stay, not supporting |

## Copy rules
- Never name the social media trend or any real person it comes from. Refer to it only as "the trend".
- Never show internal numbers (targets, budget, costs, payouts, HC values).
- The character is always "Babbar Bhai".
- Mostly English with a few Hinglish lines.

## Files
index.html, css/style.css, js/config.js, js/token.js, js/api.js, js/mock.js, js/strings.js, js/app.js, js/creator-photo.js, js/creator-social.js, js/sections/faces.js, js/sections/creator-sheet.js, plus one js file per feature as tasks add them; data/creators-source.csv (the creator list to edit), data/creators.json (built from the CSV by `npm run creators:build`, i.e. `node tools/build-creators.mjs`; nothing calls it by hand); assets/ (creator photos in assets/creators/); tools/; package.json (npm scripts only, no dependencies); design-reference/; README.md; CHANGELOG.md; TESTING.md; .gitignore; .editorconfig.

Creator list rules: names, bios, links and codes are edited only in data/creators-source.csv (never add emails, phone numbers or real names), then `npm run creators:build` regenerates data/creators.json and prints a warnings table (missing photo, missing bio, bio over 160 characters, no social link, missing code, duplicate slug, duplicate code, unused photo file). Photos are 320×320 WebP prepared outside the repo and hosted on our CDN at `https://cdn.octathorpeweb.com/v1/creators/<slug>.webp`; the photo column holds that URL and `npm run creators:build` keeps it unchanged without looking for a local file. A plain file name still maps to `assets/creators/<file>`, and the build warns when that file is missing or unused. No resize, crop, conversion, re-encode or download anywhere. At runtime a photo is used only when it is on the CDN host or is a relative path; anything else, or a failed load, shows the gold initials avatar. Real mode and the built dist list only creators with a code; mock mode gives the rest a placeholder `MOCK-<slug>` code. The CSV also carries `youtube_followers` and `instagram_followers` (whole numbers or empty); `npm run creators:build` writes them as whole numbers or null. The site shows a follower number only when the larger count is at least `MIN_FOLLOWERS_SHOWN` (1000), otherwise icons only — and it works the same when the backend omits the two fields.

## Engineering rules (apply to every task)

**Code style**
- 2-space indent, single quotes, semicolons, LF line endings, UTF-8 (match .editorconfig; format with Prettier defaults).
- One feature per JS module; keep files under about 300 lines; no global variables; export only what other files use.
- Short JSDoc comment on every exported function.
- Names: camelCase for JS, kebab-case for CSS classes and file names.
- No dead code, no commented-out code, no console.log left in (console.error only for real errors, never with the token).

**Security**
- Never use innerHTML with data from the API or creators.json. Build elements with createElement and textContent.
- No inline scripts, inline event handlers (onclick=) or inline style attributes in HTML. This lets us use a strict Content-Security-Policy.
- Content-Security-Policy meta tag: default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://cdn.octathorpeweb.com; connect-src 'self' plus the API host when known.
- Creator social links: only https URLs; open with target="_blank" rel="noopener noreferrer".
- Nothing secret ever goes in the frontend or in git. API_BASE is not a secret.

**Accessibility**
- Semantic HTML (header, main, section with headings, button for actions, a for links).
- Visible focus style on every interactive element; touch targets at least 44 x 44 px.
- The confirm sheet is a real dialog: focus moves into it, Tab stays inside, Esc closes it, focus returns to the button that opened it.
- Status and error messages are announced with aria-live="polite".
- Text contrast at least 4.5:1. Every image has alt text, or alt="" if decorative.

**Performance**
- Images: WebP (with PNG fallback only if needed), correct width and height attributes, loading="lazy" below the fold; the hero image is preloaded.
- Fonts with display=swap. Total page weight under 1.5 MB on first load.
- Target Lighthouse mobile scores of 90+ for Performance, Accessibility and Best Practices.

**Reliability**
- Every API state in the contract is handled; nothing on the page breaks if an API call fails.
- If a standings row has a creator_code not in creators.json, skip that row quietly instead of crashing.
- Release version lives in js/config.js (VERSION). CSS and JS links in index.html carry ?v=VERSION so phones load new files after a release.

**Docs and tests**
- README.md: what the site is, how to run it locally, how mock mode and the test switcher work, how to switch to real mode, folder structure.
- CHANGELOG.md: one entry per step, newest first.
- TESTING.md: a checklist of every mock scenario and POST result with the expected outcome. Update it whenever a step adds behaviour.

**Git**
- The human runs git; you never need to. At the end of each task, suggest a one-line commit message in the form "type: summary" (types: feat, fix, style, docs, chore, refactor).
