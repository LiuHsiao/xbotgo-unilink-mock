/* XbotGo UniLink — interactive mock
   Paths: /game/<gameID>/  /team/<teamID>/  /player/<playerID>/  (+ legacy /u/<linkID>/)
   ?d= and ?stage= are demo preview controls only. They never grant access. */

const UNILINK_SEED = window.UNILINK_DATA;
const MATCHES = UNILINK_SEED.MATCHES;
const TEAMS = UNILINK_SEED.TEAMS;
const PLAYERS = UNILINK_SEED.PLAYERS;
const DEMO_ACCOUNTS = UNILINK_SEED.DEMO_ACCOUNTS || [];
const ACCOUNTS = UNILINK_SEED.ACCOUNTS || [];
const TEAM_ROLES = UNILINK_SEED.TEAM_ROLES || [];
const TEAM_INVITES = UNILINK_SEED.TEAM_INVITES || [];
const TEAM_ROSTERS = UNILINK_SEED.TEAM_ROSTERS || {};
const PUBLICATIONS = UNILINK_SEED.PUBLICATIONS || [];
const CONTENT_GRANTS = UNILINK_SEED.CONTENT_GRANTS || [];
const PLAYER_GRANTS = UNILINK_SEED.PLAYER_GRANTS || [];
const SEED_CLAIMS = UNILINK_SEED.SEED_CLAIMS || [];
const ENTRY_HIGHLIGHTS = UNILINK_SEED.ENTRY_HIGHLIGHTS || {};

const STAGES = ["checkin", "live", "postgame"];
const STAGE_LABELS = { checkin: "Check-in", live: "Live", postgame: "Recap" };
const STAGE_ALIASES = {
  checkin: "checkin", "check-in": "checkin", "check_in": "checkin", preg: "checkin",
  live: "live", "in-match": "live", during: "live",
  postgame: "postgame", "post-game": "postgame", "post_game": "postgame", recap: "postgame", analysis: "postgame"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const ACCENTS = ["#b8f44c", "#65aaff", "#ffb45a", "#ff82b2", "#c79cff"];
/* v2 check-in and v3 personal storage are new shapes. Old locally generated
   approvals / timer orders are deliberately not migrated into access. */
const STORAGE_PREFIX = "xbotgo-unilink-mock:v2:";
const PERSONAL_KEY = "xbotgo-unilink-mock:v3:personal";
const PERSONAL_VERSION = 3;
const PRODUCT_SCOPE = "my-game-highlights-v1";

const basePath = window.XBOTGO_BASE_PATH || "/";
const body = document.body;
const params = new URLSearchParams(window.location.search);
const fallback = MATCHES.edb8da05;

let match = null;
let linkUnavailable = false;
let currentStage = "checkin";
let toastTimer = null;

/* Route / view state. */
let view = "game";            // "game" | "team" | "player"
let routeKind = "home";       // home | game | team | player | unknown
let routeId = "";
let routeLegacy = false;
let isDemoChrome = true;      // stage switcher + phone chrome + intro (preview only)
let teamInfo = null;
let playerProfile = null;
let unavailableReason = null;

/* Personal (claim / trial / order) mock state, shared by every page in this browser. */
let personal = createEmptyPersonal();
let personalUI = { selectedEntryId: null, requestOpen: false, requestClaimId: null, browsing: false };
let accountOtp = null;
let checkinSheetOpen = false;
let sessionEpoch = 0;
let lastRenderedAccountId = null;
let sessionExpiryTimer = null;
let liveScoreboardTemplate = "";

/* Local, per-link mock state. Contacts live only in this browser's localStorage
   and are never put on roster objects or rendered in full. */
let storageKey = "";
let state = createEmptyState();
let formMode = "new"; // "new" (add details) | "player" (selected roster player) | "update" (change contact)
let formEntryId = null;
let formReceiptId = null;
let pendingOtp = null;
let otpSendLockUntil = 0;
let checkinLockUntil = 0;

function codeForTitle(title) {
  const normalized = (String(title).toLowerCase().match(/[\p{L}\p{N}]/gu) || []).join("");
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function decodeUniLinkData(raw) {
  if (!raw) return null;
  try {
    let base64 = raw.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const value = JSON.parse(new TextDecoder().decode(bytes));
    return value && typeof value === "object" ? value : null;
  } catch (error) {
    return null;
  }
}

function cleanConfigText(value, fallbackValue, maxLength) {
  const cleaned = String(value ?? "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  return (cleaned || fallbackValue).slice(0, maxLength);
}

function replaceTeamStrings(value, home, away) {
  if (typeof value === "string") {
    return value.replace(/Falcons|Lions/g, (team) => team === "Falcons" ? home : away);
  }
  if (Array.isArray(value)) return value.map((item) => replaceTeamStrings(item, home, away));
  if (value && typeof value === "object") {
    const next = {};
    Object.keys(value).forEach((key) => { next[key] = replaceTeamStrings(value[key], home, away); });
    return next;
  }
  return value;
}

function buildCustomMatch(raw, template, code) {
  const source = template || MATCHES.edb8da05;
  const titleText = cleanConfigText(raw.title, "", 52);
  const parsedTitle = titleText.match(/^(.+?)\s+vs\.?\s+(.+)$/i);
  const titleHome = parsedTitle ? parsedTitle[1].trim() : (titleText || undefined);
  const titleAway = parsedTitle ? parsedTitle[2].trim() : (titleText ? "Opponent" : undefined);
  const home = cleanConfigText(raw.home ?? titleHome, source.home, 18);
  const away = cleanConfigText(raw.away ?? titleAway, source.away, 18);
  const result = replaceTeamStrings(JSON.parse(JSON.stringify(source)), home, away);
  result.code = code;
  result.home = home;
  result.away = away;
  result.title = titleText || `${home} vs ${away}`;
  result.dateShort = cleanConfigText(raw.date, source.dateShort, 28);
  result.venue = cleanConfigText(raw.venue, source.venue, 34);
  result.format = cleanConfigText(raw.format, source.format, 24);
  result.mode = cleanConfigText(raw.mode, source.mode, 14);
  result.sport = cleanConfigText(raw.sport, "Soccer", 24);
  // A custom link without a roster must not inherit the sample roster from the
  // template; it shows the empty-roster state instead.
  result.roster = [];
  if (Array.isArray(raw.roster)) {
    result.roster = raw.roster.slice(0, 40).map((entry, index) => {
      let name = "";
      let number = "";
      let position = "";
      let checkedIn = false;
      if (Array.isArray(entry)) {
        [name, number, position, checkedIn] = entry;
      } else if (entry && typeof entry === "object") {
        name = entry.name; number = entry.number; position = entry.position; checkedIn = entry.checkedIn;
      }
      return {
        name: cleanConfigText(name, `Player ${index + 1}`, 24),
        number: cleanConfigText(number, "", 3),
        position: cleanConfigText(position, "", 10),
        checkedIn: Boolean(checkedIn),
        accent: ACCENTS[index % ACCENTS.length]
      };
    });
  }
  /* A custom preview supplies match details only. Template scores, events,
     stats and clips belong to the sample match, so clear them (M10 / M13). */
  result.state = "scheduled";
  result.stream = "off";
  result.media = { state: "none", percent: 0 };
  /* A custom preview has no access policy, so it is not public or signed-in
     visible. ?d= can only supply display details — never a grant. */
  result.recapAccess = "restricted";
  result.liveAccess = "restricted";
  result.downloadAllowed = false;
  result.analysis = false;
  result.cloudShared = false;
  result.teamIds = [];
  result.homeTeamId = null;
  result.awayTeamId = null;
  result.events = [];
  result.liveStats = [];
  result.insights = [];
  result.stats = [];
  result.clips = [];
  result.homeScore = "";
  result.awayScore = "";
  result.liveMinute = "";
  result.viewers = "";
  result.dateLabel = result.dateShort;
  result.sortTime = "";
  result.rescheduled = null;
  result.sides = [
    { sideId: `${code}-home`, side: "home", teamId: null, name: home, color: "#b8f44c", league: null },
    { sideId: `${code}-away`, side: "away", teamId: null, name: away, color: "#65aaff", league: null }
  ];
  result.checkinPolicy = {
    open: false,
    purpose: "Match check-in and match-day updates for this game only.",
    guardianContactOnly: true,
    allowNewPlayer: false,
    sources: []
  };
  return result;
}

/* ── Link resolution ─────────────────────────────────────── */

function safeDecode(value) {
  try { return decodeURIComponent(value); } catch (error) { return value; }
}

function parseRoutePath() {
  let relative = window.location.pathname;
  if (basePath !== "/" && relative.indexOf(basePath) === 0) relative = relative.slice(basePath.length);
  relative = relative.replace(/^\/+/, "").replace(/index\.html$/i, "").replace(/\/+$/, "");
  if (!relative) return { kind: "home", id: null, legacy: false };
  const parts = relative.split("/").map(safeDecode);
  if (parts[0] === "u" && parts.length === 2) {
    return { kind: "game", id: parts[1].toLowerCase(), legacy: true };
  }
  if ((parts[0] === "game" || parts[0] === "team" || parts[0] === "player") && parts.length === 2) {
    return { kind: parts[0], id: parts[0] === "game" ? parts[1].toLowerCase() : parts[1], legacy: false };
  }
  return { kind: "unknown", id: null, legacy: false };
}

function defaultStageFor(game) {
  if (!game) return "checkin";
  if (game.state === "live") return "live";
  if (game.state === "final") return "postgame";
  return "checkin";
}

/* Fill in the optional fields of a seed so older links and custom ?d= data
   still behave predictably. No example events are invented for a match that
   did not supply them. */
function normalizeMatch() {
  if (!Array.isArray(match.roster)) match.roster = [];
  if (!Array.isArray(match.events)) match.events = [];
  if (!Array.isArray(match.liveStats)) match.liveStats = [];
  if (!Array.isArray(match.insights)) match.insights = [];
  if (!Array.isArray(match.stats)) match.stats = [];
  if (!Array.isArray(match.clips)) match.clips = [];
  if (!match.state) match.state = "final";
  if (!match.sport) match.sport = "Soccer";
  if (!match.media) match.media = { state: match.state === "final" ? "ready" : "none", percent: 100 };
  if (!match.media.state) match.media.state = "ready";
  if (!match.stream) match.stream = match.state === "live" ? "live" : "off";
  if (!Array.isArray(match.teamIds)) match.teamIds = [match.homeTeamId, match.awayTeamId].filter(Boolean);
  /* Missing policy is a deny, never "public" or "anyone". Known fixtures carry
     an explicit policy; signed-in means a verified free-replay sample. */
  if (typeof match.recapAccess !== "string") match.recapAccess = "restricted";
  if (typeof match.liveAccess !== "string") match.liveAccess = "restricted";
  if (typeof match.downloadAllowed !== "boolean") match.downloadAllowed = false;
  if (typeof match.cloudShared !== "boolean") match.cloudShared = match.state === "final";
  if (typeof match.analysis !== "boolean") match.analysis = match.media.state === "ready" && match.clips.length > 0;
  if (!isRecord(match.checkinPolicy)) {
    match.checkinPolicy = {
      open: false,
      purpose: "Match check-in and match-day updates for this game only.",
      guardianContactOnly: true,
      allowNewPlayer: false,
      sources: []
    };
  }
  if (!Array.isArray(match.sides)) {
    match.sides = [match.homeTeamId, match.awayTeamId].map((teamId, index) => {
      const side = index === 0 ? "home" : "away";
      const team = teamId ? TEAMS[teamId] : null;
      return {
        sideId: `${match.code}-${side}`,
        side,
        teamId: teamId || null,
        name: side === "home" ? match.home : match.away,
        color: (team && team.accent) || (index === 0 ? "#b8f44c" : "#65aaff"),
        league: (team && team.league) || null
      };
    });
  }
  match.clips.forEach((clip, index) => { if (!clip.id) clip.id = `${match.code}-clip-${index + 1}`; });
}

function prepareMatch() {
  const parsed = parseRoutePath();
  routeKind = parsed.kind;
  routeId = parsed.id || "";
  routeLegacy = Boolean(parsed.legacy);

  const stageParam = STAGE_ALIASES[(params.get("stage") || "").toLowerCase()] || null;
  const decoded = decodeUniLinkData(params.get("d"));
  const hasCustom = Boolean(decoded) && Boolean(
    cleanConfigText(decoded.title, "", 1) ||
    cleanConfigText(decoded.home, "", 1) ||
    cleanConfigText(decoded.away, "", 1)
  );
  const custom = hasCustom ? decoded : null;

  /* The old framed demo (intro column, phone shell, stage switcher) stays on
     the root, /u/ legacy links and ?d= previews. Real /game/, /team/ and
     /player/ links get the recipient page without those controls. */
  isDemoChrome = parsed.kind === "home" || parsed.legacy || Boolean(params.get("d")) || params.get("demo") === "1";

  if (parsed.kind === "team") {
    view = "team";
    // Keep the first U14 links working without resolving teams by display name.
    if (routeId === "team-falcons-u14") routeId = "team-falcons-7360";
    teamInfo = Object.hasOwn(TEAMS, routeId) ? TEAMS[routeId] : null;
    if (!teamInfo) { linkUnavailable = true; unavailableReason = "unknown"; }
    return;
  }

  if (parsed.kind === "player") {
    view = "player";
    playerProfile = PLAYERS[parsed.id] || null;
    if (!playerProfile) { linkUnavailable = true; unavailableReason = "unknown"; }
    return;
  }

  if (parsed.kind === "unknown") {
    linkUnavailable = true;
    unavailableReason = "unknown";
    return;
  }

  view = "game";
  let id = parsed.id;

  if (parsed.kind === "game" || parsed.legacy) {
    const known = MATCHES[id] || null;
    if (known && (known.state === "expired" || known.state === "revoked" || known.state === "timeout")) {
      match = known;
      linkUnavailable = true;
      unavailableReason = known.state;
      return;
    }
    if (custom) {
      match = buildCustomMatch(custom, known || fallback, id);
    } else if (known) {
      match = JSON.parse(JSON.stringify(known));
      match.code = id;
    } else {
      linkUnavailable = true;
      unavailableReason = "unknown";
      return;
    }
  } else if (custom) {
    const customCode = codeForTitle(
      `${cleanConfigText(custom.home, fallback.home, 18)} vs ${cleanConfigText(custom.away, fallback.away, 18)}`
    );
    match = buildCustomMatch(custom, fallback, customCode);
  } else {
    match = JSON.parse(JSON.stringify(fallback));
  }

  normalizeMatch();

  /* ?stage= is a preview control (never a permission). Without it the stage
     follows the match state; on the bare root demo we keep Check-in first. */
  if (stageParam) currentStage = stageParam;
  else if (isDemoChrome && parsed.kind === "home") currentStage = "checkin";
  else currentStage = defaultStageFor(match);

  prepareRosterIds(match.roster);
}

/* ── Shared rendering helpers ─────────────────────────────── */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function hexToRgba(hex, alpha) {
  const n = parseInt(String(hex).replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

function bindMatchText() {
  const values = {
    code: match.code,
    title: match.title,
    home: match.home,
    away: match.away,
    homeScore: String(match.homeScore),
    awayScore: String(match.awayScore),
    dateShort: match.dateShort,
    venue: match.venue,
    format: match.format,
    mode: match.mode,
    liveMinute: String(match.liveMinute),
    viewers: String(match.viewers)
  };
  $$("[data-bind]").forEach((node) => {
    const key = node.dataset.bind;
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      node.textContent = values[key];
    }
  });
  /* Side snapshots carry their own stable Team reference (nullable for a
     temporary opponent). Never infer a side from teamIds by array index. */
  ["home", "away"].forEach((key) => {
    const side = sideForMatch(match, key);
    const teamId = side && side.teamId;
    if (!teamId || !TEAMS[teamId]) return;
    $$(`[data-bind="${key}"]`).forEach((node) => {
      node.innerHTML = `<a class="team-link" href="team/${encodeURIComponent(teamId)}/">${escapeHTML(values[key])}</a>`;
    });
  });
  document.title = `${match.title} · XbotGo UniLink`;
}

function sideForMatch(game, sideName) {
  if (!game || !Array.isArray(game.sides)) return null;
  return game.sides.find((side) => side.side === sideName) || null;
}

/* ── Local mock state ─────────────────────────────────────── */

function createEmptyState() {
  return { version: 2, addedPlayers: [], checkedIn: {}, receipts: {}, lastReceiptId: null };
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function slug(value) {
  return String(value ?? "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
}

function normNumber(value) {
  return String(value ?? "").trim().replace(/^0+(?=\d)/, "");
}

function sameIdentity(a, b) {
  return Boolean(a && b) && slug(a.name) === slug(b.name) && normNumber(a.number) === normNumber(b.number);
}

function validAccent(value) {
  return /^#[0-9a-fA-F]{6}$/.test(String(value || "")) ? value : ACCENTS[0];
}

function prepareRosterIds(roster) {
  const used = new Set();
  roster.forEach((player, index) => {
    if (!player.entryId) player.entryId = `${match.code}-e${index + 1}`;
    const base = `p:${slug(player.name) || "player"}:${slug(player.number) || "0"}`;
    let id = base;
    if (player.playerId && !used.has(player.playerId)) id = player.playerId;
    let suffix = 2;
    while (used.has(id)) { id = `${base}:${suffix}`; suffix += 1; }
    used.add(id);
    player.id = id;
    if (!player.accent) player.accent = ACCENTS[index % ACCENTS.length];
    player.accent = validAccent(player.accent);
  });
}

function loadState() {
  storageKey = `${STORAGE_PREFIX}${match.code || "demo"}`;
  state = createEmptyState();
  let raw = null;
  try {
    raw = JSON.parse(window.localStorage.getItem(storageKey) || "null");
  } catch (error) {
    raw = null;
  }
  if (!isRecord(raw) || raw.version !== 2) return;

  if (Array.isArray(raw.addedPlayers)) {
    state.addedPlayers = raw.addedPlayers
      .filter(isRecord)
      .map((entry) => ({
        id: typeof entry.id === "string" ? entry.id : "",
        entryId: typeof entry.entryId === "string" ? entry.entryId : "",
        name: typeof entry.name === "string" ? entry.name.slice(0, 24) : "",
        number: typeof entry.number === "string" ? entry.number.slice(0, 3) : "",
        position: typeof entry.position === "string" ? entry.position.slice(0, 10) : "",
        accent: validAccent(entry.accent)
      }))
      .filter((entry) => entry.entryId && entry.name);
  }

  if (isRecord(raw.checkedIn)) {
    Object.keys(raw.checkedIn).forEach((entryId) => {
      if (raw.checkedIn[entryId]) state.checkedIn[entryId] = true;
    });
  }

  /* Receipts are keyed by their own ID and keep the registering account ID
     (or an anonymous contact key). One entry may have many receipts. */
  if (isRecord(raw.receipts)) {
    Object.keys(raw.receipts).forEach((id) => {
      const receipt = raw.receipts[id];
      if (!isRecord(receipt) || typeof receipt.entryId !== "string" || typeof receipt.masked !== "string" || !receipt.masked) return;
      state.receipts[id] = {
        id,
        entryId: receipt.entryId,
        accountId: typeof receipt.accountId === "string" ? receipt.accountId : null,
        registrantKey: receipt.accountId ? `acct:${receipt.accountId}` : `contact:${receipt.contact || ""}`,
        name: typeof receipt.name === "string" ? receipt.name : "",
        number: typeof receipt.number === "string" ? receipt.number : "",
        position: typeof receipt.position === "string" ? receipt.position : "",
        channel: receipt.channel === "phone" ? "phone" : "email",
        contact: typeof receipt.contact === "string" ? receipt.contact : "",
        masked: receipt.masked,
        createdAt: typeof receipt.createdAt === "string" ? receipt.createdAt : "",
        updatedAt: typeof receipt.updatedAt === "string" ? receipt.updatedAt : null
      };
    });
  }

  if (typeof raw.lastReceiptId === "string" && state.receipts[raw.lastReceiptId]) {
    /* Only an account-scoped receipt pointer is restored. An anonymous
       receipt is a one-page-view capability; a reload or a new person on a
       shared device does not get it back by clicking the roster row. */
    const account = currentAccount();
    const receipt = state.receipts[raw.lastReceiptId];
    if (account && receipt.accountId === account.accountId) state.lastReceiptId = raw.lastReceiptId;
  }
}

function saveState() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ version: 2, ...state }));
  } catch (error) {
    /* localStorage can be unavailable (private mode / file://); keep working in memory. */
  }
}


/* ── Personal mock state: Account ID, claims, entitlements, team settings ──
   Stored once in this browser (shared by /game/, /team/ and /player/).
   It plays the part of the "shared service" for the mock: the same account
   opening the same game on another page sees the same claim and order. */

function createEmptyPersonal() {
  return { version: PERSONAL_VERSION, session: null, claims: [], entitlements: {}, orders: {}, teamSettings: {} };
}

function loadPersonal() {
  personal = createEmptyPersonal();
  let raw = null;
  try {
    raw = JSON.parse(window.localStorage.getItem(PERSONAL_KEY) || "null");
  } catch (error) {
    raw = null;
  }
  if (isRecord(raw) && raw.version === PERSONAL_VERSION) {
    if (isRecord(raw.session) && typeof raw.session.contact === "string" && raw.session.contact) {
      personal.session = {
        contact: raw.session.contact,
        accountId: typeof raw.session.accountId === "string" ? raw.session.accountId : null,
        channel: raw.session.channel === "phone" ? "phone" : "email",
        masked: typeof raw.session.masked === "string" ? raw.session.masked : maskContact(raw.session.contact, raw.session.channel),
        verifiedAt: typeof raw.session.verifiedAt === "string" ? raw.session.verifiedAt : "",
        expiresAt: typeof raw.session.expiresAt === "number" ? raw.session.expiresAt : 0
      };
    }
    if (Array.isArray(raw.claims)) {
      personal.claims = raw.claims.filter(isRecord).map(normalizeClaim).filter(Boolean);
    }
    if (isRecord(raw.entitlements)) {
      Object.keys(raw.entitlements).forEach((key) => {
        if (isRecord(raw.entitlements[key])) personal.entitlements[key] = raw.entitlements[key];
      });
    }
    if (isRecord(raw.orders)) personal.orders = raw.orders;
    if (isRecord(raw.teamSettings)) {
      Object.keys(raw.teamSettings).forEach((key) => {
        const value = raw.teamSettings[key];
        const parts = key.split("|");
        if (parts.length !== 2 || !isRecord(value)) return;
        personal.teamSettings[key] = {
          autoShare: Boolean(value.autoShare),
          hidden: Array.isArray(value.hidden) ? value.hidden.filter((id) => typeof id === "string") : []
        };
      });
    }
  }
  applySeedClaims();
}

function applySeedClaims() {
  SEED_CLAIMS.forEach((seed) => {
    if (personal.claims.some((claim) => claim.id === seed.id)) return;
    const claim = normalizeClaim({ ...seed });
    if (claim) personal.claims.push(claim);
  });
}

function savePersonal() {
  personal.version = PERSONAL_VERSION;
  try {
    window.localStorage.setItem(PERSONAL_KEY, JSON.stringify(personal));
  } catch (error) {
    /* Keep working in memory if localStorage is unavailable. */
  }
}

const CLAIM_STATUSES = ["pending", "needs_info", "disputed", "approved", "rejected", "withdrawn", "revoked", "expired"];
const CLAIM_STATUS_ALIASES = { declined: "rejected", released: "revoked" };

function normalizeClaim(claim) {
  if (!isRecord(claim) || typeof claim.gameId !== "string") return null;
  const accountId = typeof claim.accountId === "string"
    ? claim.accountId
    : (typeof claim.account === "string" ? resolveAccountIdentity(claim.account).accountId : null);
  if (!accountId) return null;
  const game = MATCHES[claim.gameId];
  let entryId = typeof claim.entryId === "string" ? claim.entryId : null;
  if (!entryId && typeof claim.playerId === "string" && game) {
    const inferred = (game.roster || []).find((entry) => entry.playerId === claim.playerId);
    if (inferred) entryId = inferred.entryId;
  }
  const entry = entryId && game ? (game.roster || []).find((item) => item.entryId === entryId) : null;
  const rawnStatus = typeof claim.status === "string" ? claim.status : "pending";
  const status = CLAIM_STATUSES.includes(rawnStatus)
    ? rawnStatus
    : (CLAIM_STATUS_ALIASES[rawnStatus] || "pending");
  return {
    id: typeof claim.id === "string" ? claim.id : `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    accountId,
    gameId: claim.gameId,
    entryId: entryId || null,
    playerId: typeof claim.playerId === "string" ? claim.playerId : (entry && entry.playerId) || null,
    name: typeof claim.name === "string" && claim.name ? claim.name : ((entry && entry.name) || ""),
    number: typeof claim.number === "string" && claim.number ? claim.number : ((entry && entry.number) || ""),
    relation: claim.relation === "self" ? "self" : "parent",
    status,
    source: typeof claim.source === "string" ? claim.source : "request",
    grantId: typeof claim.grantId === "string" ? claim.grantId : null,
    version: Number.isFinite(claim.version) ? claim.version : 1,
    createdAt: typeof claim.createdAt === "string" ? claim.createdAt : "",
    updatedAt: typeof claim.updatedAt === "string" ? claim.updatedAt : "",
    expiresAt: typeof claim.expiresAt === "string" ? claim.expiresAt : null,
    reason: typeof claim.reason === "string" ? claim.reason : null,
    missing: typeof claim.missing === "string" ? claim.missing : null
  };
}

function effectiveClaimStatus(claim) {
  if (claim && claim.status === "approved" && claim.expiresAt && Date.parse(claim.expiresAt) <= Date.now()) return "expired";
  return claim ? claim.status : "pending";
}

function normalizeContactValue(contact) {
  return String(contact || "").trim().toLowerCase();
}

function accountFixtureForContact(contact) {
  const wanted = normalizeContactValue(contact);
  return ACCOUNTS.find((account) => (account.contacts || []).some((item) => normalizeContactValue(item) === wanted)) || null;
}

function accountById(accountId) {
  return ACCOUNTS.find((account) => account.accountId === accountId) || null;
}

function resolveAccountIdentity(contact) {
  const normalized = normalizeContactValue(contact);
  const fixture = accountFixtureForContact(normalized);
  if (fixture) return { accountId: fixture.accountId, contact: normalized, fixture: true };
  return { accountId: `acct-local-${codeForTitle(normalized)}`, contact: normalized, fixture: false };
}

function currentAccount() {
  const session = personal.session;
  if (!session || !session.contact) return null;
  if (session.expiresAt && Date.now() > session.expiresAt) return null;
  const identity = resolveAccountIdentity(session.contact);
  return { ...session, accountId: session.accountId || identity.accountId, masked: session.masked || maskContact(session.contact, session.channel) };
}

function isSignedIn() {
  return Boolean(currentAccount());
}

/* Direct content authorization: account + game + purpose. It is never derived
   from a roster player's relationships, another game's claim or a check-in contact. */
function activeContentGrant(gameId, purpose, account = currentAccount()) {
  if (!account) return null;
  return CONTENT_GRANTS.find((grant) => grant.accountId === account.accountId
    && grant.gameId === gameId
    && Array.isArray(grant.purposes) && grant.purposes.includes(purpose)
    && grant.status === "active"
    && (!grant.expiresAt || Date.parse(grant.expiresAt) > Date.now())) || null;
}

/* Account verification and content authorization are two separate checks. The
   signed-in sample means any verified mock account may open this free replay;
   it never means anonymous/public access. */
function hasRecapAccess(game, account = currentAccount()) {
  if (!game || !account) return false;
  if (game.recapAccess === "signed-in") return true;
  if (game.recapAccess === "members" || game.recapAccess === "restricted") {
    return Boolean(activeContentGrant(game.code, "recap", account));
  }
  return false;
}

function approvedClaimsForEntry(accountId, gameId, entryId) {
  return personal.claims.filter((claim) => claim.accountId === accountId
    && claim.gameId === gameId
    && claim.entryId === entryId
    && effectiveClaimStatus(claim) === "approved");
}

function hasApprovedEntryClaim(account, gameId, entryId) {
  if (!account) return false;
  return approvedClaimsForEntry(account.accountId, gameId, entryId).length > 0;
}

function entitlementKey(accountId, gameId, entryId) {
  return `acct:${accountId}|game:${gameId}|entry:${entryId}|product:${PRODUCT_SCOPE}`;
}

function entitlementFor(gameId, entryId) {
  const account = currentAccount();
  if (!account) return null;
  return personal.entitlements[entitlementKey(account.accountId, gameId, entryId)] || null;
}

function ensureEntitlement(gameId, entryId) {
  const account = currentAccount();
  if (!account || !hasApprovedEntryClaim(account, gameId, entryId)) return null;
  const key = entitlementKey(account.accountId, gameId, entryId);
  if (!personal.entitlements[key]) {
    personal.entitlements[key] = {
      trialSeen: false,
      confirmed: false,
      reported: false,
      createdAt: new Date().toISOString()
    };
  }
  return personal.entitlements[key];
}

function findEntry(entryId) {
  if (!match || !Array.isArray(match.roster)) return null;
  return match.roster.find((entry) => entry.entryId === entryId) || null;
}

function findPlayerById(playerId) {
  if (!match || !Array.isArray(match.roster)) return null;
  return match.roster.find((player) => player.id === playerId) || null;
}

function applyStoredState() {
  state.addedPlayers.forEach((entry) => {
    if (match.roster.some((player) => player.entryId === entry.entryId)) return;
    if (match.roster.some((player) => sameIdentity(player, entry))) return;
    match.roster.push({
      id: entry.id || entry.entryId,
      entryId: entry.entryId,
      playerId: null,
      name: entry.name,
      number: entry.number,
      position: entry.position,
      checkedIn: false,
      accent: entry.accent
    });
  });

  Object.keys(state.checkedIn).forEach((entryId) => {
    const entry = findEntry(entryId);
    if (entry) entry.checkedIn = true;
  });

  Object.values(state.receipts).forEach((receipt) => {
    const entry = findEntry(receipt.entryId);
    if (!entry) return;
    entry.checkedIn = true;
    state.checkedIn[entry.entryId] = true;
  });

  if (state.lastReceiptId && !state.receipts[state.lastReceiptId]) state.lastReceiptId = null;
}

/* ── Contact helpers ──────────────────────────────────────── */

function maskContact(contact, channel) {
  const value = String(contact || "");
  if (channel === "email") {
    const at = value.lastIndexOf("@");
    if (at < 0) return "•••";
    const local = value.slice(0, at);
    const domain = value.slice(at + 1);
    const keep = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
    return `${keep}***@${domain}`;
  }
  const digits = value.replace(/\D/g, "");
  return `••• ••• ${digits.slice(-4) || "••••"}`;
}

function parseContact(raw, options = {}) {
  const value = String(raw ?? "").trim();
  if (!value) {
    return { ok: false, error: options.empty || "Add your email or phone to check in." };
  }
  if (value.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return { ok: false, channel: "email", error: "Enter a valid email address, e.g. name@email.com." };
    }
    const normalized = value.toLowerCase();
    return { ok: true, channel: "email", value: normalized, masked: maskContact(normalized, "email") };
  }
  if (/^[+\d][\d\s().-]*$/.test(value)) {
    if (!value.startsWith("+")) {
      return { ok: false, channel: "phone", error: "Include your country code, e.g. +1 415 555 0192." };
    }
    const digits = value.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      return { ok: false, channel: "phone", error: "Enter a valid phone number with country code." };
    }
    const normalized = `+${digits}`;
    return { ok: true, channel: "phone", value: normalized, masked: maskContact(normalized, "phone") };
  }
  return { ok: false, error: "Enter a valid email or a phone number with country code." };
}

function setFieldError(input, errorNode, message) {
  if (errorNode) {
    errorNode.textContent = message || "";
    errorNode.hidden = !message;
  }
  if (input) {
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    const field = input.closest(".field, .consent-row");
    if (field) field.classList.toggle("has-error", Boolean(message));
  }
}

function clearContactError() {
  setFieldError($("#contactInput"), $("#contactError"), "");
}

function clearCheckinErrors() {
  setFieldError($("#newPlayerName"), $("#nameError"), "");
  setFieldError($("#newPlayerNumber"), $("#numberError"), "");
  setFieldError($("#contactInput"), $("#contactError"), "");
  setFieldError($("#consentCheck"), $("#consentError"), "");
}

function clearOtpContactError() {
  setFieldError($("#otpContact"), $("#otpContactError"), "");
}

function clearOtpCodeError() {
  setFieldError($("#otpCode"), $("#otpCodeError"), "");
}

function clearOtpErrors() {
  clearOtpContactError();
  clearOtpCodeError();
}

/* ── Check-in ─────────────────────────────────────────────── */

function checkinPolicyFor(game) {
  const policy = game && game.checkinPolicy;
  return {
    open: Boolean(policy && policy.open),
    purpose: (policy && policy.purpose) || "Match check-in and match-day updates for this game only.",
    guardianContactOnly: !policy || policy.guardianContactOnly !== false,
    allowNewPlayer: Boolean(policy && policy.allowNewPlayer),
    sources: policy && Array.isArray(policy.sources) ? policy.sources : []
  };
}

function updateCheckinSummary() {
  const total = match.roster.length;
  const checked = new Set(match.roster.filter((player) => player.checkedIn).map((player) => player.entryId)).size;
  $("#checkedCount")?.replaceChildren(document.createTextNode(String(checked)));
  const countPill = $("#countPill");
  if (countPill) countPill.textContent = `${checked} / ${total}`;
  const head = $("#checkinHead");
  if (head) head.textContent = total === 0
    ? "No one checked in yet"
    : checked === total
      ? "Everyone's checked in"
      : `${checked} of ${total} checked in`;
  const progress = $("#progressFill");
  if (progress) progress.style.width = `${total ? (checked / total) * 100 : 0}%`;
}

function renderRoster() {
  const list = $("#rosterList");
  if (!list) return;
  const policy = checkinPolicyFor(match);
  /* Check-in is closed for this match: do not build the roster DOM. */
  if (!policy.open) { list.innerHTML = ""; return; }
  if (!match.roster.length) {
    list.innerHTML = `
      <div class="roster-empty">
        <strong>No players yet</strong>
        <span>${policy.allowNewPlayer ? "Add your details below to be the first to check in." : "New player registration isn’t open for this match."}</span>
      </div>`;
    updateCheckinSummary();
    return;
  }
  list.innerHTML = match.roster.map((player) => {
    const accent = validAccent(player.accent);
    const initials = player.name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
    const sub = [player.number ? `#${player.number}` : "", player.position].filter(Boolean).join(" · ");
    const isSelected = formMode === "player" && formEntryId === player.entryId;
    const status = player.checkedIn
      ? `<span class="status"><svg class="ico"><use href="#i-check"></use></svg> Checked in</span>`
      : isSelected
        ? `<span class="status"><svg class="ico"><use href="#i-arrow"></use></svg> Selected</span>`
        : `<span class="status"><svg class="ico"><use href="#i-plus"></use></svg> Check in</span>`;
    const aria = player.checkedIn
      ? `${player.name}, ${sub} — checked in. Tap to add or view your own contact.`
      : isSelected
        ? `${player.name}, ${sub} — selected. Add your contact below.`
        : `${player.name}, ${sub} — not checked in. Tap to check in.`;
    return `
      <button class="player-row ${player.checkedIn ? "is-in" : "is-out"}${isSelected ? " is-selected" : ""}" type="button" data-entry-id="${escapeHTML(player.entryId)}"
              aria-label="${escapeHTML(aria)}">
        <span class="avatar" style="background:${hexToRgba(accent, 0.17)};border:1px solid ${hexToRgba(accent, 0.32)};color:${accent}">${escapeHTML(initials)}</span>
        <span class="player-info">
          <span class="player-name">${escapeHTML(player.name)}</span>
          <span class="player-sub">${escapeHTML(sub)}</span>
        </span>
        ${status}
      </button>`;
  }).join("");
  updateCheckinSummary();
}

