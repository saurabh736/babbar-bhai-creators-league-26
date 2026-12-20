# Changelog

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
