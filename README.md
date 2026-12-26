# XbotGo UniLink — Team / Player R3 static mock

Static front-end mock (HTML + vanilla JS + CSS). All identities, authorization
states, publications and commerce responses below are **Mock fixtures** — no
real login, identity verification, payment channel, broadcast permission or
server callback is connected. Do not use it with production data.

| Object | Canonical address (GitHub Pages base) |
|---|---|
| Game | `…/game/edb8da05/` |
| Team | `…/team/team-falcons/` (requires an authorized fixture account) |
| Player | `…/player/player-leo/` (retired: one generic «not available on UniLink» page) |

Live examples:
<https://liuhsiao.github.io/xbotgo-unilink-mock/game/edb8da05/> ·
<https://liuhsiao.github.io/xbotgo-unilink-mock/team/team-falcons/> ·
<https://liuhsiao.github.io/xbotgo-unilink-mock/player/player-leo/>

The legacy `/u/<linkID>/` addresses still resolve to the same game
(`/u/edb8da05/`, `/u/fa2e195f/`). Links only locate an object. An unknown,
expired, withdrawn or timed-out link gets its own unavailable state and never
falls back to a sample match.

## Routes

| Path | What opens |
|---|---|
| `/game/<gameID>/` | One match: check-in (when its policy is open), live, recap, My Game |
| `/team/<teamID>/` | Private team page after the Account ID's role is checked |
| `/player/<playerID>/` | Generic retired-portfolio notice; never a name, timeline or clips |
| `/u/<linkID>/` | Legacy alias for `/game/<linkID>/` |
| `/` | Framed demo of the Falcons vs Lions sample with its preview layout |
| `/game/<id>/?stage=checkin\|live\|postgame` | Preview layout only — never permission; cannot make a stream live |
| `?d=<base64url-json>` | Demo display-data preview; gets no real match, roster, media or grant |
| `/game/<id>/?clip=<clipId>` | Deep link after the same per-account, per-clip checks |
| `/mock-fixtures.html` | Unlinked internal contract sample page (not product UI, no state writes) |

Copy always produces the canonical `/game/<id>/`, `/team/<id>/` or `/player/<id>/`
address with no query. Recipient pages (game/team/player) hide the intro column
and phone frame. The framed root demo, `/u/` and `?d=` keep the preview bar and
the 1 / 2 / 3 layout shortcuts.

## Identities, roles and fixtures

`data.js` carries the stable fixtures. All of these are fictitious.

- **Accounts** (`ACCOUNTS`) have an Account ID and one or more contact aliases.
  A contact only selects an Account ID for the Mock sign-in. Unknown typed
  contacts become separate local-only mock accounts. `parent.leo@example.com`
  and `parent.leo+new@example.com` are aliases of `acct-parent-leo` so the
  «change email, keep the same entitlement» path can be exercised.
- **Team roles** (`TEAM_ROLES`) belong to `(accountId, teamId)`. Only `active`
  Owner / Manager / Member / Viewer records grant anything. Owner and Manager
  see the mock team controls; Member and Viewer get read-only cards. Viewer
  does not get the official roster. `TEAM_INVITES` includes expired and pending
  records that grant nothing. A revoked Manager record also grants nothing.
- **Two different teams named Falcons**: `team-falcons` **#4821** (U12) and
  `team-falcons-7360` **#7360** (U14). They have different IDs, schedules and
  Owners. `team-lions` is #2031. IDs never derive from a team name.
- **Game sides** are explicit `sides[]` snapshots (`sideId`, home/away flag,
  nullable `teamId`, name, colour, league). Game team labels come from those
  snapshots; an index in `teamIds` is never used to guess home or away.