function currentFormEntry() {
  return formEntryId ? findEntry(formEntryId) : null;
}

function syncAddPlayerControls() {
  const policy = checkinPolicyFor(match);
  const addButton = $("#addPlayerBtn");
  const note = $("#checkinAddNote");
  const form = $("#newPlayerForm");
  const formOpen = Boolean(form && !form.hidden);
  if (addButton) addButton.hidden = !(policy.open && policy.allowNewPlayer) || formOpen;
  if (note) {
    note.hidden = !policy.open || policy.allowNewPlayer;
    note.textContent = policy.open ? "New player check-in isn’t open for this match. Choose a player from the roster." : "";
  }
}

function syncCheckinContactCopy() {
  const policy = checkinPolicyFor(match);
  const label = $("#contactFieldLabel");
  const hint = $("#contactHint");
  if (label) label.textContent = policy.guardianContactOnly ? "Parent / guardian email or phone" : "Email or phone";
  if (hint) {
    hint.textContent = policy.guardianContactOnly
      ? "Use one parent or guardian contact only: an email, or a phone number with country code."
      : "Use one contact only: an email, or a phone number with country code.";
  }
  const purpose = $("#checkinPurpose");
  if (purpose) purpose.textContent = policy.purpose;
}

function openCheckinForm() {
  const form = $("#newPlayerForm");
  if (!form) return;
  form.hidden = false;
  syncAddPlayerControls();
}

function syncCheckinForm() {
  const form = $("#newPlayerForm");
  if (!form) return;
  const policy = checkinPolicyFor(match);
  if (!policy.open) {
    form.hidden = true;
    syncAddPlayerControls();
    renderRoster();
    return;
  }
  if (formMode !== "new" && !currentFormEntry()) {
    formMode = "new";
    formEntryId = null;
    formReceiptId = null;
  }
  const player = currentFormEntry();
  const isNew = formMode === "new";
  form.dataset.formMode = formMode;

  $$("#identityGrid input, #newPlayerPosition").forEach((field) => { field.disabled = !isNew; });

  const cancelButton = $("#cancelAddBtn");
  const changeButton = $("#changePlayerBtn");
  if (cancelButton) cancelButton.hidden = !isNew;
  if (changeButton) {
    changeButton.hidden = isNew;
    changeButton.textContent = formMode === "update" ? "Cancel" : "Change player";
  }

  const overline = $("#formOverline");
  const title = $("#formTitle");
  const hint = $("#formModeHint");
  const submit = $("#checkinSubmit");
  const contactInput = $("#contactInput");
  syncCheckinContactCopy();
  const guardianWord = policy.guardianContactOnly ? "parent or guardian " : "";

  if (player && formMode === "player") {
    const label = `${player.name}${player.number ? ` #${player.number}` : ""}`;
    if (overline) overline.textContent = "Player check-in";
    if (title) title.textContent = `Checking in as ${label}`;
    if (hint) {
      hint.textContent = `We’ll use this player’s roster details. Add one ${guardianWord}contact and agree to check in for this game.`;
      hint.hidden = false;
    }
    if (submit) submit.textContent = "Agree and check in";
    if (contactInput) contactInput.placeholder = policy.guardianContactOnly ? "Guardian email or +1 555 0192" : "Email or +1 555 0192";
  } else if (player && formMode === "update") {
    const label = `${player.name}${player.number ? ` #${player.number}` : ""}`;
    if (overline) overline.textContent = "Contact update";
    if (title) title.textContent = `Change contact for ${label}`;
    if (hint) {
      hint.textContent = "Your check-in stays confirmed. Enter a new contact to replace the one on your receipt only.";
      hint.hidden = false;
    }
    if (submit) submit.textContent = "Save new contact";
    if (contactInput) contactInput.placeholder = policy.guardianContactOnly ? "New guardian email or +1 555 0192" : "New email or +1 555 0192";
  } else {
    if (overline) overline.textContent = "New player";
    if (title) title.textContent = "Add your details";
    if (hint) { hint.textContent = ""; hint.hidden = true; }
    if (submit) submit.textContent = "Agree and check in";
    if (contactInput) contactInput.placeholder = policy.guardianContactOnly ? "Guardian email or +1 555 0192" : "Email or +1 555 0192";
  }

  renderRoster();
  syncAddPlayerControls();
}

