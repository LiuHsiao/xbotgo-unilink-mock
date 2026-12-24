# XbotGo UniLink — public interactive mock

Static front-end mock (HTML + vanilla JS + CSS) for the three UniLink objects:

| Object | Canonical address (GitHub Pages base) |
|---|---|
| Game | `…/game/edb8da05/` |
| Team | `…/team/team-falcons/` |
| Player | `…/player/player-leo/` |

Live examples:
<https://liuhsiao.github.io/xbotgo-unilink-mock/game/edb8da05/> ·
<https://liuhsiao.github.io/xbotgo-unilink-mock/team/team-falcons/> ·
<https://liuhsiao.github.io/xbotgo-unilink-mock/player/player-leo/>

The legacy `/u/<linkID>/` addresses still resolve to the exact same game
(`/u/edb8da05/`, `/u/fa2e195f/`). An unknown id never falls back to the sample
match — it shows its own unavailable state.

> Screenshot captions in `shots/` predate the 2026-12-23 changes (the old
> check-in layout and `/u/` labels). The same scenarios are still reachable.

## Routes

| Path | What opens |
|---|---|
| `/game/<gameID>/` | One match: check-in, live, recap, Find My Highlights |
| `/team/<teamID>/` | Light team page: Live now, Upcoming, cloud-shared history |
| `/player/<playerID>/` | Personal highlights + match timeline (authorization checked) |
| `/u/<linkID>/` | Legacy alias for `/game/<linkID>/` |
| `/` | Framed demo of the Falcons vs Lions sample (stage switcher) |
| `/game/<id>/?stage=checkin\|live\|postgame` | **Preview** controls only — never a permission |
| `?d=<base64url-json>` | Demo preview data; still works on `/u/` and `/` |
| `/game/<id>/?clip=<clipId>` | Deep link to a personal clip after the access check |

`?d=` and `?stage=` are demo preview controls. They are never written into a
copied link and never grant access. Copy always produces the canonical
`/game/<id>/`, `/team/<id>/` or `/player/<id>/` address (no query).

Recipient pages (`/game/`, `/team/`, `/player/`) hide the intro column, phone
frame, stage switcher and demo footnote (mobile-first, max 620px reading
width). The old framed demo (root, `/u/`, `?d=`) keeps the three-step preview
bar and the 1 / 2 / 3 hotkeys.

## Seed data (static, in `data.js`)

| Game | State | What it shows |
|---|---|---|
| `edb8da05` | Final · ready | Falcons 2–3 Lions — full recap, Find My Highlights, claim demo |
| `fa2e195f` | Live · streaming | Riverside vs Northside, 64′ |
| `c72e9b41` | Live · signal lost | Lions vs Falcons 1–1, 52′ → **Try again** retry |
| `a41f2c7b` | Upcoming · rescheduled | Falcons vs Herons, 12-person roster at 0/12 |
| `5e8a1b70` | Upcoming | second Falcons vs Lions fixture (same title, different day) |
| `9a7c2e10` | Upcoming | Lions vs Eagles (published to the Lions team only) |
| `b45c0de1` | Upcoming · Basketball | Hawks vs Storm — basketball positions, no soccer roles |
| `b4e7a2c9` | Final · ready | Falcons vs Eagles — Leo's previous match |
| `d0a8f3c2` | Final · processing | Falcons vs Tigers — upload/processing card, 64% |
| `e6b14d59` | Final · no recording | Falcons vs Bears — no playable video |
| `c4a9c001` | Cancelled | Falcons vs Comets — readable, check-in closed |
| `7f3a9c21` | Final · members only | Signed in as an ordinary visitor → “not shared with this account” |
| `e9a1ed02` | Expired | link-expired page |
| `deadbeef` | Revoked | link-withdrawn page |
| `7a3f00d1` | Timeout | “Couldn’t check this link” + Try again |