- **Entries** get a per-match `entryId` (`<gameCode>-e<N>`). Claims, check-in
  receipts and personal entitlements all use it. An entry can have no Player ID;
  `7f3a9c21-e4` (Sam #14) is that case. No web action creates a long-term Player ID.
- **Content grants** (`CONTENT_GRANTS`) are per `(accountId, gameId, purpose)`.
  A team role, a guardian grant, a check-in contact or a claim for another
  game is not an input to whole-match recap or live access.
- **Publications** (`PUBLICATIONS`) decide what a team page lists. Schedule and
  recording are separate kinds. There are duplicate rows to prove de-duplication,
  a withdrawn recording on one team while another team retains it, and a legacy
  `cloudShared: true` flag with no current publication (it must not backfill).
- **Seed claims** (`SEED_CLAIMS`) are explicit, revocable Mock result records
  for approved guardians / self. They are not produced by a check-in contact
  and the page has no Approve or Decline button. `PLAYER_GRANTS` records their
  provenance. `teamIds` on a Player profile is never used to enumerate a team
  page or authorize a recap.

Seed accounts worth trying:

| Contact | Mock fixture |
|---|---|
| `owner.falcons@example.com` | Owner · Falcons #4821 |
| `manager.falcons@example.com` | Manager · Falcons #4821 |
| `member.falcons@example.com` | Member · Falcons #4821 (roster, read-only) |
| `viewer.falcons@example.com` | Viewer · Falcons #4821 (no roster, no controls) |
| `owner.falcons7360@example.com` | Owner · Falcons #7360 |
| `owner.lions@example.com`, `viewer.lions@example.com` | Lions #2031 roles |
| `outsider@example.com` | signed in, no team role |
| `invite.expired@example.com`, `invite.pending@example.com` | invitation only — not access |
| `revoked.manager@example.com` | revoked Manager — not access |
| `live.viewer@example.com` | active live grant for `fa2e195f` and `c72e9b41` |
| `live.revoked@example.com` | revoked live grant — no access |
| `parent.leo@example.com` (+ `parent.leo+new@example.com` alias) | verified claims for Leo on `edb8da05`, `b4e7a2c9` |
| `parent.family@example.com` | two verified claims (Leo + Noah); separate entitlement from parent.leo |
| `parent.ryan@example.com`, `parent.noah@example.com` | verified claims for Ryan / Noah |
| `leo.self@example.com` | adult self claim for Leo, separate Account ID |
| `sam.guardian@example.com` | verified entry claim, no Player ID → My Game only on `7f3a9c21` |
| `visitor@example.com` | signed in, no claims (new visitor) |

Every other typed email/phone becomes a fresh local-only mock account. No
email, SMS or real identity check is sent. Mock OTP codes are shown on screen.

## Seed routes

| Game | State | What to check |
|---|---|---|
| `edb8da05` | Final · ready | Free signed-in replay; parent.leo / parent.family verified claims; set `.price`/buy removed; trial, confirm and locked clips |
| `b4e7a2c9` | Final · ready | Leo trial; Ryan has exactly one clip — confirm then no purchase lane at all |
| `7f3a9c21` | Final · restricted recap | visitor → no-access; `owner.falcons` / `manager.falcons` / `member.falcons` → full recap grant; `sam.guardian` → My Game only, no full replay/roster |
| `fa2e195f` | Live · streaming | guest / non-granted account → restricted, no poster/score/source; `live.viewer` → live |
| `c72e9b41` | Live · signal lost | guest restricted; `live.viewer` → Try again → live; switching/revoking rechecks and clears |
| `a41f2c7b` | Upcoming · rescheduled | 12-person roster 0/12; check-in re-opened only for this policy; parent/guardian contact, no new player flow |
| `5e8a1b70`, `9a7c2e10`, `f70c7360` | Upcoming | second Falcons vs Lions fixture; Lions fixture; another Falcons team (#7360) |
| `b45c0de1` | Upcoming · Basketball | basketball roster positions; check-in has no new-player form |
| `b4e7a2c9`, `d0a8f3c2`, `e6b14d59` | Final variants | processing 64% / no recording / single-clip / existing team page records |
| `c4a9c001` | Cancelled | check-in closed, no new registration |
| `7f3a9c21` | Final | members-only recap fixture |
| `e9a1ed02`, `deadbeef`, `7a3f00d1` | Expired / withdrawn / timeout | their own unavailable copy; timeout offers Retry |
| `f70c7360` | Upcoming | same-name Falcons #7360 schedule |
| unknown id | — | «Link unavailable»; never the sample match |

There is no public live or public team page. Game pregame/check-in information
is shown from the received link; live and recap access are checked separately.

## Page interactions

### Check-in (policy-gated, per match entry)

- `checkinPolicy` is explicit on a seed and defaults to closed for a custom
  `?d=` preview. A scheduled fixture can open check-in; a final/live/cancelled
  fixture shows a closed notice and does not build the roster DOM. There is no
  new real-name form unless `allowNewPlayer` is true (it is false for every
  seed; no scanning/proxy/child contact collection is offered).
- The entry states the purpose: match check-in and match-day updates for this
  game only. The consent copy states that checking in creates an XbotGo account
  or uses the existing one, and that a claim verification is separate.
- Only a parent / guardian contact is labelled and accepted for these youth
  fixtures. The old «empty roster → add your details» path is closed.
- The roster is keyed by `entryId`. Counts are one per entry (`checkedIn` /
  SET-style unique entry IDs). **Two parents registering the same player each
  get their own receipt**, while the count rises only once. Repeated submission
  by the same signed-in account or the same anonymous contact reuses its receipt.
- A receipt has its own ID and `accountId` / anonymous contact key. It stores
  only a masked contact for display and is never put on a roster row.
- Anonymous receipts are a one-page-view capability: the stored pointer is not
  restored after reload. Tapping a roster row never retrieves a previous
  parent's contact; it opens a fresh form (the stored old receipt is left
  intact for its owner). Starting another registration removes the previous
  receipt from the visible anonymous view.
- **Change contact** edits only the receipt that the current view can see; it
  never rewrites another parent's receipt, the entry, a Player or a Team.
- A check-in contact is **not** pre-authorization for highlights or the profile.
  The old check-in-contact → automatic claim shortcut is removed. A post-game
  claim still needs its own participation record / verified claim.

### Live: same match, separate live grant

- Not yet live (scheduled) has no play button. Full time keeps an explicit
  **Open the recap** action; a lost signal, a user pause or ended sample video
  never switches to Recap.
- Left-over `?stage=live` on an old `/u/` link is a preview layout only. It
  cannot make a stream live. Live now requires an active content grant for
  `(current Account ID, this Game, "live")`. Otherwise the page shows signed-out
  / this-account-no-access copy and **clears** the source, poster, score,
  events, stats and viewer strip from the live panel.
- `live.viewer@example.com` is the fixture with active grants. Guest and a
  signed-in `outsider` are restricted. `live.revoked` is denied.
- Signal lost stays in the live state and offers **Try again**. Every retry first
  revalidates access; a retry approval is bound to that Account ID and is cleared
  on an account change. Switching away during playback pauses it immediately.
- The sample uses the bundled clip as footage for demo only. No real stream.

### Recap and My Game

- Account verification is separate from content authorization. Signed out sees
  the public match summary plus the sign-in gate. Signed in is checked against
  direct content access:
  - `recapAccess: "signed-in"` is an explicitly shared free-replay fixture
    (still requires a verified mock account; never anonymous/public).
  - `"members"` / `"restricted"` requires an active recap `CONTENT_GRANTS` row
    for this Game and Account ID. Team-membership membership is not inferred;
    a claim for another Game, a roster Player's guardian or a teammate's
    relationship is not access.
- After sign-in, the free **Game Replay** (highlights, key moments, playback
  toggle) is available when that direct recap check passes. A failed check
  clears the replay rails/moments from the DOM too.
- **My Game** is entry-based, not `playerId`-based. Claims, entitlements and
  UI selection use `entryId`. An approved claim for `sam.guardian` on
  `7f3a9c21-e4` (no Player ID) opens a separate **My Game only** view when the
  account has no whole-match recap access. That view shows only the claimed
  entry's My Game card — never the full replay, roster or other players' names.
- A verified claim can play one **fixed** preview clip (first in its group).
  «Confirming this clip is free» is shown; after confirming, the same clip
  stays visible and playable above any locked list. A one-clip player (Ryan/
  `b4e7a2c9`) gets «that’s the only clip» and no purchase lane.
- The product page has **no purchase or refund control**. This mock has no
  verified payment channel, live quote or deliverable fulfilment, so it hides
  them instead of faking a charge. `?d=` / `?stage=` / old local timer orders
  cannot make a buy button or grant rights. The isolated
  `/mock-fixtures.html` page only lists §4.2/§4.3 contract samples and reads
  nothing from product storage.
- Claim statuses follow the R3 vocabulary: `pending`, `needs_info`, `disputed`,
  `approved`, `rejected`, `withdrawn`, `revoked`, `expired` (legacy `declined`
  → `rejected`, `released` → `revoked`). There are **no Approve, Decline,
  organiser-review or manual-follow-up buttons** in the parent pages.
  - An unverified request starts `pending` (or `needs_info` if no participation
    record was chosen). Withdraw closes it as `withdrawn`; a new request gets
    a new ID. A verified claim can be released → `revoked` and loses access.
  - Retrying pending/needs_info/expired repeats the **same** claim ID and bumps
    its version; withdrawn/revoked claims are never revived. A late result
    cannot restore them because no callback exists in the parent UI.
  - No 24h transfer, 72h close, organiser self-approval or automatic name
    binding. Names/numbers only find a candidate. With several candidates the
    visitor chooses; choosing only makes a request, never an approval.
  - A reported mistake (`trial-report`) pauses that entry's clips (including
    deep links and download), not the whole team or other entries. `trial-undo`
    clears only the report and cannot restore a released claim or expired grant.