function canViewReceipt(receipt) {
  if (!receipt) return false;
  const account = currentAccount();
  if (account) return receipt.accountId === account.accountId;
  return !receipt.accountId && receipt.id === state.lastReceiptId;
}

function renderReceipt() {
  const card = $("#checkinReceipt");
  if (!card) return;
  const receipt = state.lastReceiptId ? state.receipts[state.lastReceiptId] : null;
  if (!receipt || !canViewReceipt(receipt)) {
    card.hidden = true;
    delete card.dataset.receiptId;
    const emptyPlayer = $("#receiptPlayer");
    const emptyContact = $("#receiptContact");
    if (emptyPlayer) emptyPlayer.textContent = "";
    if (emptyContact) emptyContact.textContent = "";
    return;
  }
  const player = findEntry(receipt.entryId);
  if (!player) {
    card.hidden = true;
    delete card.dataset.receiptId;
    const emptyPlayer = $("#receiptPlayer");
    const emptyContact = $("#receiptContact");
    if (emptyPlayer) emptyPlayer.textContent = "";
    if (emptyContact) emptyContact.textContent = "";
    return;
  }
  const label = [`${player.name}${player.number ? ` #${player.number}` : ""}`, player.position].filter(Boolean).join(" · ");
  const playerNode = $("#receiptPlayer");
  const contactNode = $("#receiptContact");
  if (playerNode) playerNode.textContent = label;
  if (contactNode) contactNode.textContent = receipt.masked;
  card.dataset.receiptId = receipt.id;
  card.hidden = false;
}

function findOwnReceiptForEntry(entryId) {
  const account = currentAccount();
  /* An anonymous visitor can't recover anyone's contact by tapping a roster
     row. They can still submit their own contact (the same contact reuses
     their receipt on submission). */
  if (!account) return null;
  return Object.values(state.receipts).find((receipt) => receipt.entryId === entryId
    && receipt.accountId === account.accountId) || null;
}

function clearReceiptView() {
  if (!state.lastReceiptId) return;
  state.lastReceiptId = null;
  saveState();
  renderReceipt();
}

function selectRosterPlayer(entryId) {
  const player = findEntry(entryId);
  if (!player) return;
  const ownReceipt = findOwnReceiptForEntry(player.entryId);
  if (ownReceipt) {
    /* Clicking a row only reveals a receipt that belongs to this view. Never
       fetch the previous parent's contact just because the entry is the same. */
    state.lastReceiptId = ownReceipt.id;
    formMode = "new";
    formEntryId = null;
    formReceiptId = null;
    clearCheckinErrors();
    syncCheckinForm();
    saveState();
    renderReceipt();
    showToast("Showing your check-in receipt");
    window.setTimeout(() => {
      $("#checkinReceipt")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
    return;
  }
  if (!checkinPolicyFor(match).open) {
    showToast("Check-in isn’t open for this match");
    return;
  }
  /* Starting another person's registration replaces the visible receipt with
     the new one. The earlier receipt stays stored but its contact is no longer
     on this anonymous view. */
  clearReceiptView();
  if (player.checkedIn) showToast(`${player.name} is checked in — add your contact for your own receipt`);
  formMode = "player";
  formEntryId = player.entryId;
  formReceiptId = null;
  clearCheckinErrors();
  openCheckinForm();
  syncCheckinForm();
  const form = $("#newPlayerForm");
  form?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#contactInput")?.focus({ preventScroll: true }), 240);
}

function openNewPlayerForm() {
  const form = $("#newPlayerForm");
  if (!form) return;
  if (!checkinPolicyFor(match).allowNewPlayer) {
    showToast("New player check-in isn’t open for this match");
    return;
  }
  formMode = "new";
  formEntryId = null;
  formReceiptId = null;
  clearReceiptView();
  clearCheckinErrors();
  form.hidden = false;
  syncCheckinForm();
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#newPlayerName")?.focus({ preventScroll: true }), 240);
}

function returnToNewPlayerMode() {
  formMode = "new";
  formEntryId = null;
  formReceiptId = null;
  clearReceiptView();
  clearCheckinErrors();
  syncCheckinForm();
  const form = $("#newPlayerForm");
  form?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#newPlayerName")?.focus({ preventScroll: true }), 240);
}

function closeNewPlayerForm() {
  const form = $("#newPlayerForm");
  if (!form) return;
  formMode = "new";
  formEntryId = null;
  formReceiptId = null;
  form.reset();
  clearCheckinErrors();
  form.hidden = true;
  syncCheckinForm();
}

function handleCancelAdd() {
  if (formMode === "new") closeNewPlayerForm();
  else returnToNewPlayerMode();
}

function finishCheckinForm() {
  checkinLockUntil = Date.now() + 400;
  formMode = "new";
  formEntryId = null;
  formReceiptId = null;
  const form = $("#newPlayerForm");
  if (form) form.reset();
  clearCheckinErrors();
  syncCheckinForm();
  renderReceipt();
  window.setTimeout(() => {
    $("#checkinReceipt")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 80);
}

function applyRegistration(entry, contact, updating, receiptId) {
  const account = currentAccount();
  const registrantKey = account ? `acct:${account.accountId}` : `contact:${contact.value}`;
  const now = new Date().toISOString();

  if (updating) {
    const receipt = receiptId ? state.receipts[receiptId] : null;
    if (!receipt || !canViewReceipt(receipt) || receipt.entryId !== entry.entryId) {
      showToast("We couldn't find that registration");
      return null;
    }
    /* Only this receipt changes. Other parents' receipts, the entry and the
       Player / Team records stay untouched. */
    if (Object.values(state.receipts).some((other) => other.id !== receipt.id
      && other.entryId === entry.entryId && other.registrantKey === registrantKey)) {
      showToast("That contact already has a check-in for this player");
      return null;
    }
    receipt.registrantKey = registrantKey;
    receipt.channel = contact.channel;
    receipt.contact = contact.value;
    receipt.masked = contact.masked;
    receipt.updatedAt = now;
    state.lastReceiptId = receipt.id;
    saveState();
    finishCheckinForm();
    return receipt;
  }

  const existing = Object.values(state.receipts).find((receipt) => receipt.entryId === entry.entryId
    && (account ? receipt.accountId === account.accountId : (!receipt.accountId && receipt.registrantKey === registrantKey)));
  if (existing) {
    state.lastReceiptId = existing.id;
    saveState();
    finishCheckinForm();
    return existing;
  }

  const id = `rcpt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const receipt = {
    id,
    entryId: entry.entryId,
    accountId: account ? account.accountId : null,
    registrantKey,
    name: entry.name,
    number: entry.number,
    position: entry.position,
    channel: contact.channel,
    contact: contact.value,
    masked: contact.masked,
    createdAt: now,
    updatedAt: null
  };
  state.receipts[id] = receipt;
  state.lastReceiptId = id;
  entry.checkedIn = true;
  state.checkedIn[entry.entryId] = true;
  saveState();
  finishCheckinForm();
  return receipt;
}

function handleCheckinSubmit(event) {
  event.preventDefault();
  if (Date.now() < checkinLockUntil) return;
  clearCheckinErrors();

  const policy = checkinPolicyFor(match);
  if (!policy.open) {
    showToast("Check-in isn’t open for this match");
    return;
  }
  const mode = formMode;
  if (mode === "new" && !policy.allowNewPlayer) {
    showToast("New player check-in isn’t open for this match");
    return;
  }
  const target = currentFormEntry();
  let firstInvalid = null;
  let hasError = false;

  let newName = "";
  let newNumber = "";
  let newPosition = "MID";

  if (mode === "new") {
    newName = String($("#newPlayerName")?.value || "").trim();
    newNumber = String($("#newPlayerNumber")?.value || "").trim();
    newPosition = String($("#newPlayerPosition")?.value || "");
    if (!newName) {
      setFieldError($("#newPlayerName"), $("#nameError"), "Enter your name.");
      hasError = true;
      firstInvalid = firstInvalid || $("#newPlayerName");
    }
  }

  const contactInput = $("#contactInput");
  const contact = parseContact(contactInput?.value || "");
  if (!contact.ok) {
    setFieldError(contactInput, $("#contactError"), contact.error);
    hasError = true;
    firstInvalid = firstInvalid || contactInput;
  }

  const consent = $("#consentCheck");
  if (!consent?.checked) {
    setFieldError(consent, $("#consentError"), "Please agree to the Privacy Policy and Terms to check in.");
    hasError = true;
    firstInvalid = firstInvalid || consent;
  }

  if (hasError) {
    firstInvalid?.focus();
    if (!contact.ok && contact.error) showToast(contact.error);
    else if (consent && !consent.checked) showToast("Agree to the terms to check in");
    return;
  }

  if (mode === "update") {
    if (!target || !formReceiptId) {
      showToast("We couldn't find that registration");
      return;
    }
    const updated = applyRegistration(target, contact, true, formReceiptId);
    if (updated) showToast(`Contact updated for ${target.name}`);
    return;
  }

  if (mode === "player") {
    if (!target) {
      showToast("That player is no longer on the list");
      return;
    }
    /* A second parent may register the same entry: one entry counts once, but
       their own contact gets its own receipt. */
    applyRegistration(target, contact, false);
    showToast(`${target.name} is checked in`);
    return;
  }

  const duplicate = match.roster.find((player) => sameIdentity(player, { name: newName, number: newNumber }));
  if (duplicate) {
    /* Same name + number is only a hint. Never merge or surface another
       guardian's existing receipt from here. */
    showToast(`There’s already a ${duplicate.name}${duplicate.number ? ` #${duplicate.number}` : ""} on this list — select them if it’s you.`);
    return;
  }

  const stamp = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const newPlayer = {
    id: `add-${stamp}`,
    entryId: `add-${stamp}`,
    playerId: null,
    name: newName,
    number: newNumber,
    position: newPosition,
    checkedIn: true,
    accent: ACCENTS[match.roster.length % ACCENTS.length]
  };
  match.roster.push(newPlayer);
  state.addedPlayers.push({
    id: newPlayer.id,
    entryId: newPlayer.entryId,
    name: newPlayer.name,
    number: newPlayer.number,
    position: newPlayer.position,
    accent: newPlayer.accent
  });
  applyRegistration(newPlayer, contact, false);
  showToast(`${newName} is checked in`);
}

function startContactUpdate(receiptId) {
  const receipt = state.receipts[receiptId];
  if (!receipt || !canViewReceipt(receipt)) {
    showToast("We couldn't find that registration");
    return;
  }
  const player = findEntry(receipt.entryId);
  if (!player) {
    showToast("We couldn't find that registration");
    return;
  }
  formMode = "update";
  formEntryId = player.entryId;
  formReceiptId = receipt.id;
  clearCheckinErrors();
  const consent = $("#consentCheck");
  if (consent) consent.checked = false;
  const contactInput = $("#contactInput");
  if (contactInput) contactInput.value = "";
  openCheckinForm();
  syncCheckinForm();
  $("#newPlayerForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#contactInput")?.focus({ preventScroll: true }), 240);
}


/* Positions follow the sport of this match (basketball never shows soccer roles). */
function applySportPositions() {
  const select = $("#newPlayerPosition");
  if (!select) return;
  const sport = String((match && match.sport) || "Soccer").toLowerCase();
  const isBasketball = sport.indexOf("basket") >= 0;
  const options = isBasketball
    ? [["G", "Guard"], ["F", "Forward"], ["C", "Center"]]
    : [["GK", "Goalkeeper"], ["DEF", "Defender"], ["MID", "Midfielder"], ["FWD", "Forward"]];
  const signature = options.map((item) => item[0]).join(",");
  if (select.dataset.sportSignature === signature) return;
  select.dataset.sportSignature = signature;
  select.innerHTML = options.map((item) => `<option value="${item[0]}">${item[1]}</option>`).join("");
  select.value = isBasketball ? "F" : "MID";
}

/* ── Live ────────────────────────────────────────────────── */

const eventIcon = (type) => type === "goal" ? "#i-ball" : "#i-spark";

function renderEvents() {
  const list = $("#eventList");
  if (!list) return;
  if (!match.events.length) {
    list.innerHTML = `<li class="event-empty">No match events have been reported yet.</li>`;
  } else {
    list.innerHTML = match.events.map((event) => `
    <li class="event-row is-${escapeHTML(event.type)}">
      <span class="event-time">${escapeHTML(event.minute)}</span>
      <span class="event-mark"><svg class="ico"><use href="${eventIcon(event.type)}"></use></svg></span>
      <div class="event-body">
        <div class="event-title">${escapeHTML(event.title)} <span class="mini-tag">${escapeHTML(event.tag)}</span></div>
        <p class="event-detail">${escapeHTML(event.detail)}</p>
      </div>
    </li>`).join("");
  }
  const details = $("#liveDetails");
  if (details) details.hidden = !match.events.length && !match.liveStats.length;
  const count = $("#liveDetailsCount");
  if (count) count.textContent = match.events.length ? `${match.events.length} events` : "";
}

function renderLiveStats() {
  const container = $("#liveStats");
  if (!container) return;
  container.innerHTML = match.liveStats.map((stat) => `
    <div class="live-stat">
      <span class="live-stat-label">${escapeHTML(stat.label)}</span>
      <span class="live-stat-value"><strong>${escapeHTML(stat.home)}</strong><em>:</em><strong>${escapeHTML(stat.away)}</strong></span>
    </div>`).join("");
}

/* ── Post-game content (rendered, but hidden while signed out) ── */

function renderClips() {
  const list = $("#clipList");
  if (!list) return;
  list.innerHTML = match.clips.map((clip) => `
    <button class="clip-row" type="button" data-clip-title="${escapeHTML(clip.title)}" data-clip-meta="${escapeHTML(match.title)}">
      <img src="${escapeHTML(clip.thumb)}" alt="">
      <span class="clip-copy">
        <strong>${escapeHTML(clip.title)}</strong>
        <span>${escapeHTML(clip.meta)}</span>
      </span>
      <span class="clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
    </button>`).join("");
  const count = $("#clipCount");
  if (count) count.textContent = `${match.clips.length} clips`;
}

function renderInsights() {
  const list = $("#insightList");
  if (!list) return;
  list.innerHTML = match.insights.map((insight) => `<li>${escapeHTML(insight)}</li>`).join("");
  const featureClip = $(".feature-video");
  if (featureClip) featureClip.dataset.clipMeta = `${match.title} · 1:30`;
}

function renderStats() {
  const list = $("#statList");
  if (!list) return;
  list.innerHTML = match.stats.map((stat) => `
    <div class="stat-row">
      <span class="stat-name">${escapeHTML(stat.label)}</span>
      <div class="stat-bar" aria-hidden="true">
        <span class="home" style="width:${stat.homePct}%"></span>
        <span class="away"></span>
      </div>
      <div class="stat-nums"><strong>${escapeHTML(stat.home)}</strong><span>${escapeHTML(stat.away)}</span></div>
    </div>`).join("");
}

/* ── Game detail: same content as the App match detail page ── */

const GD_FILTERS = [
  { id: "all", label: "All" },
  { id: "goals", label: "Goals" },
  { id: "attacks", label: "Attacks" },
  { id: "defense", label: "Defense" },
  { id: "penalties", label: "Penalties" }
];

let gdTab = null;
let gdPlayback = "intelligent";
let gdHighlightFilter = "all";
let gdMomentFilter = "all";

function gdCategoryForText(text) {
  const value = String(text || "").toLowerCase();
  if (/penalt/.test(value)) return "penalties";
  if (/goal/.test(value)) return "goals";
  if (/defen|save|block|final five|final ten/.test(value)) return "defense";
  if (/attack|chance|assist|best moment|build/.test(value)) return "attacks";
  return null;
}

function gdHighlights() {
  return (match.clips || []).map((clip, index) => ({
    ...clip,
    index,
    replayCategory: clip.replayCategory || gdCategoryForText(clip.title),
    duration: (String(clip.meta || "").match(/\d+:\d+/) || [""])[0]
  }));
}

function gdKeyMoments() {
  return (match.events || []).map((event, index) => {
    /* Use the match's own poster, never a privately claimed clip's poster. */
    const clips = match.clips || [];
    const fallback = clips.length ? clips[index % clips.length] : null;
    const rawType = String(event.type || "").toLowerCase();
    return {
      ...event,
      index,
      replayCategory: gdCategoryForText(`${event.title} ${event.detail || ""}`),
      thumb: (fallback && fallback.thumb) || "assets/live-cover.jpg",
      badge: rawType === "goal" ? "Goal" : (event.type ? event.type.charAt(0).toUpperCase() + event.type.slice(1) : "Moment")
    };
  });
}

function gdChipsHTML(attr, selected) {
  return GD_FILTERS.map((item) => `
    <button class="gd-chip${selected === item.id ? " is-active" : ""}" type="button" ${attr}="${item.id}" aria-pressed="${selected === item.id ? "true" : "false"}">${escapeHTML(item.label)}</button>`).join("");
}

function gdSetTab(tab) {
  if (!["mygame", "replay", "stats"].includes(tab)) tab = "replay";
  gdTab = tab;
  $$("[data-gd-tab]").forEach((button) => {
    const active = button.dataset.gdTab === tab;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", active ? "true" : "false");
  });
  $$("[data-gd-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.gdPanel !== tab;
  });
}

function gdSetPlayback(mode) {
  gdPlayback = mode === "full" ? "full" : "intelligent";
  $$("[data-replay-mode]").forEach((button) => {
    const active = button.dataset.replayMode === gdPlayback;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  const duration = gdPlayback === "full" ? "46:11" : "05:32";
  const durationNode = $("#gdReplayDuration");
  if (durationNode) durationNode.textContent = duration;
  const replay = $("#gdReplayVideo");
  if (replay) {
    replay.dataset.clipTitle = gdPlayback === "full" ? "Full playback" : "Intelligent Replay";
    replay.dataset.clipMeta = `${match.title} · ${duration}`;
  }
}

function gdRenderHighlights() {
  const chips = $("#gdHighlightChips");
  const rail = $("#gdHighlightRail");
  const count = $("#gdHighlightCount");
  if (!chips || !rail) return;

  chips.innerHTML = gdChipsHTML("data-gd-hl", gdHighlightFilter);
  const all = gdHighlights();
  const list = all.filter((clip) => gdHighlightFilter === "all" || clip.replayCategory === gdHighlightFilter);
  if (count) count.textContent = `${list.length} ${list.length === 1 ? "clip" : "clips"}`;

  if (!list.length) {
    rail.innerHTML = `<p class="gd-empty">Nothing in this lane yet — switch back to All.</p>`;
    return;
  }

  rail.innerHTML = list.map((clip) => `
    <button class="gd-hl-card" type="button" data-clip-title="${escapeHTML(clip.title)}" data-clip-meta="${escapeHTML(match.title)}${clip.duration ? ` · ${escapeHTML(clip.duration)}` : ""}">
      <span class="gd-hl-thumb">
        <img src="${escapeHTML(clip.thumb || "assets/live-cover.jpg")}" alt="">
        <span class="gd-hl-play"><svg class="ico"><use href="#i-play"></use></svg></span>
        ${clip.duration ? `<span class="gd-hl-duration">${escapeHTML(clip.duration)}</span>` : ""}
      </span>
      <strong>${escapeHTML(clip.title)}</strong>
      <small>${escapeHTML(clip.meta || "")}</small>
    </button>`).join("");
}

function gdRenderMoments() {
  const chips = $("#gdMomentChips");
  const grid = $("#gdMoments");
  const count = $("#gdMomentCount");
  if (!chips || !grid) return;

  chips.innerHTML = gdChipsHTML("data-gd-moment", gdMomentFilter);
  const all = gdKeyMoments();
  const list = all.filter((moment) => gdMomentFilter === "all" || moment.replayCategory === gdMomentFilter);
  if (count) count.textContent = `${list.length} ${list.length === 1 ? "clip" : "clips"}`;

  if (!list.length) {
    grid.innerHTML = `<p class="gd-empty">Nothing in this lane yet — switch back to All.</p>`;
    return;
  }

  grid.innerHTML = list.map((moment) => `
    <button class="gd-moment is-${escapeHTML(moment.type || "moment")}" type="button" data-clip-title="${escapeHTML(moment.title)}" data-clip-meta="${escapeHTML(moment.detail || match.title)}">
      <img src="${escapeHTML(moment.thumb)}" alt="">
      <span class="gd-moment-shade"></span>
      <span class="gd-moment-badge">${escapeHTML(moment.badge)}</span>
      <span class="gd-moment-caption">${escapeHTML(moment.minute)} · ${escapeHTML(moment.title)}</span>
    </button>`).join("");
}

function renderGameDetail() {
  if (!match) return;
  const homeSide = sideForMatch(match, "home") || {};
  const awaySide = sideForMatch(match, "away") || {};
  const home = homeSide.teamId ? (TEAMS[homeSide.teamId] || {}) : {};
  const away = awaySide.teamId ? (TEAMS[awaySide.teamId] || {}) : {};
  const homeColor = homeSide.color || home.accent || "#e9f2e9";
  const awayColor = awaySide.color || away.accent || "#e9f2e9";

  const league = $("#gdLeague");
  if (league) league.textContent = homeSide.league || awaySide.league || home.league || away.league || "Match";
  const date = $("#gdDate");
  if (date) date.textContent = match.dateLabel || match.dateShort || "";

  const homeCrest = $("#gdHomeCrest");
  if (homeCrest) {
    homeCrest.textContent = (home.initials || initials(homeSide.name || match.home) || "?").slice(0, 1);
    homeCrest.style.color = homeColor;
    homeCrest.style.borderColor = hexToRgba(homeColor, 0.55);
    homeCrest.style.background = hexToRgba(homeColor, 0.1);
  }
  const awayCrest = $("#gdAwayCrest");
  if (awayCrest) {
    awayCrest.textContent = (away.initials || initials(awaySide.name || match.away) || "?").slice(0, 1);
    awayCrest.style.color = awayColor;
    awayCrest.style.borderColor = hexToRgba(awayColor, 0.55);
    awayCrest.style.background = hexToRgba(awayColor, 0.1);
  }

  const find = $("#gdFindHighlights");
  if (find) {
    find.hidden = !match.analysis;
    const granted = rosterCandidates().filter((row) => hasApprovedEntryClaim(currentAccount(), match.code, row.entryId));
    const title = find.querySelector("strong");
    const subtitle = find.querySelector("small");
    if (subtitle) subtitle.textContent = granted.length === 1 ? "Watch your free preview."
      : granted.length ? "Choose a player to watch." : "Find a player from this game.";
    if (title) title.textContent = granted.length === 1
      ? entrySubject(granted[0]).name + "’s highlights"
      : granted.length ? "My players’ highlights" : "Find my highlights";
  }

  if (!gdTab) gdTab = "replay";
  gdSetTab(gdTab);
  gdSetPlayback(gdPlayback);
  gdRenderHighlights();
  gdRenderMoments();
}

function gdOpenMyHighlights() {
  gdSetTab("mygame");
  const host = $("#personalSection");
  if (host) window.setTimeout(() => host.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
}

/* ── Recap gate: mock OTP sign-in ─────────────────────────── */

function generateOtpCode() {
  const buffer = new Uint32Array(1);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buffer);
  else buffer[0] = Math.floor(Math.random() * 0xffffffff);
  return String(100000 + (buffer[0] % 900000));
}

function createMockSession(contact, channel, masked) {
  const identity = resolveAccountIdentity(contact);
  return {
    contact: identity.contact,
    accountId: identity.accountId,
    channel: channel === "phone" ? "phone" : "email",
    masked: masked || maskContact(identity.contact, channel),
    verifiedAt: new Date().toISOString(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  };
}

function renderOtpStep(focus = false) {
  const sent = Boolean(pendingOtp);
  const contactStep = $("#otpContactStep");
  const codeStep = $("#otpCodeStep");
  if (contactStep) contactStep.hidden = sent;
  if (codeStep) codeStep.hidden = !sent;

  const maskedNode = $("#otpMaskedChannel");
  const mockCodeNode = $("#otpMockCode");
  const codeInput = $("#otpCode");
  if (sent && pendingOtp) {
    if (maskedNode) maskedNode.textContent = pendingOtp.masked;
    if (mockCodeNode) mockCodeNode.textContent = pendingOtp.code;
  } else {
    if (maskedNode) maskedNode.textContent = "";
    if (mockCodeNode) mockCodeNode.textContent = "";
    if (codeInput) codeInput.value = "";
  }

  if (focus) {
    window.setTimeout(() => {
      (sent ? $("#otpCode") : $("#otpContact"))?.focus({ preventScroll: true });
    }, 30);
  }
}

function applyRecapAuth() {
  const account = currentAccount();
  const authed = Boolean(account);
  const allowed = authed && hasRecapAccess(match, account);
  const personalOnly = authed && !allowed && hasPersonalOnlyContent(account);
  const panel = $(".stage-postgame");
  if (panel) panel.dataset.recapAuth = !authed ? "guest" : allowed ? "authed" : personalOnly ? "personal" : "noaccess";

  const gate = $("#recapGate");
  const full = $("#recapFull");
  const noAccess = $("#recapNoAccess");
  const myGameOnly = $("#myGameOnly");
  if (gate) gate.hidden = authed;
  if (noAccess) noAccess.hidden = !(authed && !allowed && !personalOnly);
  if (full) full.hidden = !(authed && allowed);
  if (myGameOnly) myGameOnly.hidden = !personalOnly;

  const heroMeta = $(".stage-postgame .hero-meta");
  if (heroMeta) heroMeta.hidden = !allowed;
  const shareButton = $(".stage-postgame .recap-share");
  if (shareButton) shareButton.hidden = !allowed;

  const channel = $("#recapSessionChannel");
  if (channel) channel.textContent = authed ? account.masked : "";
  const noAccessChannel = $("#noAccessChannel");
  if (noAccessChannel) noAccessChannel.textContent = authed ? account.masked : "";
  const myGameOnlyChannel = $("#myGameOnlyChannel");
  if (myGameOnlyChannel) myGameOnlyChannel.textContent = authed ? account.masked : "";

  if (allowed) {
    renderGameDetail();
    renderRecapProgress();
  } else {
    /* Do not leave another account's replay rail / moments / progress in
       this hidden DOM. The full recap and roster are not rendered for a
       personal-only view. */
    ["#gdHighlightRail", "#gdMoments", "#gdHighlightChips", "#gdMomentChips"].forEach((selector) => {
      const node = $(selector);
      if (node) node.innerHTML = "";
    });
    const progress = $("#recapProgress");
    if (progress) progress.innerHTML = "";
  }
  renderPersonalSection();

  const gateOverline = $("#gateOverline");
  if (gateOverline) gateOverline.textContent = match && match.recapAccess === "members" ? "Members only" : "Verified visitors";
}

function sendOtpForContact() {
  clearOtpContactError();
  const input = $("#otpContact");
  const contact = parseContact(input?.value || "", { empty: "Enter your email or phone to get a code." });
  if (!contact.ok) {
    setFieldError(input, $("#otpContactError"), contact.error);
    input?.focus();
    return;
  }
  pendingOtp = {
    channel: contact.channel,
    contact: contact.value,
    raw: String(input?.value || "").trim(),
    masked: contact.masked,
    code: generateOtpCode(),
    expiresAt: Date.now() + 5 * 60 * 1000
  };
  if (input) input.value = "";
  clearOtpErrors();
  otpSendLockUntil = Date.now() + 180;
  renderOtpStep(true);
  showToast(`Code sent to ${contact.masked}`);
}

function verifyOtpCode() {
  if (!pendingOtp) {
    renderOtpStep(true);
    return;
  }
  clearOtpCodeError();
  const input = $("#otpCode");
  const entered = String(input?.value || "").replace(/\D/g, "");
  if (entered.length !== 6) {
    setFieldError(input, $("#otpCodeError"), "Enter the 6-digit code.");
    input?.focus();
    return;
  }
  if (pendingOtp.expiresAt && Date.now() > pendingOtp.expiresAt) {
    setFieldError(input, $("#otpCodeError"), "This code has expired. Tap Resend to get a new one.");
    input?.focus();
    return;
  }
  if (entered !== pendingOtp.code) {
    setFieldError(input, $("#otpCodeError"), "That code isn’t right. Use the mock code shown above.");
    input?.focus();
    input?.select?.();
    return;
  }
  personal.session = createMockSession(pendingOtp.contact, pendingOtp.channel, pendingOtp.masked);
  pendingOtp = null;
  savePersonal();
  renderOtpStep(false);
  afterAccountChange();
  $("#otpForm")?.reset();
  showToast("Verified — welcome back");
  if (hasRecapAccess(match, currentAccount())) {
    window.setTimeout(() => $("#recapFull")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
}

function handleOtpSubmit(event) {
  event.preventDefault();
  if (isSignedIn()) return;
  if (pendingOtp) {
    if (Date.now() < otpSendLockUntil) return;
    verifyOtpCode();
  } else {
    sendOtpForContact();
  }
}

function handleOtpResend() {
  if (!pendingOtp) return;
  pendingOtp.code = generateOtpCode();
  pendingOtp.expiresAt = Date.now() + 5 * 60 * 1000;
  const input = $("#otpCode");
  if (input) input.value = "";
  clearOtpCodeError();
  renderOtpStep(false);
  input?.focus();
  showToast("New code sent");
}

function handleOtpChangeContact() {
  if (!pendingOtp) return;
  const previous = pendingOtp.raw || pendingOtp.contact || "";
  pendingOtp = null;
  renderOtpStep(false);
  clearOtpErrors();
  const input = $("#otpContact");
  if (input) {
    input.value = previous;
    input.focus();
  }
  showToast("Enter a different contact");
}

function resetOtpGate() {
  pendingOtp = null;
  clearOtpErrors();
  $("#otpForm")?.reset();
  renderOtpStep(false);
}

/* ── Stage switching ─────────────────────────────────────── */

function updateStageUI(stage) {
  body.dataset.stage = stage;

  $$("[data-stage-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.stagePanel !== stage;
  });

  const stageIndex = STAGES.indexOf(stage);
  $$(".stage-step").forEach((step) => {
    const stepIndex = STAGES.indexOf(step.dataset.stageTab);
    const active = stepIndex === stageIndex;
    step.classList.toggle("is-active", active);
    step.classList.toggle("is-complete", stepIndex >= 0 && stepIndex < stageIndex);
    step.setAttribute("aria-selected", String(active));
  });

  $$(".timeline-item").forEach((item) => {
    const btn = $("[data-timeline-stage]", item);
    if (btn) item.classList.toggle("is-active", btn.dataset.timelineStage === stage);
  });

  renderLiveState();

  const liveVideo = $("#liveVideo");
  if (stage === "live" && liveStreamState() === "live") {
    liveVideo?.play().catch(() => {});
  } else {
    liveVideo?.pause();
  }
  syncLiveState();
}

/* The form is collapsed by default. Returning to Check-in later never
   re-opens the form by itself — the visitor chooses when to check in. */
function prepareCheckinStage() {
  if (formMode !== "new" || formEntryId) {
    formMode = "new";
    formEntryId = null;
    formReceiptId = null;
    clearCheckinErrors();
    syncCheckinForm();
  }
  applyCheckinStageState();
}

function applyCheckinStageState() {
  const entry = $("#checkinEntry");
  const sheet = $("#checkinSheet");
  const closed = $("#checkinCancelled");
  const notice = $("#checkinNotice");
  if (!entry || !sheet) return;
  const policy = checkinPolicyFor(match);
  const open = Boolean(policy.open && match && match.state !== "cancelled");
  if (closed) {
    closed.hidden = open;
    if (!open) {
      const title = $("#checkinClosedTitle");
      const text = $("#checkinClosedText");
      if (match && match.state === "cancelled") {
        if (title) title.textContent = "This match was cancelled";
        if (text) text.textContent = "Check-in is closed. Match details stay here so you can still see what was scheduled.";
      } else if (match && match.state === "final") {
        if (title) title.textContent = "Check-in closed for this match";
        if (text) text.textContent = "This match has finished. Match details stay here; check-in and new player registration are closed.";
      } else if (match && match.state === "live") {
        if (title) title.textContent = "Check-in closed for this match";
        if (text) text.textContent = "The match is under way. This link is now showing the live stage.";
      } else {
        if (title) title.textContent = "Check-in isn’t open for this match";
        if (text) text.textContent = "This link doesn’t include an open check-in policy.";
      }
    }
  }
  entry.hidden = !open;
  if (!open) {
    sheet.hidden = true;
    formMode = "new";
    formEntryId = null;
    formReceiptId = null;
  } else {
    sheet.hidden = !checkinSheetOpen;
  }
  syncAddPlayerControls();
  if (!open) renderRoster();

  if (notice) {
    if (match && match.rescheduled) {
      notice.hidden = false;
      notice.innerHTML = `<svg class="ico"><use href="#i-clock"></use></svg> Rescheduled — kickoff is now <strong>${escapeHTML(match.dateShort)}</strong> (was ${escapeHTML(match.rescheduled.from)}). ${escapeHTML(match.rescheduled.note || "")}`;
    } else {
      notice.hidden = true;
      notice.textContent = "";
    }
  }
}

function setStage(stage, updateHistory = true) {
  if (!STAGES.includes(stage)) return;
  currentStage = stage;
  updateStageUI(stage);
  if (stage === "checkin") prepareCheckinStage();

  /* Only the framed demo writes ?stage= back into the URL. Recipient pages
     keep the clean canonical address. */
  if (updateHistory && isDemoChrome) {
    const url = new URL(window.location.href);
    if (stage === "checkin") url.searchParams.delete("stage");
    else url.searchParams.set("stage", stage);
    window.history.replaceState({}, "", url);
  }
}

/* ── Live state: not started / live / signal lost / ended ─── */

let streamRetry = {};

function liveAccessState() {
  const account = currentAccount();
  if (!account) return { allowed: false, reason: "signed_out", account: null };
  if (activeContentGrant(match.code, "live", account)) return { allowed: true, reason: "granted", account };
  return { allowed: false, reason: "no_access", account };
}

function liveStreamState() {
  if (!match) return "off";
  /* ?stage= is a layout preview only. It never makes a stream live. */
  if (match.state === "scheduled" || match.state === "cancelled") return "off";
  if (match.state === "final") return "ended";
  if (match.state === "live") {
    const access = liveAccessState();
    if (!access.allowed) return "restricted";
    if (streamRetry[match.code] === access.account.accountId) return "live";
    return match.stream === "down" ? "down" : "live";
  }
  return "off";
}

function clearLiveMediaSource() {
  const video = $("#liveVideo");
  if (!video) return;
  if (!video.paused) video.pause();
  const source = video.querySelector("source");
  if (source) source.removeAttribute("src");
  video.removeAttribute("poster");
  video.removeAttribute("src");
  try { video.load(); } catch (error) { /* no-op for a window without media */ }
}

function restoreLiveMediaSource() {
  const video = $("#liveVideo");
  if (!video) return;
  const source = video.querySelector("source");
  let reload = false;
  if (source && !source.getAttribute("src")) {
    source.setAttribute("src", "assets/match-playback.mp4");
    reload = true;
  }
  if (!video.getAttribute("poster")) video.setAttribute("poster", "assets/live-cover.jpg");
  if (reload) {
    try { video.load(); } catch (error) { /* no-op for a window without media */ }
  }
}

function renderLiveState() {
  const playerNode = $("#livePlayer");
  if (!playerNode) return;
  const stream = liveStreamState();
  const restricted = stream === "restricted";
  /* Reuse the off CSS shell for the restricted state; content is removed, not
     just visually covered. */
  playerNode.dataset.stream = restricted ? "off" : stream;
  playerNode.dataset.access = restricted ? "restricted" : "granted";

  const liveState = $("#liveState");
  const pill = $("#livePill");
  if (liveState) liveState.hidden = stream === "live";
  if (pill) pill.hidden = stream !== "live";

  const liveBody = $("#liveBody");
  if (liveBody) liveBody.hidden = restricted;
  if (restricted) {
    /* A switched/expired account must not retain the previous poster, score,
       events or source in the live panel. */
    clearLiveMediaSource();
    const eventList = $("#eventList");
    if (eventList) eventList.innerHTML = "";
    const liveStats = $("#liveStats");
    if (liveStats) liveStats.innerHTML = "";
    const count = $("#liveDetailsCount");
    if (count) count.textContent = "";
    const details = $("#liveDetails");
    if (details) details.open = false;
    const scoreboard = playerNode.querySelector(".live-scoreboard");
    if (scoreboard) scoreboard.innerHTML = "";
  } else if (stream === "live" || stream === "down") {
    restoreLiveMediaSource();
    const scoreboard = playerNode.querySelector(".live-scoreboard");
    if (scoreboard && !scoreboard.children.length && liveScoreboardTemplate) {
      scoreboard.innerHTML = liveScoreboardTemplate;
      bindMatchText();
    }
    /* If an account gained access after the restricted state cleared these
       nodes, rebuild only this match's feed for the newly permitted account. */
    renderEvents();
    renderLiveStats();
  } else {
    clearLiveMediaSource();
  }

  const title = $("#liveStateTitle");
  const text = $("#liveStateText");
  const button = $("#liveStateBtn");
  if (!liveState || stream === "live") return;
  if (button) {
    button.hidden = true;
    button.textContent = "";
    button.dataset.liveAction = "";
  }

  if (restricted) {
    const access = liveAccessState();
    if (!access.account) {
      if (title) title.textContent = "Sign in to watch this live stream";
      if (text) text.textContent = "Live access is limited to invited accounts. Sign in with the account that was given access.";
      if (button) { button.hidden = false; button.textContent = "Sign in"; button.dataset.liveAction = "account"; }
    } else {
      if (title) title.textContent = "This live stream isn’t shared with this account";
      if (text) text.textContent = "You’re signed in as this account. Switch to the invited account to watch; the link alone doesn’t grant live access.";
      if (button) { button.hidden = false; button.textContent = "Switch account"; button.dataset.liveAction = "account"; }
    }
  } else if (match.state === "scheduled") {
    if (title) title.textContent = "Not live yet";
    if (text) text.textContent = `Kickoff is ${match.dateShort}${match.dateLabel && match.dateLabel !== match.dateShort ? ` (${match.dateLabel})` : ""}. This page switches to the live stream when the match starts.`;
  } else if (match.state === "live") {
    if (stream === "down") {
      if (title) title.textContent = "Signal lost — reconnecting";
      if (text) text.textContent = `The stream stopped at ${match.liveMinute}′. The match is still in progress — the score stays live even when the video is interrupted.`;
      if (button) { button.hidden = false; button.textContent = "Try again"; button.dataset.liveAction = "retry"; }
    }
  } else if (match.state === "final") {
    if (title) title.textContent = "Full time";
    if (text) text.textContent = "The live stream has ended. Open the match recap for video and analysis.";
    if (button) { button.hidden = false; button.textContent = "Open the recap"; button.dataset.liveAction = "recap"; }
  } else if (match.state === "cancelled") {
    if (title) title.textContent = "Match cancelled";
    if (text) text.textContent = "The stream won’t start. Check-in is closed too.";
  }
}

function handleLiveStateButton() {
  const button = $("#liveStateBtn");
  const action = button?.dataset.liveAction;
  if (action === "retry") {
    /* Revalidate the current account's live grant before every retry. Unknown,
       expired or revoked access never arrives at "live". */
    const access = liveAccessState();
    if (!access.allowed || !access.account) {
      delete streamRetry[match.code];
      renderLiveState();
      syncLiveState();
      return;
    }
    streamRetry[match.code] = access.account.accountId;
    renderLiveState();
    syncLiveState();
    showToast("Reconnecting — the stream is back");
    const liveVideo = $("#liveVideo");
    if (liveVideo && currentStage === "live" && liveStreamState() === "live") liveVideo.play().catch(() => {});
    return;
  }
  if (action === "recap") {
    /* The recap transition is only an explicit full-time action. A lost
       signal, a user pause or an ended sample playback never reaches it. */
    if (!match || match.state !== "final") return;
    setStage("postgame");
    $("#recapGate")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (action === "account") {
    openAccountDialog();
  }
}

/* ── Live video controls ─────────────────────────────────── */

function syncLiveState() {
  const playerNode = $("#livePlayer");
  const video = $("#liveVideo");
  const toggle = $("#livePlayToggle");
  if (!playerNode || !video) return;
  const playing = !video.paused && !video.ended && currentStage === "live" && liveStreamState() === "live";
  playerNode.dataset.playing = String(playing);
  if (toggle) toggle.setAttribute("aria-label", playing ? "Pause live preview" : "Play live preview");
  if (liveStreamState() !== "live" && !video.paused) video.pause();
}

function toggleLivePlayback() {
  const video = $("#liveVideo");
  if (!video || currentStage !== "live") return;
  if (liveStreamState() !== "live") return;
  if (video.paused) video.play().catch(() => {});
  else video.pause();
}

/* ── Clip dialog ─────────────────────────────────────────── */

function setDialogActions(html) {
  const node = $("#dialogActions");
  if (node) node.innerHTML = html || "";
}

function openClip(title, meta, options = {}) {
  const dialog = $("#clipDialog");
  if (!dialog) return;
  const account = currentAccount();
  /* A generic clip button is only rendered for a permitted recap. Direct
     calls still have to pass the same content check; personal clips are
     separately authorized before this dialog is opened. */
  if (!options.accessVerified) {
    const targetGame = options.gameId ? MATCHES[options.gameId] : (view === "game" ? match : null);
    if (!account || !targetGame || !hasRecapAccess(targetGame, account)) {
      showToast("This clip isn’t available to this account");
      return;
    }
  }
  $("#dialogTitle").textContent = title || "Match highlights";
  $("#dialogMeta").textContent = meta || "XbotGo UniLink";
  const video = $("#dialogVideo");
  if (video) {
    video.setAttribute("poster", options.thumb || "assets/live-cover.jpg");
    video.currentTime = 0;
    video.play().catch(() => {});
  }

  let actions = "";
  if (options.gameId && MATCHES[options.gameId]) {
    const game = MATCHES[options.gameId];
    if (account && hasRecapAccess(game, account)) {
      const clipQuery = options.clipId ? `?clip=${encodeURIComponent(options.clipId)}` : "";
      actions = `<a class="btn-ghost" href="game/${encodeURIComponent(game.code)}/${clipQuery}">Watch in this match</a>`;
    } else {
      actions = `<p class="dialog-lock-note"><svg class="ico"><use href="#i-lock"></use></svg> This highlight is shared with you. The full match isn’t included.</p>`;
    }
  }
  setDialogActions(actions);

  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeClip() {
  const dialog = $("#clipDialog");
  if (!dialog) return;
  const video = $("#dialogVideo");
  if (video) {
    video.pause();
    video.removeAttribute("poster");
  }
  setDialogActions("");
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

/* ── Copy: one canonical address per object ─────────────── */

function canonicalPathForView() {
  if (view === "team" && teamInfo) return `team/${encodeURIComponent(teamInfo.id)}/`;
  if (view === "player" && playerProfile) return `player/${encodeURIComponent(playerProfile.id)}/`;
  if (match) return `game/${encodeURIComponent(match.code)}/`;
  return "";
}

function canonicalUrlForView() {
  const path = canonicalPathForView();
  if (!path) return "";
  const origin = window.location.protocol === "file:"
    ? "https://liuhsiao.github.io/xbotgo-unilink-mock/"
    : `${window.location.origin}${basePath}`;
  return `${origin}${path}`;
}

async function copyUniLink() {
  const value = canonicalUrlForView();
  if (!value) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      throw new Error("clipboard unavailable");
    }
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    try { document.execCommand("copy"); } catch (_) {}
    helper.remove();
  }
  showToast("Link copied");
}


/* ── Find My Highlights (entry-based claim / trial) ────────
   Claims and entitlements are keyed by (accountId, gameId, entryId, product).
   A check-in contact, a Player relationship or another game's claim is never
   an authorization input. Everything is a local Mock service result. */

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts.map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function highlightsFor(gameId, playerId) {
  const profile = PLAYERS[playerId];
  if (!profile || !profile.highlights) return null;
  return profile.highlights[gameId] || null;
}

function entryHighlights(gameId, entry) {
  if (!entry) return null;
  const direct = ENTRY_HIGHLIGHTS[entry.entryId];
  if (direct && (!direct.gameId || direct.gameId === gameId)) return direct;
  if (entry.playerId) return highlightsFor(gameId, entry.playerId);
  return null;
}

function entrySubject(entry) {
  const profile = entry && entry.playerId ? PLAYERS[entry.playerId] : null;
  return {
    entryId: entry ? entry.entryId : "",
    playerId: entry ? (entry.playerId || null) : null,
    name: (entry && entry.name) || (profile && profile.name) || "Player",
    number: (entry && entry.number) || (profile && profile.number) || "",
    position: (entry && entry.position) || (profile && profile.position) || "",
    accent: validAccent((profile && profile.accent) || (entry && entry.accent))
  };
}

function rosterCandidates() {
  const seen = new Set();
  const list = [];
  (match.roster || []).forEach((entry) => {
    if (seen.has(entry.entryId)) return;
    const group = entryHighlights(match.code, entry);
    if (!group || !group.clips || !group.clips.length) return;
    seen.add(entry.entryId);
    list.push(entry);
  });
  return list;
}

function locateClip(clipId) {
  const entryIds = Object.keys(ENTRY_HIGHLIGHTS);
  for (let i = 0; i < entryIds.length; i += 1) {
    const entryId = entryIds[i];
    const group = ENTRY_HIGHLIGHTS[entryId];
    const clip = (group.clips || []).find((item) => item.id === clipId);
    if (clip) return { clip, entryId, playerId: null, gameId: group.gameId, scope: "personal" };
  }
  const playerIds = Object.keys(PLAYERS);
  for (let i = 0; i < playerIds.length; i += 1) {
    const pid = playerIds[i];
    const groups = PLAYERS[pid].highlights || {};
    const gids = Object.keys(groups);
    for (let j = 0; j < gids.length; j += 1) {
      const gid = gids[j];
      const clips = (groups[gid] && groups[gid].clips) || [];
      const clip = clips.find((item) => item.id === clipId);
      if (clip) {
        const game = MATCHES[gid];
        const entry = game ? (game.roster || []).find((item) => item.playerId === pid) : null;
        return { clip, entryId: entry ? entry.entryId : null, playerId: pid, gameId: gid, scope: "personal" };
      }
    }
  }
  const games = Object.values(MATCHES);
  for (let i = 0; i < games.length; i += 1) {
    const game = games[i];
    const clip = (game.clips || []).find((item) => item.id === clipId);
    if (clip) return { clip, entryId: null, playerId: null, gameId: game.code, scope: "match" };
  }
  return null;
}

function personalClaimHistory(gameId, entryId, account) {
  if (!account) return [];
  return personal.claims
    .filter((claim) => claim.accountId === account.accountId && claim.gameId === gameId && claim.entryId === entryId)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || String(a.id).localeCompare(String(b.id)));
}

/* What the My Game section should show for this entry right now. */
function personalFlow(gameId, entry, account) {
  if (!account || !entry) return { step: "confirm" };
  const history = personalClaimHistory(gameId, entry.entryId, account);
  const last = history[history.length - 1];
  if (last) {
    const status = effectiveClaimStatus(last);
    if (status === "approved") {
      const entitlement = entitlementFor(gameId, entry.entryId);
      if (entitlement && entitlement.reported) return { step: "reported", claim: last, entitlement };
      if (!entitlement || !entitlement.confirmed) return { step: "trial", claim: last, entitlement };
      return { step: "offer", claim: last, entitlement };
    }
    if (["pending", "needs_info", "disputed", "rejected", "withdrawn", "revoked", "expired"].includes(status)) {
      return { step: status, claim: last };
    }
  }
  return { step: "confirm" };
}

function personalIntroHTML(entries, options = {}) {
  const account = currentAccount();
  const cards = entries.map((entry) => {
    const subject = entrySubject(entry);
    const accent = subject.accent;
    const history = account ? personalClaimHistory(match.code, entry.entryId, account) : [];
    const last = history[history.length - 1];
    const status = last ? effectiveClaimStatus(last) : null;
    const stateLabel = status === "approved" ? (options.family ? "" : "Verified")
      : status === "pending" ? "Request pending"
      : status ? "Request status available" : "";
    return `
      <button class="candidate" type="button" data-action="choose-entry" data-entry-id="${escapeHTML(entry.entryId)}">
        <span class="candidate-avatar" style="background:${hexToRgba(accent, 0.16)};color:${accent}">${escapeHTML(initials(subject.name))}</span>
        <span class="candidate-copy">
          <strong>${escapeHTML(subject.name)}</strong>
          <span>${subject.number ? `#${escapeHTML(subject.number)} · ` : ""}${escapeHTML(subject.position || "")}${stateLabel ? ` · ${escapeHTML(stateLabel)}` : ""}</span>
        </span>
        <svg class="ico candidate-arrow"><use href="#i-chevron"></use></svg>
      </button>`;
  }).join("");

  let requestForm = "";
  if (!options.personalOnly && personalUI.requestOpen) {
    requestForm = `
      <form class="claim-request-form" id="claimRequestForm">
        <p class="overline">Can’t find your player?</p>
        <p class="claim-request-note">This request covers one game only. It won’t add you to the team. We check your participation record before any personal clip is shown.</p>
        <p class="fineprint">A name and jersey number only help locate a possible roster entry — they never verify a claim.</p>
        <div class="form-grid">
          <label class="field"><span>Player name</span><input id="claimReqName" type="text" maxlength="24" placeholder="e.g. Noah" required></label>
          <label class="field field-number"><span>Jersey #</span><input id="claimReqNumber" type="text" inputmode="numeric" maxlength="3" placeholder="11"></label>
        </div>
        <label class="field"><span>This is</span>
          <select id="claimReqRelation"><option value="parent">My child</option><option value="self">Me</option></select>
        </label>
        <div class="claim-request-actions">
          <button class="btn-primary" type="submit">Send claim request</button>
          <button class="text-btn" type="button" data-action="request-cancel">Cancel</button>
        </div>
      </form>`;
  }

  return `
    <div class="personal-card">
      <div class="personal-head">
        <span class="ai-mark"><svg class="ico"><use href="#i-spark"></use></svg></span>
        <div>
          <div class="overline">${options.personalOnly ? "My Game · this match only" : "Personal highlights"}</div>
          <h3>${options.family ? "Choose a player" : "Find your player"}</h3>
        </div>
      </div>
      <div class="candidate-grid">${cards}</div>
      ${options.personalOnly ? "" : options.family
        ? `<button class="text-btn personal-alt" type="button" data-action="find-another">Find another player</button>`
        : `<button class="text-btn personal-alt" type="button" data-action="request-open">Not on the list?</button>`}
      ${requestForm}
    </div>`;
}

function flowBackHTML() {
  const account = currentAccount();
  if (account && !hasRecapAccess(match, account) && personalOnlyEntries(account).length <= 1) return "";
  return `<button class="text-btn personal-back" type="button" data-action="choose-back">← Players</button>`;
}

function personalPreviewBlockHTML(clip, label = "Free preview") {
  if (!clip) return "";
  return `
    <div class="kept-preview">
      <div class="kept-preview-head">
        <span class="overline">${escapeHTML(label)}</span>
        <span class="kept-badge">Included</span>
      </div>
      <button class="trial-clip" type="button" data-action="play-personal" data-clip-id="${escapeHTML(clip.id)}">
        <img src="${escapeHTML(clip.thumb)}" alt="">
        <span class="trial-clip-shade"></span>
        <span class="trial-clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
        <span class="trial-clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.minute || "")}${clip.minute ? " · " : ""}${escapeHTML(clip.duration || "")}</span></span>
      </button>
    </div>`;
}

function revokedOrderHistoryHTML(account, entry) {
  const myOrders = Object.values(personal.orders || {})
    .filter((order) => order.accountId === account.accountId && order.gameId === match.code
      && (order.entryId === entry.entryId || (!order.entryId && order.playerId && order.playerId === entry.playerId)))
    .sort((x, y) => String(y.createdAt || "").localeCompare(String(x.createdAt || "")));
  if (!myOrders.length) return "";
  return `<div class="offer-list">${myOrders.map((order) => `<div class="order-line"><span>Order #${escapeHTML(String(order.id || "").slice(-6))}</span><span>${escapeHTML(order.status || "")}</span></div>`).join("")}</div>`;
}

function statusActionButtons(claim, options = {}) {
  const status = effectiveClaimStatus(claim);
  const id = escapeHTML(claim.id);
  if (status === "pending" || status === "needs_info") {
    return `<div class="claim-request-actions">
      <button class="btn-ghost" type="button" data-action="switch-account">Switch account</button>
      <button class="text-btn" type="button" data-action="claim-withdraw" data-claim-id="${id}">Withdraw request</button>
    </div>`;
  }
  if (status === "disputed") {
    return `<button class="text-btn" type="button" data-action="claim-withdraw" data-claim-id="${id}">Withdraw request</button>`;
  }
  if (status === "rejected" || status === "withdrawn" || status === "revoked") {
    return `<button class="btn-ghost" type="button" data-action="claim-reclaim">Send a new request</button>`;
  }
  if (status === "expired") {
    return `<button class="btn-ghost" type="button" data-action="claim-retry" data-claim-id="${id}">Verify again</button>`;
  }
  return options.extra || "";
}

function personalFlowHTML(entryId) {
  const account = currentAccount();
  const entry = findEntry(entryId);
  if (!account || !entry) return "";
  const side = (match.sides || []).find((item) => item.sideId === entry.sideId);
  const group = entryHighlights(match.code, entry);
  const subject = entrySubject(entry);
  const flow = personalFlow(match.code, entry, account);
  const name = escapeHTML(subject.name);
  const label = `${name}${subject.number ? ` #${escapeHTML(subject.number)}` : ""}`;
  const accent = subject.accent;

  const head = `
    <div class="personal-player-head">
      <span class="candidate-avatar" style="background:${hexToRgba(accent, 0.16)};color:${accent}">${escapeHTML(initials(subject.name))}</span>
      <div><strong>${label}</strong><span>${escapeHTML(subject.position || "")}${side && side.name ? ` · ${escapeHTML(side.name)}` : ""}</span></div>
    </div>`;

  if (flow.step === "confirm") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <h3>Is this ${name}?</h3>
        <p class="personal-lede">You’re requesting <strong>${label}</strong> from this match. This request covers one game only. It won’t add you to the team.</p>
        <div class="claim-relation">
          <button class="choice-btn" type="button" data-action="claim-submit" data-relation="self"><strong>This is me</strong><span>I’m the player</span></button>
          <button class="choice-btn" type="button" data-action="claim-submit" data-relation="parent"><strong>This is my child</strong><span>I’m a parent or guardian</span></button>
        </div>
        <p class="fineprint">Access requires a verified game registration.</p>
      </div>`;
  }

  if (flow.step === "pending") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <h3>We can’t verify this player yet</h3>
        <p class="personal-lede">Your request is saved. If you already have access with another account, switch to it to watch.</p>
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "needs_info") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">More information needed</div>
        <h3>We couldn’t verify your participation in this game</h3>
        <p class="personal-lede">We need a matching game registration. Try the account you registered with.</p>
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "disputed") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Under review</div>
        <h3>These clips are paused</h3>
        <p class="personal-lede">We’re checking a reported mismatch for this entry. Affected clips are paused for this account until the check is complete. No charge was made.</p>
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "rejected") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Not approved</div>
        <h3>This request wasn’t approved</h3>
        <p class="personal-lede">${escapeHTML(flow.claim.reason || "The participation record didn’t match this request.")} You can send a new request if you have new information.</p>
        <p class="fineprint">The earlier result stays on file. Sending a new request does not erase it.</p>
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "withdrawn") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Request withdrawn</div>
        <h3>You withdrew this request</h3>
        <p class="personal-lede">This claim is closed and does not grant personal access. A new request gets a new claim ID; it never revives this withdrawn one.</p>
        ${revokedOrderHistoryHTML(account, entry)}
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "revoked") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Access released</div>
        <h3>This claim was released</h3>
        <p class="personal-lede">Personal access for this match has stopped. Previous orders stay listed below, and other matches in this player’s profile are not affected.</p>
        ${revokedOrderHistoryHTML(account, entry)}
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "expired") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Verification expired</div>
        <h3>Your verification has expired</h3>
        <p class="personal-lede">Verify again for this game. Expired access isn’t restored automatically, and a previous approval can’t be reused.</p>
        ${statusActionButtons(flow.claim)}
      </div>`;
  }

  if (flow.step === "reported") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Playback paused</div>
        <h3>We’ve paused these clips</h3>
        <p class="personal-lede">Thanks for telling us this doesn’t look right. These clips are paused for this account, and no charge was made.</p>
        <button class="btn-ghost" type="button" data-action="trial-undo">This was a mistake — undo</button>
        <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
      </div>`;
  }

  if (flow.step === "trial" || flow.step === "offer") {
    if (!group || !group.clips || !group.clips.length) {
      return `<div class="personal-card">${flowBackHTML()}${head}<h3>No personal clips yet</h3><p class="personal-lede">The match video is ready, but individual highlights for this player are still being processed. Check back on this link later.</p></div>`;
    }
  }

  if (flow.step === "trial") {
    const clip = group.clips[0];
    return `
      <div class="personal-card trial-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Free preview · 1 clip</div>
        <h3>Is this ${name}?</h3>
        <p class="personal-lede">Watch the preview and confirm the player. There’s no charge.</p>
        <button class="trial-clip" type="button" data-action="trial-play" data-clip-id="${escapeHTML(clip.id)}">
          <img src="${escapeHTML(clip.thumb)}" alt="">
          <span class="trial-clip-shade"></span>
          <span class="trial-clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
          <span class="trial-clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.minute || "")}${clip.minute ? " · " : ""}${escapeHTML(clip.duration || "")}</span></span>
        </button>
        <div class="trial-actions">
          <button class="btn-primary" type="button" data-action="trial-confirm">Yes, this is ${name}</button>
          <button class="text-btn" type="button" data-action="trial-report">Not ${name} — report a mistake</button>
        </div>

      </div>`;
  }

  if (flow.step === "offer") {
    const clips = group.clips;
    const rest = clips.slice(1);
    if (!rest.length) {
      return `
        <div class="personal-card">
          ${flowBackHTML()}
          ${head}
          <div class="overline">Confirmed</div>
          <h3>That’s ${name}’s only clip from this match</h3>
          <p class="personal-lede">With just one highlight there’s nothing more to buy. Your confirmed clip stays included and free to replay.</p>
          ${personalPreviewBlockHTML(clips[0])}
          <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
        </div>`;
    }
    return `
      <div class="personal-card offer-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Confirmed</div>
        <h3>${name}’s highlight preview</h3>
        <p class="personal-lede">Replay this clip for free. Additional highlights aren’t available to buy yet.</p>
        ${personalPreviewBlockHTML(clips[0])}
        <ol class="offer-list">
          ${rest.map((clip) => `<li><span>${escapeHTML(clip.title)}</span><span>${escapeHTML(clip.duration || "")} · Locked</span></li>`).join("")}
        </ol>
        <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
      </div>`;
  }

  return `<div class="personal-card">${flowBackHTML()}${head}<p class="personal-lede">Personal highlights are not available for this match yet.</p></div>`;
}

