# Testing checklist

Open the site through VS Code Live Server. Every mock call waits 600 ms.

## Mock scenarios (`?mock=`)

- [ ] `index.html?mock=public` — full hero (eyebrow, title, tagline, Babbar Bhai over rays, story hook) with a full countdown card labelled "Ends in" and 4 digit boxes; 8 shuffled creator names are listed.
- [ ] `index.html?mock=nocreator` — compact hero with a one-line "Ends in" countdown; header button says "Pick your creator"; 8 shuffled creator names are listed.
- [ ] `index.html?mock=supporter` — compact hero with a one-line "Ends in" countdown; header button says "Standings"; 8 shuffled creator names are listed.
- [ ] `index.html?mock=prestart` — full public hero with a countdown card labelled "The battle begins in" counting down.
- [ ] `index.html?mock=ended` — full public hero whose countdown shows "The event is over" and no digit boxes.
- [ ] `index.html?mock=noevent` — hero renders without a countdown (countdown hidden, nothing broken).

## POST results (`?post=`)

- [ ] `?post=ok` — `POST /support` returns 200 `{success:true, status:"supported", creator_code}`.
- [ ] `?post=already` — `POST /support` returns 409 `{success:false, status:"already_supporting", creator_code:"SAMPLE_D"}`.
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
- [ ] FAQ chevron rotates when a `<details>` opens and does not animate under `prefers-reduced-motion`.
- [ ] Tabbing through the page shows a visible focus ring on every link, button and FAQ summary.
- [ ] No horizontal scroll at 360px.

## Creators

- [ ] `?mock=public` — "Meet the creators" row with gold-framed cards, initials fallback, dots, no Support buttons.
- [ ] `?mock=nocreator` — "Pick your creator" row with enabled Support buttons on every card.
- [ ] `?mock=supporter` — "Meet the creators" row with no Support buttons.
- [ ] Before the event starts, Support buttons show the disabled "Opens on <date>" label (requires a mock/real event where `from_game` is true and the event is upcoming).
- [ ] Dots stay in sync while swiping; tapping a dot scrolls to that card.
- [ ] Reloading twice reshuffles the order between loads but keeps it stable within one load.
- [ ] Clicking Support dispatches `creator:pick` with the correct `code` and `name`.
- [ ] The missing-image card falls back to gold-framed initials; long names and pitches wrap neatly.
- [ ] With `prefers-reduced-motion` on, rays stop and dot taps jump instantly; the page itself has no horizontal scroll (only the row scrolls).

## Player panel

- [ ] `?mock=public` — the panel section is hidden.
- [ ] `?mock=nocreator` — team card (team, ID, stars progress bar) and the gold "Arre! You're missing out" card with "Choose your creator" button.
- [ ] `?mock=supporter&creator=SAMPLE_D` — rank 1 panel: "#1", stats, and the rank-1 reward line with chest + Royal Vanguard images.
- [ ] `?mock=supporter&creator=SAMPLE_B` — rank 2 panel: "#2" and the rank-2 reward line with chest + Tropic Wave images.
- [ ] Rank 3 creator (`SAMPLE_A`) — "#3" and the rank-3 Santa Suit reward line.
- [ ] Rank 5 creator (`SAMPLE_E`) — no images, "Push your creator into the top 3 to win rewards."
- [ ] Unranked creator (`SAMPLE_G`) — "Not ranked yet" and "Earn stars to put your creator on the board."
- [ ] `?creator=SAMPLE_X` — unknown code shows the code as the name with initials from the code.
- [ ] The progress bar exposes `role="progressbar"` with `aria-valuemin/max/now` and a label.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no inline styles.

## Standings

- [ ] `?mock=supporter&creator=SAMPLE_B` — podium shows 2nd/1st/3rd in that order with the player's creator tagged "YOU" on the 2nd spot.
- [ ] `?mock=supporter&creator=SAMPLE_E` — the player's creator appears in "The chasers" list with a gold border and "YOU".
- [ ] `?mock=supporter&creator=SAMPLE_G` — the player's creator shows "Not ranked yet" in the list.
- [ ] `?mock=ended&creator=SAMPLE_B` — eyebrow "◆ The Winners ◆" and title "Final standings".
- [ ] Ranks 4 and 5 keep the server's order despite the tied `total_stars`.
- [ ] Refresh shows "Updated just now", blocks double taps with a "Wait 7s" countdown, and keeps old data on failure.
- [ ] `?get=network` makes refresh fail and show the network error without clearing the standings.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no new inline styles.

## Confirm sheet and pick flow

- [ ] `?post=ok` — sheet closes, view switches to supporter, panel shows "You're in <name>'s army!", standings/picked data refreshes.
- [ ] `?post=already` — sheet closes, supporter view for `SAMPLE_D`, banner "You're already supporting <name>.".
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
- [ ] `?mock=supporter&creator=SAMPLE_D` — "Your creator is here" ribbon on the Rank 1 card.
- [ ] `?mock=supporter&creator=SAMPLE_B` — ribbon on the Rank 2 card.
- [ ] `?mock=supporter&creator=SAMPLE_A` — ribbon on the Rank 3 card.
- [ ] `?mock=supporter&creator=SAMPLE_E` — no ribbon.
- [ ] The ribbon updates after a refresh or a pick.
- [ ] Sections fade/rise in on scroll; nothing is hidden with JS disabled or reduced motion.
- [ ] Off-screen animated sections get `.is-offscreen` and their animations pause.
- [ ] No horizontal scroll at 360px; no console or CSP errors; no new inline styles.

## Edge states and slow/failing requests

- [ ] `index.html` with no params — panel, creators and standings show gold shimmer skeletons, then fill in once the API responds.
- [ ] `index.html?get=slow` — the three skeletons stay visible while the mock waits 4 seconds.
- [ ] `index.html?get=network` — public view with a gold "We're having trouble connecting." notice and a Retry button.
- [ ] `index.html?get=player_fail&token=abc123` — public view, invite hidden, "We couldn't load your details…" notice with Retry.
- [ ] `index.html?get=standings_fail&mock=supporter&creator=SAMPLE_B` — supporter view with the standings replaced by "Couldn't connect…" and a Retry button.
- [ ] `index.html?get=event_fail&mock=nocreator` — nocreator view still renders, Support buttons stay enabled, countdown hidden.
- [ ] `index.html?mock=expired` — public view with the "Your game link has expired…" notice, no player panel, and `sessionStorage.cl_token` is cleared after load (the mock stores a token, `GET /player` returns `{success:true, from_game:false}`).
- [ ] `index.html` (no token, `from_game:false`) — normal public page with the invite and no notice.
- [ ] `index.html?token=abc&mock=public` — token present at load and `GET /player` returns `from_game:false`, so the "Your game link has expired…" notice shows, the token is cleared from `sessionStorage`, and the address bar no longer has `token`.
- [ ] `index.html?token=abc&mock=supporter` — valid token (`from_game:true`), supporter view, no expired notice, token kept in `sessionStorage`.
- [ ] `index.html?mock=prestart` — Support buttons are disabled "Opens on <date>" and the panel shows "Picking opens on <date>.".
- [ ] `index.html?mock=ended&creator=SAMPLE_B` — header CTA and standings title read "Final standings".
- [ ] Going offline (DevTools) shows the red "You're offline" banner; the standings Refresh and the confirm-sheet Lock in are disabled until back online.
- [ ] Clicking a Retry button re-runs the failing request and updates the page (no console errors).
- [ ] No horizontal scroll at 360px; no console or CSP errors; no inline styles.