- Entitlement key = `accountId + gameId + entryId + productScope`. Changing email
  alias keeps the Account ID and original entitlement; changing to another
  Account ID (including another parent) starts without that entitlement. No
  family sharing or cross-account order lookup.
- `locateClip` / `openClipFromQuery` / `handlePlayPersonalClip` / `openClip`
  now check the target Game, clip kind, current Account ID and entitlement:
  - a match-level clip/event uses the permitted recap replay and never uses a
    private personal clip as its poster or link target;
  - a personal clip requires an active approved claim for that entry. The first
    fixed clip is free; other clips require an explicit `unlockedClipIds` grant
    (never present from the disabled purchase UI). A same-goal event in Game
    Replay does not grant the personal paid cut;
  - a download is rechecked against `downloadAllowed` plus recap access.
  - a delayed `?clip=` restore checks the session epoch and aborts after a
    switch/expiry.
- Copy/share copies only the canonical `/game/<id>/`; it carries no contact,
  order, claim, role or media permission.

### Team page (`/team/<teamID>/`)

1. Authorization is checked **before** any team name, short code, venue,
   schedule, roster, share link or private meta text is rendered. The static
   team hero is hidden by default. Unauth → «This team is private. Sign in with
   the invited account.»; signed in without an active role → «This team hasn’t
   been shared with this account.» with Switch account. Both gate states hide
   the share button and use generic title/description/thumbnail metadata.