function personalOnlyEntries(account) {
  if (!account || !match) return [];
  return (match.roster || []).filter((entry) => {
    const group = entryHighlights(match.code, entry);
    if (!group || !group.clips || !group.clips.length) return false;
    return hasApprovedEntryClaim(account, match.code, entry.entryId);
  });
}

function hasPersonalOnlyContent(account) {
  if (!match || !account || hasRecapAccess(match, account)) return false;
  if (!(match.state === "final" && match.analysis === true && match.media && match.media.state === "ready")) return false;
  return personalOnlyEntries(account).length > 0;
}

function renderPersonalHost(host, personalOnly) {
  if (!host) return;
  const account = currentAccount();
  const baseReady = view === "game" && match && match.state === "final" && match.analysis === true
    && match.media && match.media.state === "ready" && account;
  const allowed = Boolean(baseReady && (personalOnly ? hasPersonalOnlyContent(account) : hasRecapAccess(match, account)));
  let candidates = allowed ? (personalOnly ? personalOnlyEntries(account) : rosterCandidates()) : [];
  if (!allowed || !candidates.length) {
    host.hidden = true;
    host.innerHTML = "";
    return;
  }

  if (!personalOnly && personalUI.requestClaimId) {
    const claim = personal.claims.find((item) => item.id === personalUI.requestClaimId && item.accountId === account.accountId);
    if (claim && claim.entryId) {
      personalUI.requestClaimId = null;
      personalUI.selectedEntryId = claim.entryId;
    } else if (claim) {
      host.hidden = false;
      host.innerHTML = requestClaimHTML(claim);
      return;
    } else {
      personalUI.requestClaimId = null;
    }
  }

  const allowedIds = new Set(candidates.map((entry) => entry.entryId));
  const authorized = candidates.filter((entry) => hasApprovedEntryClaim(account, match.code, entry.entryId));
  if (!personalUI.selectedEntryId && !personalUI.browsing) {
    if (authorized.length === 1) personalUI.selectedEntryId = authorized[0].entryId;
  }
  if (personalUI.selectedEntryId && !allowedIds.has(personalUI.selectedEntryId)) {
    personalUI.selectedEntryId = null;
  }

  host.hidden = false;
  if (personalUI.selectedEntryId) {
    host.innerHTML = personalFlowHTML(personalUI.selectedEntryId);
    return;
  }
  const family = authorized.length > 0 && (!personalUI.browsing || personalOnly);
  host.innerHTML = personalIntroHTML(family ? authorized : candidates, { personalOnly, family });
}

