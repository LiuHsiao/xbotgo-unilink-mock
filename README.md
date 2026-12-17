# XbotGo UniLink — public interactive mock

Public, shareable front-end mock of the XbotGo UniLink match-day page. One stable
URL, three stages: **Check-in → Live → Analysis & Video**.

- Example: <https://liuhsiao.github.io/xbotgo-unilink-mock/u/edb8da05>
- Another fixture: <https://liuhsiao.github.io/xbotgo-unilink-mock/u/fa2e195f>
- Mock link generator: <https://liuhsiao.github.io/xbotgo-unilink-mock/create.html>

![Check-in](shots/01-checkin.png)

| Live | Analysis & Video | Generator |
|---|---|---|
| ![Live](shots/02-live.png) | ![Post-game](shots/03-postgame.png) | ![Generator](shots/create.png) |

The generator packs the fixture details (teams, date, venue, format, starting
stage) into the URL's `d` query parameter. No backend is required; the link works
from any static host.

## Shareable page

- Tap a player row to check in; the count and progress update.
- Tap **Not on the list? Add your details** to add a new player and check in.
- On **Live**, the sample clip loops; tap the video to pause / resume. Score,
  match feed, viewers and stats are all part of the mock.
- On **Analysis & Video**, tap the hero recap or a **Top moments** row to open the
  local video preview; AI analysis, stats, Share and Save are included.
- Share / copy controls copy the current preview link (including the embedded
  fixture details and the current stage).

### Inconspicuous mock controls

The stage switch is intentionally hidden from the public page:

- Tap the tiny **•••** button in the bottom-right corner.
- Choose **Check-in / Live / Analysis & Video** in the panel.
- Or press **1 / 2 / 3** on a keyboard.
- The panel also links to the generator.

This lets the recipient explore all three match-day stages without the public
page looking like a design demo.

## Generator

`create.html` builds a public link from:

- Home team / away team
- Date & time label
- Venue
- Format
- Starting stage

The roster uses Leo, Ryan and Noah and the demo score stays 2–3. Generated
pages reuse the same sample match content, with team names swapped throughout.

## Run locally

```bash
cd "UniLink-Mock"
python3 server.py
# http://127.0.0.1:4173/u/edb8da05
# http://127.0.0.1:4173/create.html
```

## GitHub Pages notes

- Hosted as a project site at `/xbotgo-unilink-mock/`. `index.html`, `create.html`
  and `404.html` each detect that base path at runtime; all asset URLs are
  relative.
- `404.html` is the SPA fallback for clean `/u/<code>` links. A generated code
  does not need a matching file on disk.
- `.nojekyll` keeps the static files as-is.

This is a front-end mock. Real email delivery, live streaming, cloud storage,
multi-visitor check-in sync and production stage routing are not implemented.