2. On success the page shows `Team name #shortCode`, the current role and only
   cards derived from **current publication records**:
   - schedule and recording are separate; a duplicate publication row still
     yields one card; a later withdrawn row wins;
   - recording withdrawn on team A does not remove team B; an independent Game
     link still works under its own policy;
   - a legacy `cloudShared: true` without a publication does not backfill.
   - final schedule without recording permission is a non-link card (no
     highlights affordance).
3. Only Owner/Manager get the isolated mock controls. They save `autoShare` and
   hidden local games per `(accountId, teamId)`. Changing them never affects
   another account's view or the shared publication fixture. Viewer/Member
   receive no controls, and a forged change event is refused after rechecking
   target team + active role. Auto-share is a labelled Mock preference only —
   it never publishes, and never backfills.
4. Official roster cards come from `TEAM_ROSTERS` only, not from
   `PLAYERS.teamIds`. Viewer and unauthorized accounts get no roster DOM.
   Team roster rows are plain text, not links into private Player pages.

### Player page (`/player/<playerID>/`)

The historical Player link now renders one generic closed page for everybody:
no name, avatar, Spotlight, stats, timeline, clip, share/copy or purchase
entry. A claim/guardianship never opens a whole profile. It only tells the
visitor to use the authorized area inside the XbotGo app. The old candidate
avatar anchors and Player timeline helpers are removed.

### Session boundaries (W24)

- Session is a local Mock object keyed by Account ID, expires after 24h. Sign
  in/out/switch, expiry, returning to the tab (`visibilitychange`) and a storage
  event from another tab all re-read the shared store.
- On an Account-ID boundary: close the clip dialog, clear personal selection/
  requests/previous claim view, clear pending OTPs, clear the live retry grant,
  clear the visible check-in receipt & form selection, and reset/refresh the
  team, postgame, live and My Game states. Session epoch invalidates deferred
  clip callbacks. Entitlements/orders are not deleted by signing out.
- `storage` events from another tab's sign-out/switch reset this tab. The
  session expiry timer signs the active account out; switching during live
  playback pauses and clears the previous account's media.