function renderPersonalSection() {
  renderPersonalHost($("#personalSection"), false);
  renderPersonalHost($("#personalOnlySection"), true);
}

function candidateEntriesForClaim(claim) {
  if (!match || !claim) return [];
  const wantedName = slug(claim.name || "");
  if (!wantedName) return [];
  const wantedNumber = normNumber(claim.number || "");
  return (match.roster || []).filter((entry) => slug(entry.name) === wantedName
    && (!wantedNumber || normNumber(entry.number) === wantedNumber));
}

function requestClaimHTML(claim) {
  const account = currentAccount();
  if (!account || claim.accountId !== account.accountId) return "";
  const candidates = !claim.entryId ? candidateEntriesForClaim(claim) : [];
  const candidateButtons = candidates.map((entry) => `
    <button class="candidate" type="button" data-action="claim-pick-entry" data-claim-id="${escapeHTML(claim.id)}" data-entry-id="${escapeHTML(entry.entryId)}">
      <span class="candidate-avatar" style="background:${hexToRgba(validAccent(entry.accent), 0.16)};color:${validAccent(entry.accent)}">${escapeHTML(initials(entry.name))}</span>
      <span class="candidate-copy"><strong>${escapeHTML(entry.name)}${entry.number ? ` #${escapeHTML(entry.number)}` : ""}</strong><span>${escapeHTML(entry.position || "")} · roster entry</span></span>
      <svg class="ico candidate-arrow"><use href="#i-chevron"></use></svg>
    </button>`).join("");
  return `
    <div class="personal-card">
      <button class="text-btn personal-back" type="button" data-action="request-back">← Find My Highlights</button>
      <div class="overline">Request saved</div>
      <h3>${escapeHTML(claim.name || "Your player")}${claim.number ? ` #${escapeHTML(claim.number)}` : ""}</h3>
      <p class="personal-lede">This request covers one game only. It won’t add you to the team.</p>
      ${claim.entryId ? "" : candidates.length
        ? `<p class="personal-lede">We found ${candidates.length === 1 ? "one possible roster entry" : `${candidates.length} possible roster entries`}. Choose the one that is you or your child. Choosing only tells us where to check — it doesn’t approve the request.</p><div class="candidate-grid claim-candidates">${candidateButtons}</div>`
        : `<p class="personal-lede">We couldn’t verify your participation in this game. We couldn’t match a roster entry from that name and number. Check the spelling and jersey number.</p>`}
      <p class="fineprint">This won’t create a player profile.</p>
      <button class="text-btn" type="button" data-action="claim-withdraw" data-claim-id="${escapeHTML(claim.id)}">Withdraw request</button>
    </div>`;
}

/* ── Personal flow actions (all scoped to the signed-in Account ID) ─── */

function setClaimStatus(claim, status, extra = {}) {
  claim.status = status;
  Object.assign(claim, extra);
  claim.version = (claim.version || 1) + 1;
  claim.updatedAt = new Date().toISOString();
  savePersonal();
}

function handleClaimSubmit(relation) {
  const account = currentAccount();
  const entry = findEntry(personalUI.selectedEntryId);
  if (!account || !entry) return;
  if (hasApprovedEntryClaim(account, match.code, entry.entryId)) {
    showToast("This account already has verified access for this entry");
    return;
  }
  const pending = personal.claims.some((claim) => claim.accountId === account.accountId
    && claim.gameId === match.code && claim.entryId === entry.entryId
    && ["pending", "needs_info", "disputed"].includes(effectiveClaimStatus(claim)));
  if (pending) {
    showToast("This request is already on file — no need to submit it again");
    renderPersonalSection();
    return;
  }
  const claim = {
    id: `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    accountId: account.accountId,
    gameId: match.code,
    entryId: entry.entryId,
    playerId: entry.playerId || null,
    name: entry.name,
    number: entry.number,
    relation,
    status: "pending",
    source: "request",
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    expiresAt: null,
    reason: null
  };
  personal.claims.push(claim);
  savePersonal();
  renderPersonalSection();
  showToast("Request saved for this game");
}