Teams: `team-falcons`, `team-lions`, `team-riverside`, `team-northside`,
`team-herons`, `team-tigers`, `team-eagles`, `team-bears`, `team-comets`,
`team-hawks`, `team-storm`.

Players: `player-leo` (#10), `player-ryan` (#7), `player-noah` (#11). Ryan has
exactly one clip this match (free, nothing to buy); Leo and Noah have several.

Demo accounts (you can also type any email/phone — a brand-new visitor):

- `parent.leo@example.com` — Leo's guardian (pre-authorized)
- `parent.family@example.com` — guardian of Leo + Noah (two authorized players)
- `visitor@example.com` — new visitor, goes through a pending claim

## Page interactions

### Check-in (collapsed by default)

- The first screen of a check-in-stage game shows the match and one optional
  **Check in** button. The summary, roster and form stay collapsed until it is
  tapped; browsing the match never opens a form. Returning to Check-in does not
  re-open it. Empty rosters still allow adding your details.
- Roster entries use a stable `playerId` when one exists and otherwise a
  per-match id. Counts are per player (two parents registering the same child
  does not add a second person). Same name + number is *not* auto-merged — the
  toast asks you to select the player from the list instead.
- Tapping an unregistered roster row asks only for one contact + consent; the
  name / number / position fields are disabled. The new-player form now accepts
  an empty jersey number ("if known").
- Positions follow the sport: soccer (Goalkeeper / Defender / Midfielder /
  Forward) or basketball (Guard / Forward / Center).
- The consent disclosure covers auto-registration, match-day updates and the
  one-clip free preview. Submit without consent is blocked.
- On success a receipt shows the masked channel, plus **Change contact** and
  **Add another player**. Duplicate submits never increase the count.
- A rescheduled match shows its new kickoff time (and the previous time) on the
  check-in entry. A cancelled match shows a cancelled notice and no check-in.
- A new contact update keeps the existing check-in; channels are only rendered
  masked. (Verification of the old channel before correction is not modelled —
  see limitations.)

### Live: from the match's own state

The looping sample clip is no longer treated as “live”. The panel reads the
game's state + stream state:

- scheduled → “Not live yet” + kickoff time (no play button)
- live + streaming → the player, scoreboard and feed (video is this match's preview)
- live + stream lost → “Signal lost — reconnecting” + **Try again** (score stays)
- final → “Full time” + **Open the recap** (never the other way round)
- cancelled → match cancelled

The match feed and stats live in a collapsed **Match feed & stats** disclosure.
Score, minute, feed and stats come from this game only. A custom `?d=` match
clears everything the template supplied (no sample goals or stats). Events that
map to a clip (`clipId`) are clickable and open that clip.

### Recap: account verification ≠ content access

- Signed out → only the public summary: team names, final score, FULL TIME and
  the sign-in gate (no date/venue, video, names, stats or share).
- The mock OTP flow is unchanged: contact → code (shown on screen, mock only) →
  verify; wrong and expired codes stay on the code step; **Resend** rotates the
  code; **Change contact** goes back. The code expires after 5 minutes.
- After verifying, access is checked again: `recapAccess: "anyone"` games open
  the full recap; the members-only sample (`7f3a9c21`) shows “This recap isn’t
  shared with this account” for an account without team access.
- The account session is shared by `/game/`, `/team/` and `/player/` for 24h in
  this browser, so you don’t verify again on the next allowed page.
  **Switch account / Sign out** clear the previous account’s private view
  (personal section, player page, receipt).
- Recap media follows `media.state`: uploading / processing (with %) /
  failed / none each show their own card and no play button. When the recap is
  ready the page mirrors the App match detail: cover → league → crested score →
  date → Ask Agent → **My Game / Game Replay / Stats** tabs.

### Game detail content (2026-12-24, mirrors App match detail)

- **Game Replay** is free after the sign-in + content-access gate: Game Play
  (Find My Highlights entry, Intelligent Replay / Full playback toggle, 05:32 /
  46:11 poster), **Highlights** (All / Goals / Attacks / Defense / Penalties
  chips) and **Key moments** (same chips, 2-column cards from `events`). Both
  rails filter from the match's own `clips` / `events`; an empty lane says
  “Nothing in this lane yet — switch back to All.”
- **My Game** is the UniLink personal flow (`personalSection`, N01–N08):
  the first fixed clip is a free preview. After “Yes, this is Leo” the confirmed
  preview **stays visible and playable** above the paid list (1 + N: the free
  clip + N unlockable clips, not N). The same kept-preview block is shown while
  the order is verifying/paid/generating and after a refund; the ready state
  lists all N + 1 unlocked clips. The rest of the entitlement logic is unchanged.
- **Stats** mirrors the App's locked state: lock, “Get more highlight, technical
  report and match insights with ProSoccer SP”, ✦ Go ProSoccer SP (mock toast).
- Ask Agent (mock toast), copy/share and Save recap stay. `analysis: false`
  hides the Find My Highlights entry and the personal section; no clips shows
  the empty lane and the video poster still works. Every game-specific label
  (league, date, crest, score, clips, moments) comes from this match only.
- Verified via CDP at 430px: signed-out gate, signed-in tabs, chip counts
  (3 highlights / 5 moments), playback toggle, clip dialog from Highlights,
  My Game flow, Find My Highlights → My Game, sign out → gate. No console errors.
- Share copies only the canonical game link. **Save recap** only appears when
  this game allows downloads and the media is ready; its filename matches this
  game. Saving is not tied to a personal unlock.

### Find My Highlights (N01–N08 local state machine)

1. Signed-in recap, below the main video → **Find My Highlights**. With exactly
   one authorized/pre-authorized player it opens that player directly; with
   several you pick; otherwise you can pick a roster candidate or “Not on the
   list? Request a claim”.
2. Claim: “This is me / This is my child”. A guardian account or a check-in
   contact is pre-authorized and goes straight to the trial. Otherwise the claim
   is **pending**: a mock “organiser review” panel lets you Approve or Decline it
   locally (there is no real manager).
3. Trial: one **fixed** clip (first in the player's seed) — same after refresh,
   sign-out or reload. “Yes, this is Leo” confirms for free; “Not Leo — report a
   mistake” pauses the claim and the sale (no charge), with undo.
4. Offer: the other clips with price ($4.99 USD), cloud-processing inclusion,
   readiness time, 12-month availability and download scope. A one-clip player
   (Ryan) sees “that's the only clip — free to replay” and no purchase button.
5. Buy: an order is created **verifying → paid → generating → ready** (timers
   in the mock; a **Check order status** button looks the same order up).
   Cancel is free; once ready the clips unlock and can be played. There is one
   order per account+game+player — checking cannot place a second charge.
6. **Demo: refund this order** returns to the free preview; **Release this
   claim** stops personal access and keeps the order history. A released claim
   is never auto-approved again (ask → pending → review).

At the end of the flow, the state is stored per account and survives a reload,
a new tab or the other pages: `/player/player-leo/` shows the unlocked
highlights, `/team/team-falcons/` lists the match. Local only — see limitations.

### Team page (`/team/<teamID>/`)

- Header: crest initials, team name, sport/league/venue.
- Sections in order, empty ones hidden: **Live now** (live stream or
  “Reconnecting” when the stream dropped) → **Upcoming** (ascending start time;
  a moved game shows the previous time) → **Cancelled** → **Past games · cloud
  shared** (newest first; processing/no-recording cards never show a play
  affordance).
- **Team sharing settings** (organiser preview, details): an auto-share toggle
  for future recordings (off by default, never backfills) and a per-game tick
  list. Unticking a game removes it from this team page only — the single game
  link still works. Roster is behind a collapsed members-only disclosure.

### Player page (`/player/<playerID>/`)

- Signed out → generic profile + Sign in. Signed in without access → “This
  account doesn’t have access” + Switch account.
- Guardian (owner) → Spotlight (latest match) + full match timeline. An account
  that only claimed one match sees the free-preview subset and an unlock hint.
- Timeline entries carry gameID/playerID/clipID; a clip opens with a **Watch in
  this match** link only when the account also has whole-match access.
  Otherwise the clip stays playable in place and a note explains the difference.
  `/game/<id>/?clip=<clipId>` opens that clip directly after the same check.
- Player share copies `/player/<playerID>/` (your access is not passed on).

### States / unavailable

Unknown id → “Link unavailable” (never the default match). Expired → “This link
has expired”. Revoked → “This link was withdrawn”. Timeout → retry button.
Cancelled stays readable in its own game page with check-in closed. `?d=` is
data-in-URL for demo only.

## Local state in this mock

| Key | Content |
|---|---|
| `xbotgo-unilink-mock:v1:<gameID>` | Per-game check-in: added players, checkedIn, registrations (mock contacts), lastReceipt |
| `xbotgo-unilink-mock:v2:personal` | Account session, claims, entitlements, orders, team sharing settings |

Everything is local. Clear these keys (or use a private window) to reset the
demo. The first `localStorage` session object from the previous build is no
longer used (the account session is now global); check-in records still load.

## Run locally

```bash
cd "UniLink-Mock"
python3 server.py            # http://127.0.0.1:4173/game/edb8da05/
```

`server.py` rewrites `/game/<id>`, `/team/<id>`, `/player/<id>` and `/u/<id>`
to `index.html` (200), so reload and paste work for all three object kinds.

## GitHub Pages notes

- Hosted at `/xbotgo-unilink-mock/`: `index.html`, `404.html`, and the static
  `u/<code>/index.html` entries detect the base path at runtime, all asset URLs
  are relative, and those files are identical copies of `index.html`.
- `404.html` is the SPA fallback for `/game/…`, `/team/…` and `/player/…`
  paths (there are no matching directories on disk); the page resolves the id
  from the pathname and unknown ids show their own unavailable state.
- `.nojekyll` keeps the static files as-is.

## Mock limitations (honest)

- **Local only, single browser.** There is no backend: check-in, accounts,
  claims, entitlements, orders and team settings live in this browser's
  `localStorage`. Another device / the iOS App does not share them. The
  cross-device restore, real shared-service write-back, real payments and
  “Web 付款后 App…” behaviour are not implemented.
- **Mock OTP.** No email/SMS is sent; the code is shown on screen. Any valid
  email/phone becomes an account. There are no rate limits or server sessions.
  The session lasts 24h in this browser and is not a real login.
- **Mock authorization.** Pre-authorization = a seeded guardian account or a
  check-in contact on this device. Review/approve/decline are local “demo
  organiser” buttons; there is no real team manager, no org roles, no
  revocation from an admin panel. There is no real Team Network write-back.
- **Mock commerce.** Price is fixed ($4.99); payment verifies via timers, not a
  payment provider. No tax, receipts, real refunds or accounts receivable.
  Refund/claim release only change local state.
- **Mock media.** All clips play the same bundled sample file; clip ids,
  posters, titles and durations are seed data. There is no real streaming,
  upload or processing. Live “streaming” uses the bundled file for demo.
- **URLs.** `?d=` (preview data) and `?stage=` (preview stage) remain for the
  framed demo only; they are not permissions and are not copied. `?clip=` is a
  deep link that still checks the account's access.
- **What was not built.** Old-channel verification before editing a check-in
  contact, real reschedule notification delivery/retry, real “invalid code
  locked out” states, real claim rejection notices from a server, arbitration
  for duplicate claims, a real roster/library (Team Network) edit flow, dark
  mode / accessibility audit, and actual App deep linking.