- Old `localStorage` shapes (`v1` check-in, `v2` personal) are deliberately not
  migrated into access. A legacy link still works and gets re-authorized.

### States / unavailable

Unknown / expired / withdrawn / timeout render their own unavailable page.
Timeout offers Retry; it never creates a new registration. Cancelled remains
readable with check-in closed. `?d=` is display-data only.

## Local state in this mock

| Key | Content |
|---|---|
| `xbotgo-unilink-mock:v2:<gameID>` | Check-in: added entries, checked-entry flags, separate receipts, current-view receipt pointer (an anonymous pointer is not restored after reload) |
| `xbotgo-unilink-mock:v3:personal` | Mock session (Account ID + expiry), claims, entitlements by stable key, retained orders, `(accountId,teamId)` team view preferences |
| old `…:v1:` / `…:v2:personal` | Not read for authorization. Kept untouched if present |

Everything is local to this browser/origin. Clear these keys (or use a private
window) to reset the demo. No data is uploaded or shared with the iOS prototype.

## Run locally

```bash
cd "xbotgo-unilink-mock"
python3 server.py            # http://127.0.0.1:4173/game/edb8da05/
```

`server.py` rewrites `/game/<id>`, `/team/<id>`, `/player/<id>` and `/u/<id>`
to `index.html` (200), so reload and paste work for every object. It serves
`/mock-fixtures.html` and `/scenarios.html` directly. No deploy or Pages write
is performed by the repo scripts.

## GitHub Pages notes

- Hosted under `/xbotgo-unilink-mock/`: the base path is detected at runtime;
  all asset URLs are relative. `index.html`, `404.html`, and both static
  `u/<code>/index.html` entries are identical copies of the same template (W25).
- `404.html` is the SPA fallback for `/game/…`, `/team/…` and `/player/…`
  paths; no server auth is implied. The page resolves the id from the pathname;
  unknown ids show their own state. Do not deploy from this task.
- `.nojekyll` keeps static files as-is.

## Mock limitations (honest)

- **Local only, single browser.** No backend: check-in, mock sessions, claims,
  entitlements, team role fixtures and preferences live in `localStorage`.
  Another device / the iOS App does not share them. Cross-device restore,
  real shared-service write-back, real identity verification and real payment
  are not implemented.
- **Mock OTP.** No email/SMS; code shown on screen. There is no rate limit or
  real server session. Fixture contact aliases are the only demo of «same
  account after an email change»; an arbitrary new email is a new local mock
  account and does not recover another account's entitlements.
- **Authorization fixtures, not production auth.** Team roles, invitations,
  content grants and approved claims are static mock rows. Expired/pending/
  revoked invitations and grants grant nothing. There is no live admin backend
  that can accept an invitation, transfer ownership or approve a claim.
- **Commerce is closed.** Purchase/refund buttons are removed from the product
  page; no timer grants clips. `/mock-fixtures.html` shows contract examples
  only and cannot alter the parent store. Real channels, receipts, refunds and
  cross-channel restoration remain unimplemented/frozen. No price promise is
  shown as an offer.
- **Live media.** Only the live-granted fixture accounts see the bundled sample
  clip; guest/non-granted link pages get restricted state with no source/
  poster/score. There is no real streaming service or public live policy.
- **Player profiles retired.** The historical `/player/` address is a generic
  notice; no full profile, timeline, purchase or data is shown. The App owns
  authorized Player management. This web mock cannot create a Player ID.
- **Check-in scope.** No new real-name/minor registration, scanning, proxy
  registration or child contact collection is available. Only seeded scheduled
  entries can be checked in; final/live/cancelled shows a closed notice. Old
  channel verification before a contact change is not modelled beyond the
  receipt being owned by the current account/current anonymous view.
- **Real channels not built.** No real notification retry, real invalid-code
  lockout, server claim rejection callback, household sharing, 24h/72h transfer,
  organiser approval, public team/player page, person merge, dark-mode or
  accessibility audit.
- **No deployment performed.** Editing these files does not push or deploy
  GitHub Pages.

`/mock-fixtures.html` is an internal, unlinked reference for the §4 contract
vocabulary. The product pages remain the source of interactive behavior; the
fixtures page never imitates a successful approval, payment or broadcast.