function handleClaimPickEntry(claimId, entryId) {
  const account = currentAccount();
  const claim = personal.claims.find((item) => item.id === claimId && item.accountId === (account && account.accountId));
  const entry = findEntry(entryId);
  if (!account || !claim || !entry || claim.entryId) return;
  if (!["needs_info", "pending"].includes(effectiveClaimStatus(claim))) return;
  claim.entryId = entry.entryId;
  claim.playerId = entry.playerId || null;
  claim.name = entry.name;
  claim.number = entry.number;
  claim.status = "pending";
  claim.missing = null;
  claim.version = (claim.version || 1) + 1;
  claim.updatedAt = new Date().toISOString();
  savePersonal();
  personalUI.requestClaimId = null;
  personalUI.selectedEntryId = entry.entryId;
  renderPersonalSection();
  showToast("Entry added to the same request — still waiting for verification");
}

function handleClaimRetry(claimId) {
  const account = currentAccount();
  const claim = personal.claims.find((item) => item.id === claimId && item.accountId === (account && account.accountId));
  if (!account || !claim) return;
  const status = effectiveClaimStatus(claim);
  if (status === "pending") {
    showToast("Your request is saved. Verification is unavailable.");
    return;
  }
  if (status === "needs_info" && !claim.entryId) {
    showToast("Choose a participation record before checking again");
    return;
  }
  if (!["needs_info", "expired", "rejected"].includes(status)) {
    showToast(status === "approved" ? "This request is approved" : "That request is closed. Send a new request instead.");
    return;
  }
  /* Same claim, same ID: evidence retries do not open a parallel request. */
  claim.status = "pending";
  claim.missing = null;
  claim.version = (claim.version || 1) + 1;
  claim.updatedAt = new Date().toISOString();
  savePersonal();
  renderPersonalSection();
  showToast("Checking this request again — same request ID");
}

function handleClaimReclaim() {
  const account = currentAccount();
  const entry = findEntry(personalUI.selectedEntryId);
  if (!account || !entry) return;
  if (hasApprovedEntryClaim(account, match.code, entry.entryId)) {
    showToast("This account already has access for this entry");
    return;
  }
  const active = personal.claims.some((claim) => claim.accountId === account.accountId
    && claim.gameId === match.code && claim.entryId === entry.entryId
    && ["pending", "needs_info", "disputed"].includes(effectiveClaimStatus(claim)));
  if (active) {
    showToast("This request is already in progress");
    renderPersonalSection();
    return;
  }
  personal.claims.push({
    id: `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    accountId: account.accountId,
    gameId: match.code,
    entryId: entry.entryId,
    playerId: entry.playerId || null,
    name: entry.name,
    number: entry.number,
    relation: "self",
    status: "pending",
    source: "request",
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    expiresAt: null,
    reason: null
  });
  savePersonal();
  renderPersonalSection();
  showToast("Request saved for this game");
}

function handleWithdrawClaim(claimId) {
  const account = currentAccount();
  const claim = personal.claims.find((item) => item.id === claimId && item.accountId === (account && account.accountId));
  if (!account || !claim) return;
  const status = effectiveClaimStatus(claim);
  if (!["pending", "needs_info", "disputed"].includes(status)) {
    showToast("Only an open request can be withdrawn");
    return;
  }
  setClaimStatus(claim, "withdrawn");
  renderPersonalSection();
  showToast("Request withdrawn — this claim is closed");
}

function handleReleaseClaim() {
  const account = currentAccount();
  const entry = findEntry(personalUI.selectedEntryId);
  if (!account || !entry) return;
  const approved = personal.claims.filter((claim) => claim.accountId === account.accountId
    && claim.gameId === match.code && claim.entryId === entry.entryId
    && effectiveClaimStatus(claim) === "approved");
  if (!approved.length) {
    showToast("There is no active access to release");
    return;
  }
  approved.forEach((claim) => {
    claim.status = "revoked";
    claim.revokedAt = new Date().toISOString();
    claim.updatedAt = new Date().toISOString();
    claim.version = (claim.version || 1) + 1;
  });
  const entitlement = entitlementFor(match.code, entry.entryId);
  if (entitlement) {
    entitlement.reported = false;
    entitlement.confirmed = false;
    entitlement.unlockedClipIds = [];
    entitlement.status = "revoked";
    entitlement.revokedAt = new Date().toISOString();
  }
  savePersonal();
  renderPersonalSection();
  showToast("Claim released — personal access stopped");
}

function handleTrialConfirm() {
  const entry = findEntry(personalUI.selectedEntryId);
  if (!entry) return;
  const entitlement = ensureEntitlement(match.code, entry.entryId);
  if (!entitlement) {
    showToast("Verify this claim before confirming a preview");
    return;
  }
  entitlement.trialSeen = true;
  entitlement.confirmed = true;
  entitlement.confirmedAt = new Date().toISOString();
  entitlement.unlockedClipIds = [];
  savePersonal();
  renderPersonalSection();
  showToast("Confirmed — this clip is free and stays yours");
}

function handleTrialReport() {
  const entry = findEntry(personalUI.selectedEntryId);
  if (!entry) return;
  const entitlement = ensureEntitlement(match.code, entry.entryId);
  if (!entitlement) return;
  entitlement.reported = true;
  savePersonal();
  renderPersonalSection();
  showToast("Clips paused — no charge was made");
}

function handleTrialUndo() {
  const entry = findEntry(personalUI.selectedEntryId);
  if (!entry) return;
  const account = currentAccount();
  const entitlement = entitlementFor(match.code, entry.entryId);
  if (!entitlement) return;
  /* Undo only clears the self-report. It cannot recreate a released claim or
     restore an expired verification. */
  if (!account || !hasApprovedEntryClaim(account, match.code, entry.entryId)) {
    renderPersonalSection();
    showToast("This claim has no active access to restore");
    return;
  }
  entitlement.reported = false;
  savePersonal();
  renderPersonalSection();
}

/* ── Clip authorization: match replay and private personal clips differ ── */

function clipAccessState(clipId, targetGameId) {
  const found = locateClip(clipId);
  if (!found) return { allowed: false, found: null };
  if (targetGameId && found.gameId !== targetGameId) return { allowed: false, found };
  const game = MATCHES[found.gameId];
  const account = currentAccount();
  if (!game || !account) return { allowed: false, found };
  if (found.scope === "match") return { allowed: hasRecapAccess(game, account), found };
  const entry = found.entryId ? (game.roster || []).find((item) => item.entryId === found.entryId) : null;
  if (!entry) return { allowed: false, found };
  if (!hasApprovedEntryClaim(account, found.gameId, entry.entryId)) return { allowed: false, found };
  const entitlement = entitlementFor(found.gameId, entry.entryId);
  if (entitlement && entitlement.reported) return { allowed: false, found };
  const group = entryHighlights(found.gameId, entry);
  const index = group && Array.isArray(group.clips) ? group.clips.findIndex((item) => item.id === clipId) : -1;
  if (index < 0) return { allowed: false, found };
  if (index === 0) return { allowed: true, found, entry };
  const unlocked = entitlement && entitlement.confirmed === true
    && Array.isArray(entitlement.unlockedClipIds) && entitlement.unlockedClipIds.includes(clipId);
  return { allowed: Boolean(unlocked), found, entry };
}

function handlePlayPersonalClip(clipId) {
  const access = clipAccessState(clipId);
  if (!access.allowed) {
    showToast("This clip isn’t available to this account");
    return;
  }
  const found = access.found;
  const game = MATCHES[found.gameId] || match;
  const entry = found.entryId && game ? (game.roster || []).find((item) => item.entryId === found.entryId) : null;
  const profile = found.playerId ? PLAYERS[found.playerId] : null;
  const meta = `${game ? game.title : ""}${entry ? ` · ${entry.name}` : (profile ? ` · ${profile.name}` : "")}`;
  openClip(found.clip.title, meta, { gameId: found.gameId, clipId, thumb: found.clip.thumb, accessVerified: true });
}

function handleRequestSubmit(event) {
  event.preventDefault();
  const account = currentAccount();
  if (!account) return;
  const name = String($("#claimReqName")?.value || "").trim();
  const number = String($("#claimReqNumber")?.value || "").trim();
  if (!name) { showToast("Enter the player’s name"); $("#claimReqName")?.focus(); return; }
  const relation = $("#claimReqRelation")?.value === "self" ? "self" : "parent";
  const claim = {
    id: `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    accountId: account.accountId,
    gameId: match.code,
    entryId: null,
    playerId: null,
    name,
    number,
    relation,
    status: "needs_info",
    source: "request",
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    missing: "participation_record",
    reason: null
  };
  personal.claims.push(claim);
  savePersonal();
  personalUI.requestOpen = false;
  personalUI.requestClaimId = claim.id;
  renderPersonalSection();
  showToast("Request saved — choose a matching participation record");
}

/* Purchases are intentionally disabled in the product page: no channel, live
   quote or delivery state is connected. The isolated mock-fixtures page is the
   only place that shows the contract's order responses. */
function resumeOrders() {}
function advanceOrder() { showToast("This mock can’t change an order status"); }
function handleBuyHighlights() { showToast("Purchases aren’t available in this mock"); }
function handleOrderRefund() { showToast("Refunds follow the original payment channel — not available here"); }

function onPersonalClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case "switch-account":
      switchAccount();
      break;
    case "choose-entry":
      personalUI.selectedEntryId = target.dataset.entryId;
      personalUI.requestClaimId = null;
      personalUI.browsing = false;
      renderPersonalSection();
      break;
    case "find-another":
      personalUI.browsing = true;
      personalUI.requestOpen = false;
      personalUI.selectedEntryId = null;
      renderPersonalSection();
      break;
    case "choose-back":
      personalUI.selectedEntryId = null;
      // A single authorized player would otherwise send Back straight to itself.
      personalUI.browsing = match.roster.filter((entry) =>
        hasApprovedEntryClaim(currentAccount(), match.code, entry.entryId)).length < 2;
      personalUI.requestOpen = false;
      renderPersonalSection();
      break;
    case "claim-submit":
      handleClaimSubmit(target.dataset.relation === "self" ? "self" : "parent");
      break;
    case "claim-check":
      handleClaimRetry(target.dataset.claimId);
      break;
    case "claim-retry":
      handleClaimRetry(target.dataset.claimId);
      break;
    case "claim-withdraw":
      handleWithdrawClaim(target.dataset.claimId);
      break;
    case "claim-pick-entry":
      handleClaimPickEntry(target.dataset.claimId, target.dataset.entryId);
      break;
    case "claim-reclaim":
      handleClaimReclaim();
      break;
    case "release-claim":
      handleReleaseClaim();
      break;
    case "trial-play":
      handlePlayPersonalClip(target.dataset.clipId);
      break;
    case "trial-confirm":
      handleTrialConfirm();
      break;
    case "trial-report":
      handleTrialReport();
      break;
    case "trial-undo":
      handleTrialUndo();
      break;
    case "play-personal":
      handlePlayPersonalClip(target.dataset.clipId);
      break;
    case "request-open":
      personalUI.requestOpen = true;
      renderPersonalSection();
      $("#claimReqName")?.focus();
      break;
    case "request-cancel":
      personalUI.requestOpen = false;
      renderPersonalSection();
      break;
    case "request-back":
      personalUI.requestClaimId = null;
      personalUI.requestOpen = false;
      renderPersonalSection();
      break;
    default:
      break;
  }
}


/* ── Recap progress: upload / processing / ready / none / failed ── */

function renderRecapProgress() {
  const block = $("#recapProgress");
  const content = $("#recapContent");
  const pill = $("#recapReadyPill");
  if (!block) return;
  const media = match.media || { state: "ready", percent: 100 };
  const ready = media.state === "ready";
  if (block) block.hidden = ready;
  if (content) content.hidden = !ready;

  if (pill) {
    let text = "Ready to watch";
    if (media.state === "processing") text = `Processing · ${media.percent || 0}%`;
    else if (media.state === "uploading") text = `Uploading · ${media.percent || 0}%`;
    else if (media.state === "none") text = "No recording";
    else if (media.state === "failed") text = "Processing failed";
    pill.innerHTML = `<span class="dot"></span> ${escapeHTML(text)}`;
  }

  if (ready) {
    const analysis = $("#analysisCard");
    if (analysis) analysis.hidden = !match.analysis;
    const clipHead = $("#clipSectionHead");
    if (clipHead) clipHead.hidden = !match.clips.length;
    const clipList = $("#clipList");
    if (clipList) clipList.hidden = !match.clips.length;
    const feature = $(".feature-video");
    if (feature) feature.hidden = !match.clips.length && !match.analysis;
    const saveBtn = $("#saveRecapBtn");
    if (saveBtn) {
      const canSave = Boolean(match.downloadAllowed) && ready;
      saveBtn.hidden = !canSave;
      if (canSave) saveBtn.setAttribute("download", `${slug(match.home) || "home"}-vs-${slug(match.away) || "away"}-recap.mp4`);
    }
    block.innerHTML = "";
    return;
  }

  const percent = Math.max(0, Math.min(100, Number(media.percent) || 0));
  const copy = {
    uploading: ["Uploading match video…", "The footage is on its way to the cloud. This link updates by itself once the upload finishes."],
    processing: ["Processing your match…", "The full match, highlights and stats arrive here when processing finishes. You can come back to this same link."],
    none: ["No recording for this match", "There’s no match video to show for this game. The final score stays on this page."],
    failed: ["We couldn’t process this match video", "The recording failed to process. Ask the match organiser to check it, or try again later."]
  }[media.state] || ["Recap in progress", "This match video isn’t ready yet."];

  block.innerHTML = `
    <div class="recap-progress-card">
      <div class="overline">Match video</div>
      <h3>${escapeHTML(copy[0])}</h3>
      <p class="recap-progress-copy">${escapeHTML(copy[1])}</p>
      ${media.state === "uploading" || media.state === "processing" ? `<div class="order-progress" aria-hidden="true"><span style="width:${percent}%"></span></div><div class="order-line"><span>${percent}%</span><span>Updates in the background</span></div>` : ""}
      ${media.state === "failed" ? `<button class="btn-ghost" type="button" data-action="reload-page">Try again</button>` : ""}
    </div>`;

  ["#analysisCard", "#clipSectionHead", "#clipList", ".feature-video"].forEach((selector) => {
    const node = $(selector);
    if (node) node.hidden = true;
  });
  const saveBtn = $("#saveRecapBtn");
  if (saveBtn) saveBtn.hidden = true;
}

/* ── Team page (/team/<teamID>/) ─────────────────────────── */

function teamRoleFor(teamId, accountId) {
  if (!accountId) return null;
  return TEAM_ROLES.find((role) => role.teamId === teamId && role.accountId === accountId
    && role.status === "active" && (!role.expiresAt || Date.parse(role.expiresAt) > Date.now())) || null;
}

function teamAccessState(teamId) {
  const account = currentAccount();
  if (!account) return { allowed: false, reason: "signed_out", role: null, account: null };
  const record = teamRoleFor(teamId, account.accountId);
  if (!record) return { allowed: false, reason: "no_access", role: null, account };
  return {
    allowed: true,
    role: record.role,
    record,
    account,
    canManage: record.role === "owner" || record.role === "manager",
    canViewRoster: record.role !== "viewer"
  };
}

function teamSettingsFor(teamId) {
  const access = teamAccessState(teamId);
  if (!access.allowed || !access.canManage) return null;
  const key = `${access.account.accountId}|${teamId}`;
  if (!isRecord(personal.teamSettings[key])) personal.teamSettings[key] = { autoShare: false, hidden: [] };
  if (!Array.isArray(personal.teamSettings[key].hidden)) personal.teamSettings[key].hidden = [];
  return personal.teamSettings[key];
}

/* Latest status per team + game + publication kind. Two published rows for
   the same item still produce one entry; a later withdrawn row wins. */
function publicationViewFor(teamId) {
  const latest = {};
  PUBLICATIONS.forEach((record) => {
    if (record.teamId !== teamId) return;
    const key = `${record.gameId}|${record.kind}`;
    if (!latest[key] || String(record.at || "") >= String(latest[key].at || "")) latest[key] = record;
  });
  const byGame = {};
  Object.values(latest).forEach((record) => {
    if (record.status !== "published") return;
    const view = byGame[record.gameId] || { schedule: false, recording: false };
    if (record.kind === "schedule" || record.kind === "recording") view[record.kind] = true;
    byGame[record.gameId] = view;
  });
  return byGame;
}

function teamGames(teamId) {
  const access = teamAccessState(teamId);
  const empty = { settings: null, all: [], published: [], live: [], upcoming: [], cancelled: [], history: [], scheduleOnly: [], excluded: [], canManage: false };
  if (!access.allowed) return empty;
  const settings = access.canManage ? teamSettingsFor(teamId) : null;
  const hidden = settings ? settings.hidden : [];
  const publishedView = publicationViewFor(teamId);
  const published = Object.keys(publishedView).map((code) => MATCHES[code]).filter(Boolean);
  const byTime = (a, b) => String(a.sortTime || "").localeCompare(String(b.sortTime || ""));
  const visible = published.filter((game) => !hidden.includes(game.code))
    .map((game) => ({ ...game, __pub: publishedView[game.code] }));
  return {
    settings,
    canManage: access.canManage,
    published,
    all: visible,
    live: visible.filter((game) => game.__pub.schedule && game.state === "live").sort(byTime),
    upcoming: visible.filter((game) => game.__pub.schedule && game.state === "scheduled").sort(byTime),
    cancelled: visible.filter((game) => game.__pub.schedule && game.state === "cancelled").sort(byTime),
    history: visible.filter((game) => game.__pub.recording && game.state === "final").sort((a, b) => byTime(b, a)),
    scheduleOnly: visible.filter((game) => game.__pub.schedule && !game.__pub.recording && game.state === "final").sort((a, b) => byTime(b, a)),
    excluded: published.filter((game) => hidden.includes(game.code))
  };
}

function teamLiveCard(game) {
  if (!activeContentGrant(game.code, "live")) {
    return `<div class="team-game">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <span class="team-game-foot">Live video isn’t shared with this account.
        <button type="button" class="text-btn" data-action="switch-account">Switch account</button>
      </span>
    </div>`;
  }
  const down = game.stream === "down";
  const pill = down
    ? `<span class="team-pill is-warn"><span class="pulse-dot"></span> Reconnecting</span>`
    : `<span class="team-pill is-live"><span class="pulse-dot"></span> LIVE</span>`;
  return `
    <a class="team-game is-live" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top">${pill}<span class="team-game-date">${escapeHTML(game.dateShort || "")}</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <div class="team-game-score">${escapeHTML(String(game.homeScore))} – ${escapeHTML(String(game.awayScore))} <span>· ${escapeHTML(String(game.liveMinute))}′</span></div>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>${down ? "Check stream →" : "Watch live →"}</span></span>
    </a>`;
}

function teamUpcomingCard(game) {
  const moved = game.rescheduled
    ? `<span class="team-game-note"><svg class="ico"><use href="#i-clock"></use></svg> Rescheduled — was ${escapeHTML(game.rescheduled.from)}</span>`
    : "";
  return `
    <a class="team-game" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">Schedule shared</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>View match →</span></span>
      ${moved}
    </a>`;
}

function teamHistoryCard(game) {
  const media = game.media || { state: "ready" };
  const stateText = media.state === "ready"
    ? "Watch highlights →"
    : media.state === "processing" || media.state === "uploading"
      ? `Processing · ${media.percent || 0}%`
      : media.state === "failed" ? "Processing failed" : "No recording";
  const chip = media.state === "ready" ? "Final · Recording shared" : "Final · Recording listed";
  return `
    <a class="team-game is-history" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">${chip}</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <div class="team-game-score">${escapeHTML(String(game.homeScore))} – ${escapeHTML(String(game.awayScore))}</div>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>${stateText}</span></span>
    </a>`;
}

function teamScheduleOnlyCard(game) {
  return `
    <div class="team-game is-history">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">Recording not shared</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <div class="team-game-score">${escapeHTML(String(game.homeScore))} – ${escapeHTML(String(game.awayScore))}</div>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>No recording permission for this team</span></span>
    </div>`;
}

function teamSectionHTML(title, count, cards) {
  if (!cards.length) return "";
  return `
    <section class="team-section">
      <div class="team-section-head"><h3>${escapeHTML(title)}</h3><span class="team-count">${count}</span></div>
      <div class="team-games">${cards.join("")}</div>
    </section>`;
}

function teamGateHTML(access) {
  if (!access.account) {
    return `
      <div class="player-locked team-locked">
        <span class="gate-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
        <div class="overline">Private team</div>
        <h3>This team is private. Sign in with the invited account.</h3>
        <p>The team link only points to the team. Signing in rechecks whether this account has been given access.</p>
        <button class="btn-primary" type="button" data-action="signin">Sign in</button>
        <p class="fineprint">A team link is not access. Roster, schedule and recordings stay hidden until the account is authorized.</p>
      </div>`;
  }
  return `
    <div class="player-locked team-locked">
      <span class="gate-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
      <div class="overline">Private team</div>
      <h3>This team hasn’t been shared with this account.</h3>
      <p>You’re signed in as <strong>${escapeHTML(access.account.masked)}</strong>. Use the invited account to see this team’s schedule and shared recordings.</p>
      <button class="btn-primary" type="button" data-action="switch-account">Switch account</button>
      <p class="fineprint">Expired, pending and revoked invitations are not access.</p>
    </div>`;
}

function renderTeamPage() {
  if (!teamInfo) return;
  const host = $("#teamBody");
  if (!host) return;
  const hero = $("#teamHero");
  const shareButton = $("#teamShareBtn");
  const access = teamAccessState(teamInfo.id);

  /* Authorization is decided before any team name, venue, schedule, roster
     or share metadata is rendered. */
  if (!access.allowed) {
    if (hero) hero.hidden = true;
    if (shareButton) shareButton.hidden = true;
    const crest = $("#teamCrest");
    if (crest) crest.textContent = "";
    const name = $("#teamName");
    if (name) name.textContent = "";
    const meta = $("#teamMeta");
    if (meta) meta.textContent = "";
    host.innerHTML = teamGateHTML(access);
    syncMeta();
    return;
  }

  if (hero) hero.hidden = false;
  if (shareButton) shareButton.hidden = false;
  const crest = $("#teamCrest");
  if (crest) {
    crest.textContent = teamInfo.initials || initials(teamInfo.name);
    crest.style.color = teamInfo.accent || "var(--accent)";
    crest.style.background = hexToRgba(teamInfo.accent || "#b8f44c", 0.14);
    crest.style.borderColor = hexToRgba(teamInfo.accent || "#b8f44c", 0.3);
  }
  const name = $("#teamName");
  if (name) name.innerHTML = `${escapeHTML(teamInfo.name)} <span class="team-code">#${escapeHTML(teamInfo.shortCode || "")}</span>`;
  const meta = $("#teamMeta");
  if (meta) meta.textContent = [teamInfo.sport, teamInfo.league, teamInfo.venue].filter(Boolean).join(" · ");

  const bucket = teamGames(teamInfo.id);
  const roleLabel = access.role.charAt(0).toUpperCase() + access.role.slice(1);
  let html = access.canManage
    ? `<div class="team-access-line"><span class="team-role-chip">${escapeHTML(roleLabel)}</span></div>` : "";
  html += teamSectionHTML("Live now", `${bucket.live.length} match${bucket.live.length === 1 ? "" : "es"}`, bucket.live.map(teamLiveCard));
  html += teamSectionHTML("Upcoming", `${bucket.upcoming.length} match${bucket.upcoming.length === 1 ? "" : "es"}`, bucket.upcoming.map(teamUpcomingCard));
  if (bucket.cancelled.length) {
    html += teamSectionHTML("Cancelled", String(bucket.cancelled.length), bucket.cancelled.map((game) => `
      <div class="team-game is-cancelled">
        <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">Cancelled</span></div>
        <strong class="team-game-title">${escapeHTML(game.title)}</strong>
        <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>Check-in closed</span></span>
      </div>`));
  }
  html += teamSectionHTML("Past games · shared recording", `${bucket.history.length} match${bucket.history.length === 1 ? "" : "es"}`, bucket.history.map(teamHistoryCard));
  html += teamSectionHTML("Past games · schedule only", `${bucket.scheduleOnly.length} match${bucket.scheduleOnly.length === 1 ? "" : "es"}`, bucket.scheduleOnly.map(teamScheduleOnlyCard));

  if (!bucket.live.length && !bucket.upcoming.length && !bucket.cancelled.length && !bucket.history.length && !bucket.scheduleOnly.length) {
    html += `<div class="team-empty"><span class="unavailable-icon"><svg class="ico"><use href="#i-link"></use></svg></span><h3>Nothing has been shared with this team yet</h3><p>This team has access to the page, but no schedule or recording has been published to it.</p></div>`;
  }

  if (access.canManage && bucket.settings) {
    const settings = bucket.settings;
    const published = bucket.published;
    html += `
      <details class="team-settings" id="teamManage">
        <summary><span>Owner / Manager controls</span><span class="team-settings-hint">mock · ${escapeHTML(roleLabel)} only</span></summary>
        <div class="team-settings-body">
          <p class="team-settings-note"><strong>Mock preference.</strong> Saved for this account and this team only. It doesn’t change the shared publication state or another account’s view.</p>
          <label class="team-toggle">
            <input type="checkbox" id="teamAutoShare" ${settings.autoShare ? "checked" : ""}>
            <span><strong>Auto-share preference for new ${escapeHTML(teamInfo.name)} recordings</strong><small>Off by default. In this mock it is only a per-account preference; no match is published automatically and no older game is backfilled.</small></span>
          </label>
          <p class="team-settings-note">${settings.autoShare ? "On for this account and team in the mock — no automatic publishing is performed." : "Off — recordings are shared one match at a time."}</p>
          ${published.length ? `
            <div class="team-share-list">
              <p class="overline">Hide from this account’s mock team view</p>
              ${published.map((game) => `
                <label class="team-share-row">
                  <input type="checkbox" data-share-toggle="${escapeHTML(game.code)}" ${settings.hidden.includes(game.code) ? "" : "checked"}>
                  <span>${escapeHTML(game.title)} <small>${escapeHTML(game.dateShort || "")}</small></span>
                </label>`).join("")}
            </div>
            <p class="fineprint">This local view control doesn’t revoke a shared link or change what other accounts see.</p>` : ""}
          ${bucket.excluded.length ? `<p class="team-settings-note">Hidden in this mock view: ${bucket.excluded.map((game) => escapeHTML(game.title)).join(", ")}. Restore with the checkbox above.</p>` : ""}
        </div>
      </details>`;
  }

  if (access.canViewRoster) {
    const roster = (TEAM_ROSTERS[teamInfo.id] || []).filter((member) => member.status === "active");
    html += `
      <details class="team-roster">
        <summary>Official roster <span>visible to this team role</span></summary>
        <p>Only this team’s seeded member record is shown. There are no links to private Player pages.</p>
        ${roster.length ? `<ul class="team-player-links">${roster.map((member) => `<li><span>${escapeHTML(member.name)}${member.number ? ` #${escapeHTML(member.number)}` : ""}${member.position ? ` · ${escapeHTML(member.position)}` : ""}</span></li>`).join("")}</ul>` : ""}
      </details>`;
  }

  html += `
    <div class="page-foot">
      <span class="page-foot-brand"><svg class="ico"><use href="#i-link"></use></svg> XbotGo UniLink</span>
      <span>Team link · access is checked for this account</span>
    </div>`;

  host.innerHTML = html;
  syncMeta();
}

function onTeamBodyChange(event) {
  /* Recheck the target team and the current Owner/Manager role on every
     change. A tampered checkbox or a switched account is refused. */
  const access = teamAccessState(teamInfo.id);
  if (!access.allowed || !access.canManage) {
    renderTeamPage();
    return;
  }
  const settings = teamSettingsFor(teamInfo.id);
  if (!settings) { renderTeamPage(); return; }

  const toggle = event.target.closest("[data-share-toggle]");
  if (toggle) {
    const code = toggle.dataset.shareToggle;
    if (!publicationViewFor(teamInfo.id)[code]) { renderTeamPage(); return; }
    if (toggle.checked) settings.hidden = settings.hidden.filter((item) => item !== code);
    else if (!settings.hidden.includes(code)) settings.hidden.push(code);
    savePersonal();
    showToast(toggle.checked ? "Shown again in this account’s mock view" : "Hidden in this account’s mock view");
    renderTeamPage();
    return;
  }
  if (event.target.id === "teamAutoShare") {
    settings.autoShare = event.target.checked;
    savePersonal();
    renderTeamPage();
    showToast(settings.autoShare ? "Mock preference on for this account" : "Auto-share preference off");
  }
}

function onTeamBodyClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  if (target.dataset.action === "signin") openAccountDialog();
  if (target.dataset.action === "switch-account") switchAccount();
}

/* ── Player page (/player/<playerID>/) — retired ─────────── */

function renderPlayerPage() {
  const host = $("#playerBody");
  if (!host) return;
  const hero = $(".view-player .player-hero");
  if (hero) hero.hidden = true;
  host.innerHTML = `
    <div class="player-locked">
      <span class="gate-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
      <div class="overline">Player portfolio</div>
      <h3>Player profiles aren’t available on UniLink</h3>
      <p>For privacy, this historical Player link no longer shows a name, timeline, Spotlight, clips or a purchase option. A claim or guardian relationship doesn’t open a whole profile here.</p>
      <p>Open the XbotGo app and sign in to view only the player content you’re allowed to manage.</p>
      <p class="fineprint">The link still locates the object, but it never grants access or reveals whether a player exists.</p>
    </div>
    <div class="page-foot"><span class="page-foot-brand"><svg class="ico"><use href="#i-link"></use></svg> XbotGo UniLink</span><span>Player portfolio · in the app</span></div>`;
  document.title = "Player · XbotGo UniLink";
  syncMeta();
}

function onPlayerClick() {
  /* Historical Player pages have no interactive player actions. */
}

/* ── Events & wiring ─────────────────────────────────────── */

function wireEvents() {
  $$(".stage-step").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.stageTab !== currentStage) setStage(button.dataset.stageTab);
    });
  });

  $("#rosterList")?.addEventListener("click", (event) => {
    const row = event.target.closest(".player-row");
    if (!row) return;
    selectRosterPlayer(row.dataset.entryId);
  });

  $("#addPlayerBtn")?.addEventListener("click", openNewPlayerForm);
  $("#cancelAddBtn")?.addEventListener("click", handleCancelAdd);
  $("#changePlayerBtn")?.addEventListener("click", returnToNewPlayerMode);

  $("#newPlayerForm")?.addEventListener("submit", handleCheckinSubmit);
  $("#newPlayerForm")?.addEventListener("input", () => { checkinLockUntil = 0; });

  $("#newPlayerName")?.addEventListener("input", () => setFieldError($("#newPlayerName"), $("#nameError"), ""));
  $("#newPlayerNumber")?.addEventListener("input", () => setFieldError($("#newPlayerNumber"), $("#numberError"), ""));
  $("#contactInput")?.addEventListener("input", clearContactError);
  $("#consentCheck")?.addEventListener("change", () => setFieldError($("#consentCheck"), $("#consentError"), ""));

  $("#receiptChangeContact")?.addEventListener("click", () => {
    const card = $("#checkinReceipt");
    if (card?.dataset.receiptId) startContactUpdate(card.dataset.receiptId);
  });
  $("#receiptAddAnother")?.addEventListener("click", openNewPlayerForm);

  $("#checkinEntryBtn")?.addEventListener("click", openCheckinSheet);
  $("#checkinSheetClose")?.addEventListener("click", closeCheckinSheet);

  $("#otpForm")?.addEventListener("submit", handleOtpSubmit);
  $("#otpResendBtn")?.addEventListener("click", handleOtpResend);
  $("#otpChangeBtn")?.addEventListener("click", handleOtpChangeContact);
  $("#otpContact")?.addEventListener("input", clearOtpContactError);
  $("#otpCode")?.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
    clearOtpCodeError();
  });

  $("#recapSignOut")?.addEventListener("click", signOutAccount);
  $("#recapSwitchAccount")?.addEventListener("click", switchAccount);
  $("#noAccessSignOut")?.addEventListener("click", signOutAccount);
  $("#noAccessSwitch")?.addEventListener("click", switchAccount);
  $("#myGameOnlySignOut")?.addEventListener("click", signOutAccount);
  $("#myGameOnlySwitch")?.addEventListener("click", switchAccount);

  $("#accountChip")?.addEventListener("click", openAccountDialog);
  $("#accountDialogClose")?.addEventListener("click", closeAccountDialog);
  $("#accountDialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeAccountDialog();
  });
  $("#accountDialog")?.addEventListener("close", () => { accountOtp = null; });
  $("#accountDialogBody")?.addEventListener("click", onAccountDialogClick);

  $("#liveStateBtn")?.addEventListener("click", handleLiveStateButton);
  $("#personalSection")?.addEventListener("click", onPersonalClick);
  $("#personalSection")?.addEventListener("submit", (event) => {
    if (event.target && event.target.id === "claimRequestForm") handleRequestSubmit(event);
  });
  $("#personalOnlySection")?.addEventListener("click", onPersonalClick);
  $("#personalOnlySection")?.addEventListener("submit", (event) => {
    if (event.target && event.target.id === "claimRequestForm") handleRequestSubmit(event);
  });

  document.addEventListener("click", (event) => {
    const gdTabButton = event.target.closest("[data-gd-tab]");
    if (gdTabButton) { gdSetTab(gdTabButton.dataset.gdTab); return; }
    const playbackMode = event.target.closest("[data-replay-mode]");
    if (playbackMode) { gdSetPlayback(playbackMode.dataset.replayMode); return; }
    const highlightChip = event.target.closest("[data-gd-hl]");
    if (highlightChip) { gdHighlightFilter = highlightChip.dataset.gdHl; gdRenderHighlights(); return; }
    const momentChip = event.target.closest("[data-gd-moment]");
    if (momentChip) { gdMomentFilter = momentChip.dataset.gdMoment; gdRenderMoments(); return; }
    if (event.target.closest("#gdFindHighlights")) { gdOpenMyHighlights(); return; }
    if (event.target.closest("#gdAskAgent")) { showToast("Ask Agent is available in the XbotGo app."); return; }
    if (event.target.closest("#gdGoPro")) { showToast("ProSoccer SP is available in the XbotGo app."); return; }
  });
  $("#playerBody")?.addEventListener("click", onPlayerClick);
  $("#teamBody")?.addEventListener("change", onTeamBodyChange);
  $("#teamBody")?.addEventListener("click", onTeamBodyClick);
  $("#unavailableRetry")?.addEventListener("click", () => window.location.reload());

  document.addEventListener("click", (event) => {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) copyUniLink();

    const clipButton = event.target.closest("[data-clip-title]");
    if (clipButton) openClip(clipButton.dataset.clipTitle, clipButton.dataset.clipMeta);

    const demo = event.target.closest("[data-demo-account]");
    if (demo) {
      const input = $("#otpContact");
      if (input) {
        input.value = demo.dataset.demoAccount;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
    }

    const reloadButton = event.target.closest('[data-action="reload-page"]');
    if (reloadButton) window.location.reload();

  });

  /* A recap download is checked again against this account, this game and
     the explicit download permission. It is not implied by a personal unlock. */
  $("#saveRecapBtn")?.addEventListener("click", (event) => {
    const account = currentAccount();
    if (!account || !match || !match.downloadAllowed || !hasRecapAccess(match, account)) {
      event.preventDefault();
      showToast("This download isn’t available to this account");
    }
  });

  $("#livePlayToggle")?.addEventListener("click", toggleLivePlayback);
  $("#liveVideo")?.addEventListener("click", () => {
    if (currentStage === "live") toggleLivePlayback();
  });

  const liveVideo = $("#liveVideo");
  if (liveVideo) {
    ["play", "pause", "ended"].forEach((name) => liveVideo.addEventListener(name, syncLiveState));
    liveVideo.addEventListener("loadeddata", syncLiveState);
  }

  $("#dialogClose")?.addEventListener("click", closeClip);
  $("#clipDialog")?.addEventListener("click", (event) => {
    if (event.target === $("#clipDialog")) closeClip();
  });
  $("#clipDialog")?.addEventListener("close", () => $("#dialogVideo")?.pause());

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if ($("#clipDialog")?.open) closeClip();
      if ($("#accountDialog")?.open) closeAccountDialog();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!isDemoChrome) return;
    const tag = (event.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea" || event.target?.isContentEditable) return;
    const byKey = { "1": "checkin", "2": "live", "3": "postgame" };
    if (byKey[event.key] && byKey[event.key] !== currentStage) {
      event.preventDefault();
      setStage(byKey[event.key]);
      showToast(`Stage: ${STAGE_LABELS[byKey[event.key]]}`);
    }
  });

  /* Returning to the tab re-reads shared state, including another tab's sign
     out or a session that expired while hidden. */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    loadPersonal();
    enforceSessionExpiry();
    afterAccountChange();
    scheduleSessionExpiry();
    if (view === "game" && match) {
      if (!params.get("stage") && currentStage !== "postgame") {
        const nextStage = defaultStageFor(match);
        if (nextStage !== currentStage) setStage(nextStage);
      }
      renderLiveState();
      syncLiveState();
    }
  });

  /* Multi-tab sign-out / switch: the other tab's write is a session boundary
     here too, so clear the previous account's open media and secret views. */
  window.addEventListener("storage", (event) => {
    if (event.key !== PERSONAL_KEY) return;
    const before = currentAccount() ? currentAccount().accountId : "guest";
    loadPersonal();
    const after = currentAccount() ? currentAccount().accountId : "guest";
    if (before !== after) showToast("Account changed in another tab — this view was reset");
    afterAccountChange();
    scheduleSessionExpiry();
  });
}

function onAccountDialogClick(event) {
  const fill = event.target.closest("[data-account-fill]");
  if (fill) {
    const input = $("#accountContact");
    if (input) {
      input.value = fill.dataset.accountFill;
      input.focus();
      setFieldError(input, $("#accountContactError"), "");
    }
    return;
  }
  const actionNode = event.target.closest("[data-account-action]");
  if (!actionNode) return;
  const action = actionNode.dataset.accountAction;
  if (action === "switch") {
    switchAccount();
  } else if (action === "signout") {
    closeAccountDialog();
    signOutAccount();
  } else if (action === "resend") {
    if (accountOtp) {
      accountOtp.code = generateOtpCode();
      accountOtp.expiresAt = Date.now() + 5 * 60 * 1000;
      renderAccountDialog();
      showToast("New code sent");
    }
  } else if (action === "change") {
    accountOtp = null;
    renderAccountDialog();
  }
}

/* ── Account dialog + shared account helpers ─────────────── */

function openAccountDialog() {
  const dialog = $("#accountDialog");
  if (!dialog) return;
  renderAccountDialog();
  if (dialog.open) return;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeAccountDialog() {
  const dialog = $("#accountDialog");
  if (!dialog) return;
  accountOtp = null;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function renderAccountDialog() {
  const host = $("#accountDialogBody");
  if (!host) return;
  const account = currentAccount();

  if (account) {
    host.innerHTML = `
      <p class="account-signed">Signed in as <strong>${escapeHTML(account.masked)}</strong></p>
      <p class="account-note">A local mock account on this browser. /game/, /team/ and /player/ share it.</p>
      <div class="account-actions">
        <button class="btn-primary" type="button" data-account-action="switch">Switch account</button>
        <button class="text-btn" type="button" data-account-action="signout">Sign out</button>
      </div>`;
    return;
  }

  if (accountOtp) {
    host.innerHTML = `
      <form id="accountForm" novalidate>
        <p class="account-sent">Code sent to <strong>${escapeHTML(accountOtp.masked)}</strong></p>
        <div class="mock-code" role="note">
          <p class="mock-code-line">Mock code: <strong>${escapeHTML(accountOtp.code)}</strong></p>
          <p class="mock-code-note">Demo only — no real message is sent.</p>
        </div>
        <label class="field" for="accountCode"><span>6-digit code</span>
          <input id="accountCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••">
        </label>
        <p class="field-error" id="accountCodeError" role="alert" hidden></p>
        <button class="btn-primary" type="submit">Verify code</button>
        <div class="otp-links">
          <button class="text-btn" type="button" data-account-action="resend">Resend</button>
          <span aria-hidden="true">·</span>
          <button class="text-btn" type="button" data-account-action="change">Change contact</button>
        </div>
      </form>`;
  } else {
    host.innerHTML = `
      <p class="account-note">Sign in with the account that has access to this game or team.</p>
      <form id="accountForm" novalidate>
        <label class="field" for="accountContact"><span>Email or phone</span>
          <input id="accountContact" name="accountContact" type="text" inputmode="email" autocomplete="email" placeholder="name@email.com or +1 415 555 0192">
        </label>
        <p class="field-error" id="accountContactError" role="alert" hidden></p>
        <button class="btn-primary" type="submit">Send code</button>
      </form>
      <div class="demo-accounts-box" ${isDemoChrome ? "" : "hidden"}>
        <p class="overline">Demo accounts</p>
        ${DEMO_ACCOUNTS.map((item) => `<button class="text-btn" type="button" data-account-fill="${escapeHTML(item.contact)}">${escapeHTML(item.contact)} <span>· ${escapeHTML(item.label)}</span></button>`).join("")}
      </div>`;
  }

  const form = $("#accountForm");
  if (form) form.addEventListener("submit", handleAccountOtpSubmit);
  const codeInput = $("#accountCode");
  if (codeInput) {
    codeInput.addEventListener("input", (event) => {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
      setFieldError(codeInput, $("#accountCodeError"), "");
    });
  }
}

function handleAccountOtpSubmit(event) {
  event.preventDefault();
  if (currentAccount()) return;

  if (accountOtp) {
    const input = $("#accountCode");
    const entered = String(input?.value || "").replace(/\D/g, "");
    if (entered.length !== 6) {
      setFieldError(input, $("#accountCodeError"), "Enter the 6-digit code.");
      input?.focus();
      return;
    }
    if (accountOtp.expiresAt && Date.now() > accountOtp.expiresAt) {
      setFieldError(input, $("#accountCodeError"), "This code has expired. Tap Resend for a new one.");
      return;
    }
    if (entered !== accountOtp.code) {
      setFieldError(input, $("#accountCodeError"), "That code isn’t right. Use the mock code shown above.");
      input?.focus();
      input?.select?.();
      return;
    }
    personal.session = createMockSession(accountOtp.contact, accountOtp.channel, accountOtp.masked);
    savePersonal();
    accountOtp = null;
    closeAccountDialog();
    afterAccountChange();
    showToast("Verified — signed in");
    return;
  }

  const input = $("#accountContact");
  const contact = parseContact(input?.value || "", { empty: "Enter your email or phone to get a code." });
  if (!contact.ok) {
    setFieldError(input, $("#accountContactError"), contact.error);
    input?.focus();
    return;
  }
  accountOtp = { channel: contact.channel, contact: contact.value, masked: contact.masked, code: generateOtpCode(), expiresAt: Date.now() + 5 * 60 * 1000 };
  renderAccountDialog();
}

function accountViewKey() {
  const account = currentAccount();
  return account ? account.accountId : "guest";
}

function resetAccountScopedView() {
  closeClip();
  personalUI = { selectedEntryId: null, requestOpen: false, requestClaimId: null, browsing: false };
  accountOtp = null;
  pendingOtp = null;
  otpSendLockUntil = 0;
  streamRetry = {};
  resetOtpGate();
  clearPrivateCheckinView();
}

function enforceSessionExpiry() {
  const session = personal.session;
  if (!session) return false;
  if (session.expiresAt && Date.now() > session.expiresAt) {
    personal.session = null;
    savePersonal();
    return true;
  }
  return false;
}

function scheduleSessionExpiry() {
  window.clearTimeout(sessionExpiryTimer);
  const session = personal.session;
  if (!session || !session.expiresAt) return;
  const delay = session.expiresAt - Date.now();
  if (delay <= 0) {
    if (enforceSessionExpiry()) afterAccountChange();
    return;
  }
  sessionExpiryTimer = window.setTimeout(() => {
    if (!personal.session) return;
    if (!enforceSessionExpiry()) { scheduleSessionExpiry(); return; }
    afterAccountChange();
    showToast("Session expired — sign in again");
  }, Math.min(delay, 2147483647));
}

function afterAccountChange() {
  const key = accountViewKey();
  if (key !== lastRenderedAccountId) {
    /* A new login, sign-out, expiry, switch or another tab's session change:
       bump the epoch so deferred clip callbacks from the old account abort. */
    sessionEpoch += 1;
    resetAccountScopedView();
    lastRenderedAccountId = key;
  }
  renderRecipientHead();
  if (view === "game" && match && !linkUnavailable) {
    applyRecapAuth();
    renderLiveState();
    syncLiveState();
    applyCheckinStageState();
    renderOtpStep(false);
  } else if (view === "team") {
    renderTeamPage();
  } else if (view === "player") {
    renderPlayerPage();
  }
  syncMeta();
  if ($("#accountDialog")?.open) renderAccountDialog();
  if (view === "game" && match && !linkUnavailable && params.get("clip")) openClipFromQuery();
}


/* The on-screen check-in receipt belongs to the previous account once the
   session changes. Stored receipts stay for the entry count; only this view's
   pointer and form selection are cleared. */
function clearPrivateCheckinView() {
  if (typeof state === "undefined" || !state || !storageKey) return;
  if (state.lastReceiptId) {
    state.lastReceiptId = null;
    saveState();
  }
  formMode = "new";
  formEntryId = null;
  formReceiptId = null;
  checkinSheetOpen = false;
  const form = $("#newPlayerForm");
  if (form) { form.hidden = true; form.reset(); }
  clearCheckinErrors();
  renderReceipt();
  if (view === "game" && match) {
    syncCheckinForm();
    applyCheckinStageState();
  }
}

function switchAccount() {
  personal.session = null;
  savePersonal();
  accountOtp = null;
  afterAccountChange();
  openAccountDialog();
  showToast("Signed out — sign in with another account");
}

function signOutAccount() {
  personal.session = null;
  savePersonal();
  accountOtp = null;
  afterAccountChange();
  showToast("Signed out");
}

function renderRecipientHead() {
  const head = $("#recipientHead");
  if (!head) return;
  head.hidden = isDemoChrome || linkUnavailable;
  const chip = $("#accountChip");
  if (!chip) return;
  const account = currentAccount();
  chip.textContent = account ? `${account.masked} · Switch` : "Sign in";
  chip.setAttribute("aria-label", account ? "Account — switch account" : "Sign in");
}

function renderDemoAccounts() {
  const node = $("#demoAccounts");
  if (!node) return;
  if (!isDemoChrome) { node.hidden = true; return; }
  const primary = DEMO_ACCOUNTS.filter((item) => item.primary);
  const list = primary.length ? primary : DEMO_ACCOUNTS.slice(0, 3);
  node.innerHTML = "Mock fixture accounts: " + list.map((item) => `<button class="text-btn inline-link" type="button" data-demo-account="${escapeHTML(item.contact)}">${escapeHTML(item.contact)}</button><span> (${escapeHTML(item.label)})</span>`).join(" · ") + `<span> · More in the account menu.</span>`;
}

function syncMeta() {
  const description = $('meta[name="description"]');
  const ogTitle = $('meta[property="og:title"]');
  const ogDescription = $('meta[property="og:description"]');
  const ogImage = $('meta[property="og:image"]');
  const set = (node, value) => { if (node) node.setAttribute("content", value); };
  const genericLogo = new URL("assets/xbotgo-logo.png", document.baseURI).href;

  if (view === "game" && match) {
    set(description, `${match.title} · ${match.dateShort} · XbotGo UniLink — check in, live and match recap.`);
    set(ogTitle, `${match.title} · XbotGo UniLink`);
    set(ogDescription, "One link for check-in, live and match recap.");
    set(ogImage, genericLogo);
    if (routeKind !== "home") document.title = `${match.title} · XbotGo UniLink`;
  } else if (view === "team" && teamInfo) {
    const access = teamAccessState(teamInfo.id);
    if (!access.allowed) {
      /* No team name, venue, short code or private media in a denied page's
         title, share summary or thumbnail. */
      set(description, "This team is private. Sign in with the invited account.");
      set(ogTitle, "Team · XbotGo UniLink");
      set(ogDescription, "This team is private. Sign in with the invited account.");
      set(ogImage, genericLogo);
      document.title = "Team · XbotGo UniLink";
      return;
    }
    set(description, `${teamInfo.name} #${teamInfo.shortCode || ""} team page on XbotGo UniLink — shared schedule and recordings.`);
    set(ogTitle, `${teamInfo.name} #${teamInfo.shortCode || ""} · Team · XbotGo UniLink`);
    set(ogDescription, "Published schedule and shared match recordings for an authorized team account.");
    set(ogImage, genericLogo);
    document.title = `${teamInfo.name} #${teamInfo.shortCode || ""} · Team · XbotGo UniLink`;
  } else if (view === "player" && playerProfile) {
    set(description, "Historical Player links don’t show a profile on UniLink. Use the XbotGo app for authorized player content.");
    set(ogTitle, "Player · XbotGo UniLink");
    set(ogDescription, "Use the XbotGo app for authorized player content.");
    set(ogImage, genericLogo);
    document.title = "Player · XbotGo UniLink";
  }
}

/* ── Check-in sheet open / close ─────────────────────────── */

function openCheckinSheet() {
  if (!checkinPolicyFor(match).open) {
    showToast("Check-in isn’t open for this match");
    return;
  }
  checkinSheetOpen = true;
  applyCheckinStageState();
  syncCheckinForm();
  const sheet = $("#checkinSheet");
  if (sheet) sheet.scrollIntoView({ behavior: "smooth", block: "start" });
  if (match.roster.length === 0 && checkinPolicyFor(match).allowNewPlayer) {
    window.setTimeout(() => {
      if (formMode === "new") openNewPlayerForm();
    }, 120);
  }
}

function closeCheckinSheet() {
  checkinSheetOpen = false;
  applyCheckinStageState();
  $("#checkinEntry")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ── Unavailable link states ─────────────────────────────── */

const UNAVAILABLE_COPY = {
  unknown: {
    title: "Link unavailable",
    text: "This link can’t be opened. Check the address you were given, or ask the match organiser for a new one.",
    note: "Links are never guessed or redirected to another match."
  },
  expired: {
    title: "This link has expired",
    text: "This match link is no longer active. Ask the match organiser to share it again.",
    note: "Expired links don’t show cached video or player details."
  },
  revoked: {
    title: "This link was withdrawn",
    text: "The organiser stopped sharing this match link. If you still need it, ask them to share it again.",
    note: "Withdrawn links keep no cached video or player details."
  },
  timeout: {
    title: "Couldn’t check this link",
    text: "The connection timed out before we could confirm the match. Try again when you’re connected.",
    note: "Trying again won’t create a new registration."
  }
};

function initUnavailable() {
  body.dataset.linkState = "unavailable";
  const copy = UNAVAILABLE_COPY[unavailableReason] || UNAVAILABLE_COPY.unknown;
  document.title = `${copy.title} · XbotGo UniLink`;
  $$("[data-stage-panel], [data-view-panel]").forEach((panel) => { panel.hidden = true; });
  const unavailable = $("#linkUnavailable");
  if (unavailable) unavailable.hidden = false;

  const title = $("#unavailableTitle");
  if (title) title.textContent = copy.title;
  const text = $("#unavailableText");
  if (text) text.textContent = copy.text;
  const note = $("#unavailableNote");
  if (note) note.textContent = copy.note;
  const retry = $("#unavailableRetry");
  if (retry) retry.hidden = unavailableReason !== "timeout";
  const head = $("#recipientHead");
  if (head) head.hidden = true;

  const demo = $("#siteHeadDemo");
  if (demo) demo.hidden = true;
}

/* ── Clip deep link: /game/<id>/?clip=<clipId> ───────────── */

function openClipFromQuery() {
  const clipId = params.get("clip");
  if (!clipId || view !== "game" || !match) return;
  const epoch = sessionEpoch;
  const accountId = currentAccount() ? currentAccount().accountId : null;
  window.setTimeout(() => {
    /* A delayed restore must not open a clip after an account change. */
    if (epoch !== sessionEpoch) return;
    if ((currentAccount() ? currentAccount().accountId : null) !== accountId) return;
    const access = clipAccessState(clipId, match.code);
    if (!access.allowed) {
      if (accountId) showToast("This clip isn’t available to this account");
      return;
    }
    handlePlayPersonalClip(clipId);
  }, 60);
}

function init() {
  prepareMatch();
  const scoreboard = $(".live-scoreboard");
  if (scoreboard) liveScoreboardTemplate = scoreboard.innerHTML;
  loadPersonal();
  enforceSessionExpiry();
  lastRenderedAccountId = accountViewKey();
  scheduleSessionExpiry();

  body.dataset.view = view;
  body.classList.toggle("is-recipient", !isDemoChrome);
  body.classList.toggle("is-demo", isDemoChrome);

  if (linkUnavailable) {
    initUnavailable();
    wireEvents();
    return;
  }

  body.dataset.linkState = "available";
  $$("[data-view-panel]").forEach((panel) => { panel.hidden = panel.dataset.viewPanel !== view; });

  if (view === "game") {
    loadState();
    applyStoredState();
    bindMatchText();
    syncCheckinForm();
    renderEvents();
    renderLiveStats();
    renderClips();
    renderInsights();
    renderStats();
    renderReceipt();
    renderOtpStep(false);
    applySportPositions();
    applyRecapAuth();
    renderRecapProgress();
  } else {
    $$("[data-stage-panel]").forEach((panel) => { panel.hidden = true; });
    if (view === "team") renderTeamPage();
    if (view === "player") renderPlayerPage();
  }

  renderRecipientHead();
  renderDemoAccounts();
  wireEvents();

  if (view === "game") {
    applyCheckinStageState();
    setStage(currentStage, false);
    syncLiveState();
  }

  syncMeta();
  openClipFromQuery();
}

init();
