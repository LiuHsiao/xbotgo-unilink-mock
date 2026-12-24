/* XbotGo UniLink — interactive mock
   Paths: /game/<gameID>/  /team/<teamID>/  /player/<playerID>/  (+ legacy /u/<linkID>/)
   ?d= and ?stage= are demo preview controls only. They never grant access. */

const UNILINK_SEED = window.UNILINK_DATA;
const MATCHES = UNILINK_SEED.MATCHES;
const TEAMS = UNILINK_SEED.TEAMS;
const PLAYERS = UNILINK_SEED.PLAYERS;
const DEMO_ACCOUNTS = UNILINK_SEED.DEMO_ACCOUNTS || [];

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
const STORAGE_PREFIX = "xbotgo-unilink-mock:v1:";
const PERSONAL_KEY = "xbotgo-unilink-mock:v2:personal";
const HIGHLIGHT_PRICE_CENTS = 499;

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
let personalUI = { selectedPlayerId: null, requestOpen: false, requestClaimId: null, browsing: false };
let accountOtp = null;
let checkinSheetOpen = false;
const orderTimers = {};

/* Local, per-link mock state. Contacts live only in this browser's localStorage
   and are never put on roster objects or rendered in full. */
let storageKey = "";
let state = createEmptyState();
let formMode = "new"; // "new" (add details) | "player" (selected roster player) | "update" (change contact)
let formPlayerId = null;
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
  result.recapAccess = "anyone";
  result.liveAccess = "public";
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
  if (typeof match.recapAccess !== "string") match.recapAccess = "anyone";
  if (typeof match.liveAccess !== "string") match.liveAccess = "public";
  if (typeof match.downloadAllowed !== "boolean") match.downloadAllowed = false;
  if (typeof match.cloudShared !== "boolean") match.cloudShared = match.state === "final";
  if (typeof match.analysis !== "boolean") match.analysis = match.media.state === "ready" && match.clips.length > 0;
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
    teamInfo = TEAMS[parsed.id] || null;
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
  // 2026-12-23 follow-up: team names on the Game page are links to that Team's
  // UniLink page (same Team ID the team link uses). They were plain text before.
  const teamLinks = [
    ["home", match.homeTeamId || (match.teamIds && match.teamIds[0])],
    ["away", match.awayTeamId || (match.teamIds && match.teamIds[1])]
  ];
  teamLinks.forEach(([key, teamId]) => {
    if (!teamId || !TEAMS[teamId]) return;
    $$(`[data-bind="${key}"]`).forEach((node) => {
      node.innerHTML = `<a class="team-link" href="team/${encodeURIComponent(teamId)}/">${escapeHTML(values[key])}</a>`;
    });
  });
  document.title = `${match.title} · XbotGo UniLink`;
}

/* ── Local mock state ─────────────────────────────────────── */

function createEmptyState() {
  return { addedPlayers: [], checkedIn: {}, registrations: {}, lastReceipt: null, session: null };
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
  if (!isRecord(raw)) return;

  if (Array.isArray(raw.addedPlayers)) {
    state.addedPlayers = raw.addedPlayers
      .filter(isRecord)
      .map((entry) => ({
        id: typeof entry.id === "string" ? entry.id : "",
        name: typeof entry.name === "string" ? entry.name.slice(0, 24) : "",
        number: typeof entry.number === "string" ? entry.number.slice(0, 3) : "",
        position: typeof entry.position === "string" ? entry.position.slice(0, 10) : "",
        accent: validAccent(entry.accent)
      }))
      .filter((entry) => entry.id && entry.name);
  }

  if (isRecord(raw.checkedIn)) {
    Object.keys(raw.checkedIn).forEach((id) => {
      if (raw.checkedIn[id]) state.checkedIn[id] = true;
    });
  }

  if (isRecord(raw.registrations)) {
    Object.keys(raw.registrations).forEach((key) => {
      const registration = raw.registrations[key];
      if (!isRecord(registration) || typeof registration.masked !== "string" || !registration.masked) return;
      state.registrations[key] = {
        playerId: typeof registration.playerId === "string" ? registration.playerId : key,
        name: typeof registration.name === "string" ? registration.name : "",
        number: typeof registration.number === "string" ? registration.number : "",
        position: typeof registration.position === "string" ? registration.position : "",
        channel: registration.channel === "phone" ? "phone" : "email",
        contact: typeof registration.contact === "string" ? registration.contact : "",
        masked: registration.masked,
        registeredAt: typeof registration.registeredAt === "string" ? registration.registeredAt : "",
        updatedAt: typeof registration.updatedAt === "string" ? registration.updatedAt : null
      };
    });
  }

  if (typeof raw.lastReceipt === "string" && state.registrations[raw.lastReceipt]) {
    state.lastReceipt = raw.lastReceipt;
  }

  if (isRecord(raw.session) && typeof raw.session.masked === "string" && raw.session.masked) {
    state.session = {
      channel: raw.session.channel === "phone" ? "phone" : "email",
      masked: raw.session.masked,
      verifiedAt: typeof raw.session.verifiedAt === "string" ? raw.session.verifiedAt : ""
    };
  }
}

function saveState() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, ...state }));
  } catch (error) {
    /* localStorage can be unavailable (private mode / file://); keep working in memory. */
  }
}


/* ── Personal mock state: account, claims, trial, orders ────
   Stored once in this browser (shared by /game/, /team/ and /player/).
   It plays the part of the "shared service" for the mock: the same account
   opening the same game on another page sees the same claim and order. */

function createEmptyPersonal() {
  return { session: null, claims: [], entitlements: {}, orders: {}, teamSettings: {} };
}

function loadPersonal() {
  personal = createEmptyPersonal();
  let raw = null;
  try {
    raw = JSON.parse(window.localStorage.getItem(PERSONAL_KEY) || "null");
  } catch (error) {
    raw = null;
  }
  if (!isRecord(raw)) return;

  if (isRecord(raw.session) && typeof raw.session.contact === "string" && raw.session.contact) {
    personal.session = {
      contact: raw.session.contact,
      channel: raw.session.channel === "phone" ? "phone" : "email",
      masked: typeof raw.session.masked === "string" ? raw.session.masked : raw.session.contact,
      verifiedAt: typeof raw.session.verifiedAt === "string" ? raw.session.verifiedAt : "",
      expiresAt: typeof raw.session.expiresAt === "number" ? raw.session.expiresAt : 0
    };
  }
  if (Array.isArray(raw.claims)) {
    personal.claims = raw.claims.filter(isRecord).map(normalizeClaim).filter(Boolean);
  }
  if (isRecord(raw.entitlements)) personal.entitlements = raw.entitlements;
  if (isRecord(raw.orders)) personal.orders = raw.orders;
  if (isRecord(raw.teamSettings)) personal.teamSettings = raw.teamSettings;
}

function savePersonal() {
  try {
    window.localStorage.setItem(PERSONAL_KEY, JSON.stringify(personal));
  } catch (error) {
    /* Keep working in memory if localStorage is unavailable. */
  }
}

function normalizeClaim(claim) {
  if (!claim || typeof claim.account !== "string" || typeof claim.gameId !== "string") return null;
  const status = ["pending", "approved", "declined", "released"].includes(claim.status) ? claim.status : "pending";
  return {
    id: typeof claim.id === "string" ? claim.id : `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    account: claim.account,
    gameId: claim.gameId,
    playerId: typeof claim.playerId === "string" ? claim.playerId : null,
    name: typeof claim.name === "string" ? claim.name : "",
    number: typeof claim.number === "string" ? claim.number : "",
    relation: claim.relation === "self" ? "self" : "parent",
    status,
    source: typeof claim.source === "string" ? claim.source : "request",
    createdAt: typeof claim.createdAt === "string" ? claim.createdAt : "",
    updatedAt: typeof claim.updatedAt === "string" ? claim.updatedAt : ""
  };
}

function currentAccount() {
  const session = personal.session;
  if (!session || !session.contact) return null;
  if (session.expiresAt && Date.now() > session.expiresAt) return null;
  return session;
}

function isSignedIn() {
  return Boolean(currentAccount());
}

function isGuardianOf(playerId, contact) {
  const profile = PLAYERS[playerId];
  return Boolean(profile && contact && Array.isArray(profile.guardianAccounts) && profile.guardianAccounts.includes(contact));
}

function hasReleasedClaim(contact, gameId, playerId) {
  return personal.claims.some((claim) => claim.account === contact && claim.gameId === gameId && claim.playerId === playerId && claim.status === "released");
}

/* A check-in contact for this player on this device, or a seeded guardian,
   counts as pre-authorization. A released claim blocks automatic re-approval. */
function isPreauthorized(gameId, playerId, contact) {
  if (!contact || !playerId) return false;
  if (hasReleasedClaim(contact, gameId, playerId)) return false;
  if (isGuardianOf(playerId, contact)) return true;
  const registration = state.registrations ? state.registrations[playerId] : null;
  return Boolean(registration && registration.contact === contact);
}

function approvedClaimsFor(contact, playerId) {
  return personal.claims.filter((claim) => claim.account === contact && claim.playerId === playerId && claim.status === "approved");
}

function hasPlayerAccess(playerId, contact) {
  if (!contact) return false;
  if (isGuardianOf(playerId, contact)) return true;
  return approvedClaimsFor(contact, playerId).length > 0;
}

function hasGameTeamAccess(game, contact) {
  if (!game || !contact) return false;
  return (game.roster || []).some((entry) => entry.playerId && hasPlayerAccess(entry.playerId, contact));
}

/* Account verification and content authorization are two separate checks. */
function hasRecapAccess(game, contact) {
  if (!game) return false;
  if (game.recapAccess === "members") return hasGameTeamAccess(game, contact);
  return true;
}

function entitlementKey(gameId, playerId, contact) {
  return `${contact}|${gameId}|${playerId}`;
}

function entitlementFor(gameId, playerId) {
  const account = currentAccount();
  if (!account) return null;
  return personal.entitlements[entitlementKey(gameId, playerId, account.contact)] || null;
}

function ensureEntitlement(gameId, playerId) {
  const account = currentAccount();
  if (!account) return null;
  const key = entitlementKey(gameId, playerId, account.contact);
  if (!personal.entitlements[key]) {
    personal.entitlements[key] = {
      trialSeen: false,
      confirmed: false,
      reported: false,
      orderId: null,
      createdAt: new Date().toISOString()
    };
  }
  return personal.entitlements[key];
}

function findPlayerById(playerId) {
  return match.roster.find((player) => player.id === playerId) || null;
}

function applyStoredState() {
  state.addedPlayers.forEach((entry) => {
    if (match.roster.some((player) => player.id === entry.id)) return;
    if (match.roster.some((player) => sameIdentity(player, entry))) return;
    match.roster.push({
      id: entry.id,
      name: entry.name,
      number: entry.number,
      position: entry.position,
      checkedIn: false,
      accent: entry.accent
    });
  });

  Object.keys(state.checkedIn).forEach((id) => {
    const player = findPlayerById(id);
    if (player) player.checkedIn = true;
  });

  let normalized = false;
  Object.keys(state.registrations).forEach((key) => {
    const registration = state.registrations[key];
    const player = findPlayerById(registration.playerId) || match.roster.find((item) => sameIdentity(item, registration));
    if (!player) return;
    player.checkedIn = true;
    state.checkedIn[player.id] = true;
    if (registration.playerId !== player.id || key !== player.id) {
      registration.playerId = player.id;
      state.registrations[player.id] = registration;
      if (key !== player.id) delete state.registrations[key];
      if (state.lastReceipt === key) state.lastReceipt = player.id;
      normalized = true;
    }
  });

  if (state.lastReceipt && !state.registrations[state.lastReceipt]) state.lastReceipt = null;
  if (normalized) saveState();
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

function updateCheckinSummary() {
  const total = match.roster.length;
  const checked = match.roster.filter((player) => player.checkedIn).length;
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
  if (!match.roster.length) {
    list.innerHTML = `
      <div class="roster-empty">
        <strong>No players yet</strong>
        <span>Add your details below to be the first to check in.</span>
      </div>`;
    updateCheckinSummary();
    return;
  }
  list.innerHTML = match.roster.map((player) => {
    const accent = validAccent(player.accent);
    const initials = player.name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
    const sub = [player.number ? `#${player.number}` : "", player.position].filter(Boolean).join(" · ");
    const isSelected = formMode === "player" && formPlayerId === player.id && !player.checkedIn;
    const status = player.checkedIn
      ? `<span class="status"><svg class="ico"><use href="#i-check"></use></svg> Checked in</span>`
      : isSelected
        ? `<span class="status"><svg class="ico"><use href="#i-arrow"></use></svg> Selected</span>`
        : `<span class="status"><svg class="ico"><use href="#i-plus"></use></svg> Check in</span>`;
    const aria = player.checkedIn
      ? `${player.name}, ${sub} — checked in`
      : isSelected
        ? `${player.name}, ${sub} — selected. Add your contact below.`
        : `${player.name}, ${sub} — not checked in. Tap to check in.`;
    return `
      <button class="player-row ${player.checkedIn ? "is-in" : "is-out"}${isSelected ? " is-selected" : ""}" type="button" data-player-id="${escapeHTML(player.id)}"
              aria-label="${escapeHTML(aria)}"${player.checkedIn ? ' aria-disabled="true"' : ""}>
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

function currentFormPlayer() {
  return formPlayerId ? findPlayerById(formPlayerId) : null;
}

function openCheckinForm() {
  const form = $("#newPlayerForm");
  const button = $("#addPlayerBtn");
  if (!form || !button) return;
  form.hidden = false;
  button.hidden = true;
}

function syncCheckinForm() {
  const form = $("#newPlayerForm");
  if (!form) return;
  if (formMode !== "new" && !currentFormPlayer()) {
    formMode = "new";
    formPlayerId = null;
  }
  const player = currentFormPlayer();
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

  if (player && formMode === "player") {
    const label = `${player.name}${player.number ? ` #${player.number}` : ""}`;
    if (overline) overline.textContent = "Player check-in";
    if (title) title.textContent = `Checking in as ${label}`;
    if (hint) {
      hint.textContent = "We’ll use this player’s roster details. Just add one contact and agree to check in.";
      hint.hidden = false;
    }
    if (submit) submit.textContent = "Agree and check in";
    if (contactInput) contactInput.placeholder = "Email or +1 555 0192";
  } else if (player && formMode === "update") {
    const label = `${player.name}${player.number ? ` #${player.number}` : ""}`;
    if (overline) overline.textContent = "Contact update";
    if (title) title.textContent = `Change contact for ${label}`;
    if (hint) {
      hint.textContent = "Your check-in stays confirmed. Enter a new contact to replace the one on file.";
      hint.hidden = false;
    }
    if (submit) submit.textContent = "Save new contact";
    if (contactInput) contactInput.placeholder = "New email or +1 555 0192";
  } else {
    if (overline) overline.textContent = "New player";
    if (title) title.textContent = "Add your details";
    if (hint) { hint.textContent = ""; hint.hidden = true; }
    if (submit) submit.textContent = "Agree and check in";
    if (contactInput) contactInput.placeholder = "Email or +1 555 0192";
  }

  renderRoster();
}

function renderReceipt() {
  const card = $("#checkinReceipt");
  if (!card) return;
  const registration = state.lastReceipt ? state.registrations[state.lastReceipt] : null;
  if (!registration) {
    card.hidden = true;
    return;
  }
  const player = findPlayerById(registration.playerId) ||
    match.roster.find((item) => sameIdentity(item, registration)) || null;
  if (!player) {
    card.hidden = true;
    return;
  }
  const label = [`${player.name}${player.number ? ` #${player.number}` : ""}`, player.position].filter(Boolean).join(" · ");
  const playerNode = $("#receiptPlayer");
  const contactNode = $("#receiptContact");
  if (playerNode) playerNode.textContent = label;
  if (contactNode) contactNode.textContent = registration.masked;
  card.dataset.playerId = player.id;
  card.hidden = false;
}

function selectRosterPlayer(playerId) {
  const player = findPlayerById(playerId);
  if (!player) return;
  if (player.checkedIn) {
    showToast(`${player.name}${player.number ? ` #${player.number}` : ""} is already checked in`);
    if (state.registrations[player.id]) {
      if (formMode !== "new") {
        formMode = "new";
        formPlayerId = null;
        clearCheckinErrors();
        syncCheckinForm();
      }
      state.lastReceipt = player.id;
      saveState();
      renderReceipt();
      window.setTimeout(() => {
        $("#checkinReceipt")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    }
    return;
  }
  formMode = "player";
  formPlayerId = playerId;
  clearCheckinErrors();
  openCheckinForm();
  syncCheckinForm();
  const form = $("#newPlayerForm");
  form?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#contactInput")?.focus({ preventScroll: true }), 240);
}

function openNewPlayerForm() {
  const form = $("#newPlayerForm");
  const button = $("#addPlayerBtn");
  if (!form || !button) return;
  formMode = "new";
  formPlayerId = null;
  clearCheckinErrors();
  form.hidden = false;
  button.hidden = true;
  syncCheckinForm();
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#newPlayerName")?.focus({ preventScroll: true }), 240);
}

function returnToNewPlayerMode() {
  formMode = "new";
  formPlayerId = null;
  clearCheckinErrors();
  syncCheckinForm();
  const form = $("#newPlayerForm");
  form?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => $("#newPlayerName")?.focus({ preventScroll: true }), 240);
}

function closeNewPlayerForm() {
  const form = $("#newPlayerForm");
  const button = $("#addPlayerBtn");
  if (!form || !button) return;
  formMode = "new";
  formPlayerId = null;
  form.reset();
  clearCheckinErrors();
  syncCheckinForm();
  form.hidden = true;
  button.hidden = false;
}

function handleCancelAdd() {
  if (formMode === "new") closeNewPlayerForm();
  else returnToNewPlayerMode();
}

function applyRegistration(player, contact, updating) {
  const now = new Date().toISOString();
  const previous = state.registrations[player.id];
  state.registrations[player.id] = {
    playerId: player.id,
    name: player.name,
    number: player.number,
    position: player.position,
    channel: contact.channel,
    contact: contact.value,
    masked: contact.masked,
    registeredAt: previous?.registeredAt || now,
    updatedAt: updating ? now : (previous?.updatedAt || null)
  };
  player.checkedIn = true;
  state.checkedIn[player.id] = true;
  state.lastReceipt = player.id;
  saveState();

  checkinLockUntil = Date.now() + 400;
  formMode = "new";
  formPlayerId = null;
  const form = $("#newPlayerForm");
  if (form) form.reset();
  clearCheckinErrors();
  syncCheckinForm();
  renderReceipt();
  window.setTimeout(() => {
    $("#checkinReceipt")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 80);
}

function handleCheckinSubmit(event) {
  event.preventDefault();
  if (Date.now() < checkinLockUntil) return;
  clearCheckinErrors();

  const mode = formMode;
  const target = currentFormPlayer();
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
    if (!target) {
      showToast("We couldn't find that registration");
      return;
    }
    applyRegistration(target, contact, true);
    showToast(`Contact updated for ${target.name}`);
    return;
  }

  if (mode === "player") {
    if (!target) {
      showToast("That player is no longer on the list");
      return;
    }
    if (target.checkedIn) {
      showToast(`${target.name}${target.number ? ` #${target.number}` : ""} is already checked in`);
      return;
    }
    applyRegistration(target, contact, false);
    showToast(`${target.name} is checked in`);
    return;
  }

  const duplicate = match.roster.find((player) => sameIdentity(player, { name: newName, number: newNumber }));
  if (duplicate) {
    /* Same name + number is only a hint: never merge two people automatically.
       Ask the visitor to pick a name from the list instead. */
    if (duplicate.checkedIn) {
      showToast(`${duplicate.name}${duplicate.number ? ` #${duplicate.number}` : ""} is already checked in`);
      const registration = state.registrations[duplicate.id];
      if (registration) {
        state.lastReceipt = duplicate.id;
        saveState();
        renderReceipt();
      }
      return;
    }
    showToast(`There’s already a ${duplicate.name}${duplicate.number ? ` #${duplicate.number}` : ""} on this list — select them if it’s you.`);
    return;
  }

  const newPlayer = {
    id: `add-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: newName,
    number: newNumber,
    position: newPosition,
    checkedIn: true,
    accent: ACCENTS[match.roster.length % ACCENTS.length]
  };
  match.roster.push(newPlayer);
  state.addedPlayers.push({
    id: newPlayer.id,
    name: newPlayer.name,
    number: newPlayer.number,
    position: newPlayer.position,
    accent: newPlayer.accent
  });
  applyRegistration(newPlayer, contact, false);
  showToast(`${newName} is checked in`);
}

function startContactUpdate(playerId) {
  const player = findPlayerById(playerId);
  const registration = player ? state.registrations[player.id] : null;
  if (!player || !registration) {
    showToast("We couldn't find that registration");
    return;
  }
  formMode = "update";
  formPlayerId = player.id;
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
    <li class="event-row is-${escapeHTML(event.type)}${event.clipId ? " is-clickable" : ""}"${event.clipId ? ` data-clip-id="${escapeHTML(event.clipId)}" role="button" tabindex="0"` : ""}>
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
    const located = event.clipId ? locateClip(event.clipId) : null;
    const clips = match.clips || [];
    const fallback = clips.length ? clips[index % clips.length] : null;
    const rawType = String(event.type || "").toLowerCase();
    return {
      ...event,
      index,
      replayCategory: gdCategoryForText(`${event.title} ${event.detail || ""}`),
      thumb: (located && located.clip && located.clip.thumb) || (fallback && fallback.thumb) || "assets/live-cover.jpg",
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
  const homeId = match.homeTeamId || (match.teamIds && match.teamIds[0]);
  const awayId = match.awayTeamId || (match.teamIds && match.teamIds[1]);
  const home = TEAMS[homeId] || {};
  const away = TEAMS[awayId] || {};

  const league = $("#gdLeague");
  if (league) league.textContent = home.league || away.league || "Match";
  const date = $("#gdDate");
  if (date) date.textContent = match.dateLabel || match.dateShort || "";

  const homeCrest = $("#gdHomeCrest");
  if (homeCrest) {
    homeCrest.textContent = (home.initials || initials(match.home) || "?").slice(0, 1);
    homeCrest.style.color = home.accent || "#e9f2e9";
    homeCrest.style.borderColor = hexToRgba(home.accent || "#ffffff", 0.55);
    homeCrest.style.background = hexToRgba(home.accent || "#ffffff", 0.1);
  }
  const awayCrest = $("#gdAwayCrest");
  if (awayCrest) {
    awayCrest.textContent = (away.initials || initials(match.away) || "?").slice(0, 1);
    awayCrest.style.color = away.accent || "#e9f2e9";
    awayCrest.style.borderColor = hexToRgba(away.accent || "#ffffff", 0.55);
    awayCrest.style.background = hexToRgba(away.accent || "#ffffff", 0.1);
  }

  const find = $("#gdFindHighlights");
  if (find) find.hidden = !match.analysis;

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
  const allowed = authed && hasRecapAccess(match, account.contact);
  const panel = $(".stage-postgame");
  if (panel) panel.dataset.recapAuth = !authed ? "guest" : allowed ? "authed" : "noaccess";

  const gate = $("#recapGate");
  const full = $("#recapFull");
  const noAccess = $("#recapNoAccess");
  if (gate) gate.hidden = authed;
  if (noAccess) noAccess.hidden = !(authed && !allowed);
  if (full) full.hidden = !(authed && allowed);

  const heroMeta = $(".stage-postgame .hero-meta");
  if (heroMeta) heroMeta.hidden = !allowed;
  const shareButton = $(".stage-postgame .recap-share");
  if (shareButton) shareButton.hidden = !allowed;

  const channel = $("#recapSessionChannel");
  if (channel) channel.textContent = authed ? account.masked : "";
  const noAccessChannel = $("#noAccessChannel");
  if (noAccessChannel) noAccessChannel.textContent = authed ? account.masked : "";

  if (allowed) {
    renderGameDetail();
    renderRecapProgress();
    renderPersonalSection();
  } else {
    const host = $("#personalSection");
    if (host) { host.hidden = true; host.innerHTML = ""; }
  }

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
  personal.session = {
    contact: pendingOtp.contact,
    channel: pendingOtp.channel,
    masked: pendingOtp.masked,
    verifiedAt: new Date().toISOString(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  };
  pendingOtp = null;
  savePersonal();
  renderOtpStep(false);
  afterAccountChange();
  $("#otpForm")?.reset();
  showToast("Verified — welcome back");
  if (hasRecapAccess(match, currentAccount().contact)) {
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
  if (formMode !== "new" || formPlayerId) {
    formMode = "new";
    formPlayerId = null;
    clearCheckinErrors();
    syncCheckinForm();
  }
  applyCheckinStageState();
}

function applyCheckinStageState() {
  const entry = $("#checkinEntry");
  const sheet = $("#checkinSheet");
  const cancelled = $("#checkinCancelled");
  const notice = $("#checkinNotice");
  if (!entry || !sheet) return;
  const isCancelled = match && match.state === "cancelled";
  if (cancelled) cancelled.hidden = !isCancelled;
  entry.hidden = isCancelled;
  if (isCancelled) sheet.hidden = true;
  else sheet.hidden = !checkinSheetOpen;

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

function isStagePreview() {
  if (!isDemoChrome) return false;
  const stageValue = new URLSearchParams(window.location.search).get("stage") || "";
  return Boolean(STAGE_ALIASES[stageValue.toLowerCase()]) || currentStage === "live";
}

function liveStreamState() {
  if (!match) return "off";
  /* ?stage= on the framed demo is a preview control: the Live preview shows
     the live layout even when the sample match is stored as finished. */
  if (isStagePreview() && currentStage === "live") return "live";
  if (match.state === "scheduled" || match.state === "cancelled") return "off";
  if (match.state === "final") return "ended";
  if (streamRetry[match.code]) return "live";
  return match.stream === "down" ? "down" : "live";
}

function renderLiveState() {
  const playerNode = $("#livePlayer");
  if (!playerNode) return;
  const stream = liveStreamState();
  playerNode.dataset.stream = stream;

  const liveState = $("#liveState");
  const pill = $("#livePill");
  if (liveState) liveState.hidden = stream === "live";
  if (pill) pill.hidden = stream !== "live";

  const title = $("#liveStateTitle");
  const text = $("#liveStateText");
  const button = $("#liveStateBtn");
  if (!liveState || stream === "live") return;

  let nextStage = null;
  if (match.state === "scheduled") {
    if (title) title.textContent = "Not live yet";
    if (text) text.textContent = `Kickoff is ${match.dateShort}${match.dateLabel && match.dateLabel !== match.dateShort ? ` (${match.dateLabel})` : ""}. This page switches to the live stream when the match starts.`;
    if (button) button.hidden = true;
  } else if (match.state === "live") {
    if (match.liveAccess === "members" && !hasGameTeamAccess(match, currentAccount()?.contact)) {
      if (title) title.textContent = "Members-only stream";
      if (text) text.textContent = "This live stream is shared with team members. Sign in to check whether your account has access.";
      if (button) { button.hidden = false; button.textContent = "Sign in to check"; button.dataset.liveAction = "account"; }
    } else if (stream === "down") {
      if (title) title.textContent = "Signal lost — reconnecting";
      if (text) text.textContent = `The stream stopped at ${match.liveMinute}′. The match is still in progress — the score stays live even when the video is interrupted.`;
      if (button) { button.hidden = false; button.textContent = "Try again"; button.dataset.liveAction = "retry"; }
    }
  } else if (match.state === "final") {
    if (title) title.textContent = "Full time";
    if (text) text.textContent = "The live stream has ended. Open the match recap for video and analysis.";
    if (button) { button.hidden = false; button.textContent = "Open the recap"; button.dataset.liveAction = "recap"; }
    nextStage = "postgame";
  } else if (match.state === "cancelled") {
    if (title) title.textContent = "Match cancelled";
    if (text) text.textContent = "The stream won’t start. Check-in is closed too.";
    if (button) button.hidden = true;
  }
  if (nextStage) button && (button.dataset.nextStage = nextStage);
}

function handleLiveStateButton() {
  const button = $("#liveStateBtn");
  const action = button?.dataset.liveAction;
  if (action === "retry") {
    streamRetry[match.code] = true;
    renderLiveState();
    syncLiveState();
    showToast("Reconnecting — the stream is back");
    const liveVideo = $("#liveVideo");
    if (liveVideo && currentStage === "live") liveVideo.play().catch(() => {});
    return;
  }
  if (action === "recap") {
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
  if (!video) return;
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
  $("#dialogTitle").textContent = title || "Match highlights";
  $("#dialogMeta").textContent = meta || "XbotGo UniLink";
  const video = $("#dialogVideo");
  if (video) {
    if (options.thumb) video.setAttribute("poster", options.thumb);
    video.currentTime = 0;
    video.play().catch(() => {});
  }

  let actions = "";
  if (options.gameId && MATCHES[options.gameId]) {
    const game = MATCHES[options.gameId];
    const account = currentAccount();
    if (account && hasRecapAccess(game, account.contact)) {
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
  $("#dialogVideo")?.pause();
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


/* ── Find My Highlights (N01–N08) ─────────────────────────
   One small local state machine: choose → claim → review → fixed trial clip →
   confirm → offer → order → delivered. Everything is derived from the
   static seed plus the local personal store. */

const ORDER_NEXT = { verifying: "paid", paid: "generating", generating: "ready" };
const ORDER_PERCENT = { verifying: 10, paid: 28, generating: 64, ready: 100 };

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts.map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function rosterCandidates() {
  const seen = new Set();
  const list = [];
  (match.roster || []).forEach((entry) => {
    if (!entry.playerId || seen.has(entry.playerId)) return;
    const profile = PLAYERS[entry.playerId];
    if (!profile) return;
    seen.add(entry.playerId);
    list.push(profile);
  });
  return list;
}

function highlightsFor(gameId, playerId) {
  const profile = PLAYERS[playerId];
  if (!profile || !profile.highlights) return null;
  return profile.highlights[gameId] || null;
}

function locateClip(clipId) {
  const playerIds = Object.keys(PLAYERS);
  for (let i = 0; i < playerIds.length; i += 1) {
    const pid = playerIds[i];
    const groups = PLAYERS[pid].highlights || {};
    const gids = Object.keys(groups);
    for (let j = 0; j < gids.length; j += 1) {
      const clips = groups[gids[j]].clips || [];
      const clip = clips.find((item) => item.id === clipId);
      if (clip) return { clip, playerId: pid, gameId: gids[j] };
    }
  }
  if (match) {
    const clip = (match.clips || []).find((item) => item.id === clipId);
    if (clip) return { clip, playerId: null, gameId: match.code };
  }
  return null;
}

function personalClaimHistory(gameId, playerId, contact) {
  return personal.claims
    .filter((claim) => claim.account === contact && claim.gameId === gameId && claim.playerId === playerId)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

/* What the personal section should show for this player right now. */
function personalFlow(gameId, playerId, account) {
  const history = personalClaimHistory(gameId, playerId, account.contact);
  const last = history[history.length - 1];
  if (last && last.status === "pending") return { step: "pending", claim: last };
  if (last && last.status === "declined") return { step: "declined", claim: last };
  if (last && last.status === "released") return { step: "released", claim: last };

  const approvedClaim = history.some((claim) => claim.status === "approved");
  if (!approvedClaim && !isPreauthorized(gameId, playerId, account.contact)) return { step: "confirm" };

  const entitlement = entitlementFor(gameId, playerId);
  if (!entitlement) return { step: "trial" };
  if (entitlement.reported) return { step: "reported" };
  if (!entitlement.confirmed) return { step: "trial" };

  const order = entitlement.orderId ? personal.orders[entitlement.orderId] : null;
  if (order && order.status === "refunded") return { step: "refunded", order };
  if (order && order.status !== "cancelled") return { step: "order", order };
  return { step: "offer", entitlement };
}

function priceLabel() {
  return `$${(HIGHLIGHT_PRICE_CENTS / 100).toFixed(2)}`;
}

function personalIntroHTML(candidates) {
  const cards = candidates.map((profile) => {
    const entry = (match.roster || []).find((item) => item.playerId === profile.id) || {};
    const accent = validAccent(profile.accent);
    return `
      <button class="candidate" type="button" data-action="choose-player" data-player-id="${escapeHTML(profile.id)}">
        <a class="candidate-avatar avatar-link" href="player/${encodeURIComponent(profile.id)}/" title="Open ${escapeHTML(profile.name)}'s Player UniLink page" style="background:${hexToRgba(accent, 0.16)};color:${accent}">${escapeHTML(initials(profile.name))}</a>
        <span class="candidate-copy">
          <strong>${escapeHTML(profile.name)}</strong>
          <span>${entry.number ? `#${escapeHTML(entry.number)} · ` : ""}${escapeHTML(entry.position || profile.position || "")}</span>
        </span>
        <svg class="ico candidate-arrow"><use href="#i-chevron"></use></svg>
      </button>`;
  }).join("");

  let requestForm = "";
  if (personalUI.requestOpen) {
    requestForm = `
      <form class="claim-request-form" id="claimRequestForm">
        <p class="overline">Can’t find your player?</p>
        <p class="claim-request-note">Send a claim request. A team manager checks it before any private clip is shown.</p>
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
          <div class="overline">Personal highlights</div>
          <h3>Find My Highlights</h3>
        </div>
      </div>
      <p class="personal-lede">Here for one player? Choose who you’re looking for. We check access for this match — you don’t need to have checked in.</p>
      <div class="candidate-grid">${cards}</div>
      <button class="text-btn personal-alt" type="button" data-action="request-open">Not on the list? Request a claim</button>
      ${requestForm}
    </div>`;
}

function mockReviewHTML(claim) {
  if (!claim || claim.status !== "pending") return "";
  return `
    <div class="mock-review" role="note">
      <span class="mock-review-tag">Mock organiser review</span>
      <p>This local mock has no team manager. Approve or decline the request yourself to see both outcomes.</p>
      <div class="mock-review-actions">
        <button class="btn-ghost" type="button" data-action="claim-approve" data-claim-id="${escapeHTML(claim.id)}">Approve request</button>
        <button class="text-btn" type="button" data-action="claim-decline" data-claim-id="${escapeHTML(claim.id)}">Decline</button>
      </div>
    </div>`;
}

function flowBackHTML() {
  return `<button class="text-btn personal-back" type="button" data-action="choose-back">← All players</button>`;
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

function personalFlowHTML(playerId) {
  const account = currentAccount();
  const profile = PLAYERS[playerId];
  const highlights = highlightsFor(match.code, playerId);
  const entry = (match.roster || []).find((item) => item.playerId === playerId) || {};
  const flow = personalFlow(match.code, playerId, account);
  const name = escapeHTML(profile.name);
  const label = `${name}${profile.number ? ` #${escapeHTML(profile.number)}` : ""}`;
  const accent = validAccent(profile.accent);

  const head = `
    <div class="personal-player-head">
      <a class="candidate-avatar avatar-link" href="player/${encodeURIComponent(playerId)}/" title="Open ${escapeHTML(profile.name)}'s Player UniLink page" style="background:${hexToRgba(accent, 0.16)};color:${accent}">${escapeHTML(initials(profile.name))}</a>
      <div><strong>${label}</strong><span>${escapeHTML(entry.position || profile.position || "")} · ${escapeHTML(profile.teamIds && TEAMS[profile.teamIds[0]] ? TEAMS[profile.teamIds[0]].name : "")}</span></div>
    </div>`;

  if (flow.step === "confirm") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <h3>Is this ${name}?</h3>
        <p class="personal-lede">You’re claiming <strong>${label}</strong> from this match’s roster. Claiming only confirms who you’re here for — it never charges you.</p>
        <div class="claim-relation">
          <button class="choice-btn" type="button" data-action="claim-submit" data-relation="self"><strong>This is me</strong><span>I’m the player</span></button>
          <button class="choice-btn" type="button" data-action="claim-submit" data-relation="parent"><strong>This is my child</strong><span>I’m a parent or guardian</span></button>
        </div>
        <p class="fineprint">We check the contact that checked in for this player and any existing guardians. A first claim may be sent to a team manager.</p>
      </div>`;
  }

  if (flow.step === "pending") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Claim sent</div>
        <h3>Waiting for a team manager to confirm</h3>
        <p class="personal-lede">Your request for <strong>${label}</strong> is with the organiser. Private clips and your preview stay locked until it is approved. You can close this page and come back to this link.</p>
        ${mockReviewHTML(flow.claim)}
      </div>`;
  }

  if (flow.step === "declined") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Not approved</div>
        <h3>This claim wasn’t approved</h3>
        <p class="personal-lede">The organiser didn’t confirm this request. Check that you chose the right player, then try again — or <button class="text-btn inline-link" type="button" data-action="choose-back">choose another player</button>.</p>
        <button class="btn-primary" type="button" data-action="claim-retry" data-claim-id="${escapeHTML(flow.claim.id)}">Try again</button>
      </div>`;
  }

  if (flow.step === "released") {
    const myOrders = Object.values(personal.orders)
      .filter((order) => order.account === account.contact && order.gameId === match.code && order.playerId === playerId)
      .sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt)));
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Access released</div>
        <h3>This claim was released</h3>
        <p class="personal-lede">Personal access for this match has stopped. Previous orders stay listed below, and other matches in this player’s profile are not affected.</p>
        ${myOrders.length ? `<div class="offer-list">${myOrders.map((order) => `<div class="order-line"><span>Order #${escapeHTML(order.id.slice(-6))}</span><span>${escapeHTML(order.status)}</span></div>`).join("")}</div>` : ""}
        <button class="btn-ghost" type="button" data-action="reclaim">Ask the organiser again</button>
      </div>`;
  }

  if (flow.step === "reported") {
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Review requested</div>
        <h3>We’ve paused this claim</h3>
        <p class="personal-lede">Thanks for telling us. Selling is paused for this match and the preview is flagged for a team manager to check. No charge was made.</p>
        <button class="btn-ghost" type="button" data-action="trial-undo">This was a mistake — undo</button>
        <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
      </div>`;
  }

  if (flow.step === "trial" || flow.step === "offer" || flow.step === "order" || flow.step === "refunded") {
    if (!highlights || !highlights.clips || !highlights.clips.length) {
      return `<div class="personal-card">${flowBackHTML()}${head}<h3>No personal clips yet</h3><p class="personal-lede">The match video is ready, but individual highlights for this player are still being processed. Check back on this link later.</p></div>`;
    }
  }

  if (flow.step === "trial") {
    const clip = highlights.clips[0];
    return `
      <div class="personal-card trial-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Free preview · 1 clip</div>
        <h3>Is this ${name}?</h3>
        <p class="personal-lede">Watch this fixed preview clip. If it’s your player, confirm — the rest of their highlights stay locked until you choose to unlock them.</p>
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
        <p class="fineprint">Confirming is free and does not charge you.</p>
      </div>`;
  }

  if (flow.step === "offer") {
    const clips = highlights.clips;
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
        <h3>${name}’s other highlights</h3>
        <p class="personal-lede">Your confirmed free preview stays included below. Unlock <strong>${rest.length}</strong> more clip${rest.length === 1 ? "" : "s"} from this match.</p>
        ${personalPreviewBlockHTML(clips[0])}
        <ol class="offer-list">
          ${rest.map((clip) => `<li><span>${escapeHTML(clip.title)}</span><span>${escapeHTML(clip.duration || "")}</span></li>`).join("")}
        </ol>
        <div class="offer-price"><strong>${priceLabel()}</strong><span>USD · one-time</span></div>
        <ul class="offer-facts">
          <li>Cloud processing included</li>
          <li>Usually ready in about 5 minutes</li>
          <li>Available for 12 months</li>
          <li>Download up to ${rest.length} clip${rest.length === 1 ? "" : "s"}</li>
        </ul>
        <button class="btn-primary" type="button" data-action="buy">Unlock ${rest.length} more clip${rest.length === 1 ? "" : "s"} · ${priceLabel()}</button>
        <p class="fineprint">You pay before the paid clips are made. Confirming the preview above never charged you.</p>
        <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
      </div>`;
  }

  if (flow.step === "refunded") {
    const clips = highlights.clips;
    return `
      <div class="personal-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Refunded</div>
        <h3>This order was refunded</h3>
        <p class="personal-lede">Your free preview stays available; the paid clips are locked again. The order record is kept on this account.</p>
        ${personalPreviewBlockHTML(clips[0])}
        <button class="btn-ghost" type="button" data-action="buy">Unlock ${clips.length - 1} more clip${clips.length - 1 === 1 ? "" : "s"} again · ${priceLabel()}</button>
        <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
      </div>`;
  }

  if (flow.step === "order") {
    const order = flow.order;
    const clips = highlights.clips;
    const percent = ORDER_PERCENT[order.status] || 10;
    const copy = {
      verifying: ["Confirming your payment…", "We’re checking the payment result. Paid clips won’t start until it’s confirmed."],
      paid: ["Payment confirmed", "Preparing your cloud clips…"],
      generating: ["Making your highlights…", "Cloud processing is running. You can leave this page and come back."],
      ready: ["Your highlights are ready", "All clips are unlocked for this account."]
    }[order.status] || ["Order in progress", ""];

    if (order.status === "ready") {
      return `
        <div class="personal-card">
          ${flowBackHTML()}
          ${head}
          <div class="overline">Unlocked</div>
          <h3>${copy[0]}</h3>
          <p class="personal-lede">${copy[1]} ${clips.length} clips from this match — your free preview and the ${clips.length - 1} unlocked clip${clips.length - 1 === 1 ? "" : "s"}.</p>
          <div class="unlocked-list">
            ${clips.map((clip) => `
              <button class="clip-row" type="button" data-action="play-personal" data-clip-id="${escapeHTML(clip.id)}">
                <img src="${escapeHTML(clip.thumb)}" alt="">
                <span class="clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.minute || "")} · ${escapeHTML(clip.duration || "")}</span></span>
                <span class="clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
              </button>`).join("")}
          </div>
          <div class="order-line"><span>Order #${escapeHTML(order.id.slice(-6))}</span><span>${priceLabel()} · Paid</span></div>
          <button class="text-btn" type="button" data-action="refund-order" data-order-id="${escapeHTML(order.id)}">Demo: refund this order</button>
          <button class="text-btn" type="button" data-action="release-claim">Release this claim</button>
        </div>`;
    }

    return `
      <div class="personal-card order-card">
        ${flowBackHTML()}
        ${head}
        <div class="overline">Order #${escapeHTML(order.id.slice(-6))}</div>
        <h3>${copy[0]}</h3>
        <p class="personal-lede">${copy[1]}</p>
        ${personalPreviewBlockHTML(clips[0], "Free preview · still yours")}
        <div class="order-progress" aria-hidden="true"><span style="width:${percent}%"></span></div>
        <div class="order-line"><span>${priceLabel()} USD</span><span>${percent}%</span></div>
        <button class="btn-ghost" type="button" data-action="order-advance" data-order-id="${escapeHTML(order.id)}">Check order status</button>
        <button class="text-btn" type="button" data-action="order-cancel" data-order-id="${escapeHTML(order.id)}">Cancel order</button>
        <p class="fineprint">Checking again only looks up this order — it never places a second charge.</p>
      </div>`;
  }

  return `<div class="personal-card">${flowBackHTML()}${head}<p class="personal-lede">Personal highlights are not available for this match yet.</p></div>`;
}

function renderPersonalSection() {
  const host = $("#personalSection");
  if (!host) return;

  const allowed = view === "game" && match && match.state === "final" && match.analysis === true
    && match.media.state === "ready" && isSignedIn()
    && hasRecapAccess(match, currentAccount().contact)
    && rosterCandidates().length > 0
    && rosterCandidates().some((profile) => {
      const group = highlightsFor(match.code, profile.id);
      return Boolean(group && group.clips && group.clips.length);
    });

  if (!allowed) {
    host.hidden = true;
    host.innerHTML = "";
    return;
  }

  host.hidden = false;

  if (personalUI.requestClaimId) {
    const claim = personal.claims.find((item) => item.id === personalUI.requestClaimId);
    if (claim && claim.playerId) {
      personalUI.requestClaimId = null;
      personalUI.selectedPlayerId = claim.playerId;
    } else if (claim) {
      host.innerHTML = requestClaimHTML(claim);
      return;
    } else {
      personalUI.requestClaimId = null;
    }
  }

  if (!personalUI.selectedPlayerId && !personalUI.browsing) {
    /* Exactly one authorized (or pre-authorized) player → go straight in.
       Several → let the visitor pick; none → the Find My Highlights chooser. */
    const account = currentAccount();
    const authorized = rosterCandidates().filter((profile) => isGuardianOf(profile.id, account.contact)
      || approvedClaimsFor(account.contact, profile.id).length > 0
      || isPreauthorized(match.code, profile.id, account.contact));
    if (authorized.length === 1) personalUI.selectedPlayerId = authorized[0].id;
  }

  if (personalUI.selectedPlayerId) {
    if (!isRosterCandidate(personalUI.selectedPlayerId)) { personalUI.selectedPlayerId = null; }
    else { host.innerHTML = personalFlowHTML(personalUI.selectedPlayerId); return; }
  }

  host.innerHTML = personalIntroHTML(rosterCandidates());
}

function isRosterCandidate(playerId) {
  return Boolean(PLAYERS[playerId]) && rosterCandidates().some((item) => item.id === playerId);
}

function requestClaimHTML(claim) {
  const waiting = claim.status === "pending";
  const cards = {
    pending: ["Request sent", "A team manager checks this claim before any private clip is shown. You’ll see the result on this link."],
    approved: ["Request approved", "The organiser matched your request to this match."],
    declined: ["Request not approved", "The organiser didn’t confirm this request. You can send a corrected request."],
    released: ["Request closed", "This request is no longer active."]
  }[claim.status] || ["Request", ""];

  return `
    <div class="personal-card">
      <button class="text-btn personal-back" type="button" data-action="request-back">← Find My Highlights</button>
      <div class="overline">${escapeHTML(cards[0])}</div>
      <h3>${escapeHTML(claim.name || "Your player")}${claim.number ? ` #${escapeHTML(claim.number)}` : ""}</h3>
      <p class="personal-lede">${escapeHTML(cards[1])}</p>
      ${waiting ? mockReviewHTML(claim) : `<button class="btn-ghost" type="button" data-action="request-back">Back</button>`}
    </div>`;
}

/* ── Personal flow actions ─────────────────────────────── */

function setClaimStatus(claim, status) {
  claim.status = status;
  claim.updatedAt = new Date().toISOString();
  savePersonal();
}

function handleClaimSubmit(relation) {
  const account = currentAccount();
  const playerId = personalUI.selectedPlayerId;
  if (!account || !playerId) return;
  const profile = PLAYERS[playerId];
  const preauthorized = isPreauthorized(match.code, playerId, account.contact);
  const claim = {
    id: `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    account: account.contact,
    gameId: match.code,
    playerId,
    name: profile.name,
    number: profile.number,
    relation,
    status: preauthorized ? "approved" : "pending",
    source: preauthorized ? (isGuardianOf(playerId, account.contact) ? "guardian" : "checkin") : "request",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  personal.claims.push(claim);
  savePersonal();
  renderPersonalSection();
  showToast(preauthorized ? "Access confirmed — your preview is ready" : "Claim sent for review");
}

function handleClaimReview(claimId, status) {
  const claim = personal.claims.find((item) => item.id === claimId);
  if (!claim) return;
  if (!claim.playerId) {
    if (status === "approved") {
      const roster = rosterCandidates();
      const matchByName = roster.find((p) => slug(p.name) === slug(claim.name));
      if (matchByName) {
        claim.playerId = matchByName.id;
        setClaimStatus(claim, "approved");
        personalUI.requestClaimId = null;
        personalUI.selectedPlayerId = matchByName.id;
        renderPersonalSection();
        showToast(`Matched to ${matchByName.name}`);
        return;
      }
      setClaimStatus(claim, "approved");
      renderPersonalSection();
      showToast("Approved — the organiser will follow up about this player");
      return;
    }
    setClaimStatus(claim, "declined");
    renderPersonalSection();
    showToast("Request declined");
    return;
  }
  setClaimStatus(claim, status);
  renderPersonalSection();
  showToast(status === "approved" ? "Claim approved" : "Claim declined");
}

function handleClaimRetry(claimId) {
  const claim = personal.claims.find((item) => item.id === claimId);
  if (!claim) return;
  claim.status = "pending";
  claim.updatedAt = new Date().toISOString();
  savePersonal();
  renderPersonalSection();
  showToast("Request sent again");
}

function handleClaimReclaim() {
  const account = currentAccount();
  const playerId = personalUI.selectedPlayerId;
  if (!account || !playerId) return;
  const profile = PLAYERS[playerId];
  /* After a release, a new claim always waits for the organiser — it is never
     auto-approved by the old guardian/pre-authorization match. */
  personal.claims.push({
    id: `claim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    account: account.contact,
    gameId: match.code,
    playerId,
    name: profile.name,
    number: profile.number,
    relation: "self",
    status: "pending",
    source: "request",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  savePersonal();
  renderPersonalSection();
}

function handleReleaseClaim() {
  const account = currentAccount();
  const playerId = personalUI.selectedPlayerId;
  if (!account || !playerId) return;
  const history = personalClaimHistory(match.code, playerId, account.contact);
  const last = history[history.length - 1];
  if (last) setClaimStatus(last, "released");
  const entitlement = entitlementFor(match.code, playerId);
  if (entitlement) { entitlement.reported = false; entitlement.confirmed = false; }
  savePersonal();
  renderPersonalSection();
  showToast("Claim released — personal access stopped");
}

function handleTrialConfirm() {
  const playerId = personalUI.selectedPlayerId;
  if (!playerId) return;
  const entitlement = ensureEntitlement(match.code, playerId);
  if (!entitlement) return;
  entitlement.trialSeen = true;
  entitlement.confirmed = true;
  entitlement.confirmedAt = new Date().toISOString();
  savePersonal();
  renderPersonalSection();
  showToast("Confirmed — you’re viewing as this player");
}

function handleTrialReport() {
  const playerId = personalUI.selectedPlayerId;
  if (!playerId) return;
  const entitlement = ensureEntitlement(match.code, playerId);
  if (!entitlement) return;
  entitlement.reported = true;
  savePersonal();
  renderPersonalSection();
  showToast("Claim paused for review — no charge");
}

function handleTrialUndo() {
  const entitlement = entitlementFor(match.code, personalUI.selectedPlayerId);
  if (!entitlement) return;
  entitlement.reported = false;
  savePersonal();
  renderPersonalSection();
}

function scheduleOrder(orderId) {
  if (orderTimers[orderId]) return;
  const order = personal.orders[orderId];
  if (!order || !["verifying", "paid", "generating"].includes(order.status)) return;
  orderTimers[orderId] = window.setTimeout(() => {
    delete orderTimers[orderId];
    advanceOrder(orderId, false);
  }, order.status === "verifying" ? 1100 : 1300);
}

function advanceOrder(orderId, manual) {
  const order = personal.orders[orderId];
  if (!order) return;
  const next = ORDER_NEXT[order.status];
  if (!next) {
    if (manual) showToast("No change — this order is final");
    return;
  }
  order.status = next;
  order.updatedAt = new Date().toISOString();
  savePersonal();
  renderPersonalSection();
  if (view === "player") renderPlayerPage();
  if (manual) showToast(next === "ready" ? "Order ready — clips unlocked" : `Order: ${next}`);
  if (next !== "ready") scheduleOrder(orderId);
}

function resumeOrders() {
  Object.keys(personal.orders || {}).forEach((orderId) => {
    const order = personal.orders[orderId];
    if (order && ["verifying", "paid", "generating"].includes(order.status)) scheduleOrder(orderId);
  });
}

function handleBuyHighlights() {
  const account = currentAccount();
  const playerId = personalUI.selectedPlayerId;
  if (!account || !playerId) return;
  const entitlement = ensureEntitlement(match.code, playerId);
  if (!entitlement) return;
  const previous = entitlement.orderId ? personal.orders[entitlement.orderId] : null;
  if (previous && !["cancelled", "refunded"].includes(previous.status)) {
    renderPersonalSection();
    return;
  }
  const order = {
    id: `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    account: account.contact,
    gameId: match.code,
    playerId,
    amountCents: HIGHLIGHT_PRICE_CENTS,
    currency: "USD",
    status: "verifying",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  personal.orders[order.id] = order;
  entitlement.orderId = order.id;
  savePersonal();
  renderPersonalSection();
  scheduleOrder(order.id);
  showToast("Confirming payment…");
}

function handleOrderCancel(orderId) {
  const order = personal.orders[orderId];
  if (!order || order.status === "ready") return;
  order.status = "cancelled";
  order.updatedAt = new Date().toISOString();
  savePersonal();
  renderPersonalSection();
  showToast("Order cancelled — no charge");
}

function handleOrderRefund(orderId) {
  const order = personal.orders[orderId];
  if (!order) return;
  order.status = "refunded";
  order.updatedAt = new Date().toISOString();
  savePersonal();
  if (view === "player") renderPlayerPage();
  renderPersonalSection();
  showToast("Refunded — back to the free preview");
}

function handlePlayPersonalClip(clipId) {
  const found = locateClip(clipId);
  if (!found) return;
  const game = MATCHES[found.gameId] || match;
  const profile = found.playerId ? PLAYERS[found.playerId] : null;
  const meta = `${game ? game.title : ""}${profile ? ` · ${profile.name}` : ""}`;
  openClip(found.clip.title, meta, { gameId: found.gameId, clipId, thumb: found.clip.thumb });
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
    account: account.contact,
    gameId: match.code,
    playerId: null,
    name,
    number,
    relation,
    status: "pending",
    source: "request",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  personal.claims.push(claim);
  savePersonal();
  personalUI.requestOpen = false;
  personalUI.requestClaimId = claim.id;
  renderPersonalSection();
  showToast("Claim request sent");
}

function onPersonalClick(event) {
  // The avatar is an <a> to the Player UniLink page inside the candidate button.
  // Let navigation happen instead of also choosing this player for a claim flow.
  if (event.target.closest("a.avatar-link")) return;
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case "choose-player":
      personalUI.selectedPlayerId = target.dataset.playerId;
      personalUI.requestClaimId = null;
      personalUI.browsing = false;
      renderPersonalSection();
      break;
    case "choose-back":
      personalUI.selectedPlayerId = null;
      personalUI.browsing = true;
      renderPersonalSection();
      break;
    case "claim-submit":
      handleClaimSubmit(target.dataset.relation === "self" ? "self" : "parent");
      break;
    case "claim-approve":
      handleClaimReview(target.dataset.claimId, "approved");
      break;
    case "claim-decline":
      handleClaimReview(target.dataset.claimId, "declined");
      break;
    case "claim-retry":
      handleClaimRetry(target.dataset.claimId);
      break;
    case "reclaim":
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
    case "buy":
      handleBuyHighlights();
      break;
    case "order-advance":
      advanceOrder(target.dataset.orderId, true);
      break;
    case "order-cancel":
      handleOrderCancel(target.dataset.orderId);
      break;
    case "refund-order":
      handleOrderRefund(target.dataset.orderId);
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

function teamSettingsFor(teamId) {
  if (!personal.teamSettings[teamId]) personal.teamSettings[teamId] = { autoShare: false, excluded: [] };
  if (!Array.isArray(personal.teamSettings[teamId].excluded)) personal.teamSettings[teamId].excluded = [];
  return personal.teamSettings[teamId];
}

function teamGames(teamId) {
  const settings = teamSettingsFor(teamId);
  const excluded = settings.excluded;
  const all = Object.values(MATCHES).filter((game) => (game.teamIds || []).includes(teamId));
  const keep = (game) => !excluded.includes(game.code);
  const byTime = (a, b) => String(a.sortTime || "").localeCompare(String(b.sortTime || ""));
  return {
    settings,
    all,
    live: all.filter((game) => game.state === "live" && keep(game)).sort(byTime),
    upcoming: all.filter((game) => game.state === "scheduled" && keep(game)).sort(byTime),
    cancelled: all.filter((game) => game.state === "cancelled" && keep(game)).sort(byTime),
    history: all.filter((game) => game.state === "final" && game.cloudShared && keep(game)).sort((a, b) => byTime(b, a)),
    excluded: all.filter((game) => excluded.includes(game.code))
  };
}

function teamLiveCard(game) {
  const down = game.stream === "down";
  const pill = down
    ? `<span class="team-pill is-warn"><span class="pulse-dot"></span> Reconnecting</span>`
    : `<span class="team-pill is-live"><span class="pulse-dot"></span> LIVE</span>`;
  return `
    <a class="team-game is-live" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top">${pill}<span class="team-game-date">${escapeHTML(game.dateShort || "")}</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <div class="team-game-score">${escapeHTML(String(game.homeScore))} – ${escapeHTML(String(game.awayScore))} <span>· ${escapeHTML(String(game.liveMinute))}′</span></div>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>${down ? "Retry the stream →" : "Watch live →"}</span></span>
    </a>`;
}

function teamUpcomingCard(game) {
  const moved = game.rescheduled
    ? `<span class="team-game-note"><svg class="ico"><use href="#i-clock"></use></svg> Rescheduled — was ${escapeHTML(game.rescheduled.from)}</span>`
    : "";
  return `
    <a class="team-game" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">Published</span></div>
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
  const chip = media.state === "ready" ? "Final · Cloud shared" : "Final";
  return `
    <a class="team-game is-history" href="game/${encodeURIComponent(game.code)}/">
      <div class="team-game-top"><span class="team-game-date">${escapeHTML(game.dateLabel || game.dateShort || "")}</span><span class="team-pill">${chip}</span></div>
      <strong class="team-game-title">${escapeHTML(game.title)}</strong>
      <div class="team-game-score">${escapeHTML(String(game.homeScore))} – ${escapeHTML(String(game.awayScore))}</div>
      <span class="team-game-foot">${escapeHTML(game.venue || "")}<span>${stateText}</span></span>
    </a>`;
}

function teamSectionHTML(title, count, cards) {
  if (!cards.length) return "";
  return `
    <section class="team-section">
      <div class="team-section-head"><h3>${escapeHTML(title)}</h3><span class="team-count">${count}</span></div>
      <div class="team-games">${cards.join("")}</div>
    </section>`;
}

function renderTeamPage() {
  if (!teamInfo) return;
  const crest = $("#teamCrest");
  if (crest) {
    crest.textContent = teamInfo.initials || initials(teamInfo.name);
    crest.style.color = teamInfo.accent || "var(--accent)";
    crest.style.background = hexToRgba(teamInfo.accent || "#b8f44c", 0.14);
    crest.style.borderColor = hexToRgba(teamInfo.accent || "#b8f44c", 0.3);
  }
  const name = $("#teamName");
  if (name) name.textContent = teamInfo.name;
  const meta = $("#teamMeta");
  if (meta) meta.textContent = [teamInfo.sport, teamInfo.league, teamInfo.venue].filter(Boolean).join(" · ");
  document.title = `${teamInfo.name} · Team · XbotGo UniLink`;

  const host = $("#teamBody");
  if (!host) return;
  const bucket = teamGames(teamInfo.id);

  let html = "";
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
  html += teamSectionHTML("Past games · cloud shared", `${bucket.history.length} match${bucket.history.length === 1 ? "" : "es"}`, bucket.history.map(teamHistoryCard));

  if (!bucket.live.length && !bucket.upcoming.length && !bucket.cancelled.length && !bucket.history.length) {
    html += `<div class="team-empty"><span class="unavailable-icon"><svg class="ico"><use href="#i-link"></use></svg></span><h3>Nothing has been shared with this team yet</h3><p>Published schedule and cloud-shared recordings will show up here. Check back after the next match.</p></div>`;
  }

  const allPublished = bucket.all.filter((game) => game.state === "scheduled" || game.state === "cancelled" || (game.state === "final" && game.cloudShared));
  html += `
    <details class="team-settings">
      <summary><span>Team sharing settings</span><span class="team-settings-hint">organiser preview</span></summary>
      <div class="team-settings-body">
        <label class="team-toggle">
          <input type="checkbox" id="teamAutoShare" ${bucket.settings.autoShare ? "checked" : ""}>
          <span><strong>Auto-share new recordings with ${escapeHTML(teamInfo.name)}</strong><small>Off by default. Applies only to future matches filmed on this account and confirmed as ${escapeHTML(teamInfo.name)}. It never backfills older games.</small></span>
        </label>
        <p class="team-settings-note">${bucket.settings.autoShare ? `On — new recordings will be shared with ${escapeHTML(teamInfo.name)} once processing finishes.` : "Off — recordings are shared one match at a time."}</p>
        ${allPublished.length ? `
          <div class="team-share-list">
            <p class="overline">Games on this team page</p>
            ${allPublished.map((game) => `
              <label class="team-share-row">
                <input type="checkbox" data-share-toggle="${escapeHTML(game.code)}" ${bucket.settings.excluded.includes(game.code) ? "" : "checked"}>
                <span>${escapeHTML(game.title)} <small>${escapeHTML(game.dateShort || "")}</small></span>
              </label>`).join("")}
          </div>
          <p class="fineprint">Unticking a game removes it from this team page only. Its single-match link keeps working.</p>` : ""}
        ${bucket.excluded.length ? `<p class="team-settings-note">Excluded from this team: ${bucket.excluded.map((game) => escapeHTML(game.title)).join(", ")}. Restore with the checkbox above.</p>` : ""}
      </div>
    </details>

    <details class="team-roster">
      <summary>Roster <span>approved members only</span></summary>
      <p>Roster details are visible to approved team members. Ask the team organiser for access.</p>
      ${(() => {
        const members = Object.values(PLAYERS).filter((p) => (p.teamIds || []).includes(teamInfo.id));
        if (!members.length) return "";
        return `<ul class="team-player-links">${members.map((p) => `<li><a class="team-link" href="player/${encodeURIComponent(p.id)}/">${escapeHTML(p.name)}${p.number ? ` #${escapeHTML(p.number)}` : ""}</a></li>`).join("")}</ul>`;
      })()}
    </details>

    <div class="page-foot">
      <span class="page-foot-brand"><svg class="ico"><use href="#i-link"></use></svg> XbotGo UniLink</span>
      <span>Team link · reshares stay on this team</span>
    </div>`;

  host.innerHTML = html;
}

function onTeamBodyChange(event) {
  const toggle = event.target.closest("[data-share-toggle]");
  if (toggle) {
    const settings = teamSettingsFor(teamInfo.id);
    const code = toggle.dataset.shareToggle;
    if (toggle.checked) settings.excluded = settings.excluded.filter((item) => item !== code);
    else if (!settings.excluded.includes(code)) settings.excluded.push(code);
    savePersonal();
    showToast(toggle.checked ? "Shown on this team page" : "Removed from this team page");
    renderTeamPage();
    return;
  }
  if (event.target.id === "teamAutoShare") {
    const settings = teamSettingsFor(teamInfo.id);
    settings.autoShare = event.target.checked;
    savePersonal();
    renderTeamPage();
    showToast(settings.autoShare ? "Auto-share is on for future recordings" : "Auto-share is off");
  }
}

/* ── Player page (/player/<playerID>/) ───────────────────── */

function playerGameEntries(playerId) {
  const highlightGroups = (PLAYERS[playerId] && PLAYERS[playerId].highlights) || {};
  return Object.values(MATCHES)
    .filter((game) => game.state !== "expired" && game.state !== "revoked")
    .filter((game) => highlightGroups[game.code] || (game.roster || []).some((entry) => entry.playerId === playerId))
    .sort((a, b) => String(a.sortTime || "").localeCompare(String(b.sortTime || "")));
}

function playerClipButton(clip, game) {
  return `
    <button class="pt-clip" type="button" data-action="play-player-clip" data-clip-id="${escapeHTML(clip.id)}" data-game-id="${escapeHTML(game.code)}">
      <span class="pt-clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
      <span class="pt-clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.minute || "")}${clip.minute ? " · " : ""}${escapeHTML(clip.kind || "")}${clip.duration ? ` · ${escapeHTML(clip.duration)}` : ""}</span></span>
    </button>`;
}

function renderPlayerPage() {
  if (!playerProfile) return;
  const profile = playerProfile;
  const accent = validAccent(profile.accent);
  const accountForAccess = currentAccount();
  const fullPlayerAccess = Boolean(accountForAccess && isGuardianOf(profile.id, accountForAccess.contact));
  const avatar = $("#playerAvatar");
  if (avatar) {
    avatar.textContent = initials(profile.name);
    avatar.style.color = accent;
    avatar.style.background = hexToRgba(accent, 0.16);
    avatar.style.borderColor = hexToRgba(accent, 0.3);
  }
  const nameNode = $("#playerName");
  if (nameNode) nameNode.textContent = profile.name;
  const meta = $("#playerMeta");
  if (meta) {
    const teamLinks = (profile.teamIds || []).map((id) => TEAMS[id]
      ? `<a class="team-link" href="team/${encodeURIComponent(id)}/">${escapeHTML(TEAMS[id].name)}</a>`
      : escapeHTML(id)).filter(Boolean);
    meta.innerHTML = [
      `#${escapeHTML(profile.number)}`,
      escapeHTML(profile.position),
      ...teamLinks
    ].filter(Boolean).join(" · ");
  }
  document.title = `${profile.name} · Player · XbotGo UniLink`;

  const host = $("#playerBody");
  if (!host) return;
  const account = currentAccount();
  const authorized = Boolean(account && hasPlayerAccess(profile.id, account.contact));

  if (!authorized) {
    host.innerHTML = account ? `
      <div class="player-locked">
        <span class="gate-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
        <div class="overline">Private player profile</div>
        <h3>This account doesn’t have access to ${escapeHTML(profile.name)}’s highlights</h3>
        <p>You’re signed in as <strong>${escapeHTML(account.masked)}</strong>. Highlights are shared with this player’s guardians and approved accounts.</p>
        <button class="btn-primary" type="button" data-action="switch-account">Use another account</button>
        <p class="fineprint">If you’re a guardian, sign in with the contact that checked in or was approved for ${escapeHTML(profile.name)}.</p>
      </div>` : `
      <div class="player-locked">
        <span class="gate-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
        <div class="overline">Private player profile</div>
        <h3>Sign in to see ${escapeHTML(profile.name)}’s highlights</h3>
        <p>Highlights are shared with this player’s guardians and approved accounts. The player link only points at the profile — it doesn’t grant access.</p>
        <button class="btn-primary" type="button" data-action="signin">Sign in</button>
        <p class="fineprint">No access yet? Ask the player’s guardian to share this player link.</p>
      </div>`;
    return;
  }

  /* A guardian sees the full approved profile. An account that only claimed a
     match sees the free preview clip unless the rest was unlocked there. */
  const visibleClipsFor = (game) => {
    const groups = highlightsFor(game.code, profile.id);
    if (!groups || !groups.clips) return [];
    if (fullPlayerAccess) return groups.clips;
    const ent = entitlementFor(game.code, profile.id);
    const order = ent && ent.orderId ? personal.orders[ent.orderId] : null;
    const unlocked = ent && ent.confirmed && order && order.status === "ready";
    return unlocked ? groups.clips : groups.clips.slice(0, 1);
  };

  const entries = playerGameEntries(profile.id);
  const withHighlights = entries.filter((game) => highlightsFor(game.code, profile.id));
  const spotlightGame = withHighlights.slice().reverse()[0] || null;
  const spotlightHighlights = spotlightGame ? highlightsFor(spotlightGame.code, profile.id) : null;
  const spotlightClips = spotlightGame ? visibleClipsFor(spotlightGame) : [];
  const spotlightClip = spotlightClips[0] || null;

  let html = "";
  if (spotlightClip) {
    html += `
      <section class="player-spotlight">
        <div class="overline">Spotlight</div>
        <h3>${escapeHTML(profile.name)} · ${escapeHTML(spotlightGame.title)}</h3>
        <button class="feature-video" type="button" data-action="play-player-clip" data-clip-id="${escapeHTML(spotlightClip.id)}" data-game-id="${escapeHTML(spotlightGame.code)}">
          <img src="${escapeHTML(spotlightClip.thumb || "assets/live-cover.jpg")}" alt="">
          <span class="feature-shade"></span>
          <span class="feature-play"><svg class="ico"><use href="#i-play"></use></svg></span>
          <span class="feature-copy">
            <span>${escapeHTML(spotlightGame.dateLabel || spotlightGame.dateShort || "")} · ${escapeHTML(spotlightClip.duration || "")}</span>
            <strong>${escapeHTML(spotlightClip.title)}</strong>
          </span>
        </button>
        ${spotlightHighlights.stats ? `<div class="player-stats">${spotlightHighlights.stats.map((stat) => `<span><strong>${escapeHTML(stat.value)}</strong>${escapeHTML(stat.label)}</span>`).join("")}</div>` : ""}
        <p class="player-note">${escapeHTML(spotlightHighlights.note || "")}</p>
      </section>`;
  } else {
    html += `<div class="team-empty"><span class="unavailable-icon"><svg class="ico"><use href="#i-spark"></use></svg></span><h3>No highlights yet</h3><p>${escapeHTML(profile.name)} doesn’t have any processed highlights yet. Check back after the next match.</p></div>`;
  }

  html += `<div class="section-head"><h3>Match timeline</h3><span class="section-side">${entries.length} game${entries.length === 1 ? "" : "s"}</span></div>`;
  if (!entries.length) {
    html += `<p class="player-note">No matches recorded for this player yet.</p>`;
  } else {
    html += `<div class="player-timeline">${entries.slice().reverse().map((game) => {
      const groups = highlightsFor(game.code, profile.id);
      const allClips = groups ? groups.clips : [];
      const clips = visibleClipsFor(game);
      const when = escapeHTML(game.dateLabel || game.dateShort || "");
      if (game.state === "cancelled") {
        return `
          <article class="pt-item is-cancelled">
            <div class="pt-head"><span class="pt-date">${when}</span><div class="pt-title"><strong>${escapeHTML(game.title)}</strong><span>Cancelled · check-in closed</span></div><span class="pt-pill">Cancelled</span></div>
          </article>`;
      }
      if (game.state === "scheduled") {
        return `
          <article class="pt-item is-upcoming">
            <div class="pt-head"><span class="pt-date">${when}</span><div class="pt-title"><strong>${escapeHTML(game.title)}</strong><span>Upcoming · ${escapeHTML(game.venue || "")}</span></div><span class="pt-pill">Upcoming</span></div>
            <a class="pt-link" href="game/${encodeURIComponent(game.code)}/">Open match →</a>
          </article>`;
      }
      if (game.state === "live") {
        return `
          <article class="pt-item is-live">
            <div class="pt-head"><span class="pt-date">${when}</span><div class="pt-title"><strong>${escapeHTML(game.title)}</strong><span>Live · ${escapeHTML(String(game.liveMinute))}′ · ${escapeHTML(String(game.homeScore))}–${escapeHTML(String(game.awayScore))}</span></div><span class="pt-pill">Live</span></div>
            <a class="pt-link" href="game/${encodeURIComponent(game.code)}/">Watch this match →</a>
          </article>`;
      }
      if (!clips.length) {
        return `
          <article class="pt-item">
            <div class="pt-head"><span class="pt-date">${when}</span><div class="pt-title"><strong>${escapeHTML(game.title)}</strong><span>Final · ${escapeHTML(String(game.homeScore))}–${escapeHTML(String(game.awayScore))}</span></div></div>
            <p class="pt-muted">No personal highlights for this match yet.</p>
          </article>`;
      }
      const lockedCount = allClips.length - clips.length;
      return `
        <article class="pt-item">
          <div class="pt-head"><span class="pt-date">${when}</span><div class="pt-title"><strong>${escapeHTML(game.title)}</strong><span>Final · ${escapeHTML(String(game.homeScore))}–${escapeHTML(String(game.awayScore))}</span></div><span class="pt-pill">${allClips.length} clip${allClips.length === 1 ? "" : "s"}</span></div>
          <div class="pt-clips">${clips.map((clip) => playerClipButton(clip, game)).join("")}</div>
          ${lockedCount > 0 ? `<p class="pt-muted">Free preview clip. ${lockedCount} more clip${lockedCount === 1 ? "" : "s"} can be unlocked in this match.</p>` : ""}
          <a class="pt-link" href="game/${encodeURIComponent(game.code)}/">Open match page →</a>
        </article>`;
    }).join("")}</div>`;
  }

  html += `
    <div class="player-share-row">
      <button class="btn-ghost" type="button" data-copy><svg class="ico"><use href="#i-share"></use></svg> Share player link</button>
      <button class="text-btn" type="button" data-action="switch-account">Switch account</button>
    </div>
    <p class="fineprint">Sharing this player link never passes your access to the next person. They see only what their own account is allowed to see.</p>
    <div class="page-foot"><span class="page-foot-brand"><svg class="ico"><use href="#i-link"></use></svg> XbotGo UniLink</span><span>Player · personal highlights</span></div>`;

  host.innerHTML = html;
}

function onPlayerClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  if (target.dataset.action === "signin") { openAccountDialog(); return; }
  if (target.dataset.action === "switch-account") { switchAccount(); return; }
  if (target.dataset.action === "play-player-clip") {
    const clipId = target.dataset.clipId;
    handlePlayPersonalClip(clipId);
    return;
  }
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
    selectRosterPlayer(row.dataset.playerId);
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
    if (card?.dataset.playerId) startContactUpdate(card.dataset.playerId);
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

    const eventClip = event.target.closest(".event-row[data-clip-id]");
    if (eventClip) handlePlayPersonalClip(eventClip.dataset.clipId);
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

  /* Returning to the tab re-reads shared state. If the match has started or
     finished we follow it, except that a result already on screen never
     rolls back to live. */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (view !== "game" || !match) return;
    if (!params.get("stage") && currentStage !== "postgame") {
      const nextStage = defaultStageFor(match);
      if (nextStage !== currentStage) setStage(nextStage);
    }
    renderLiveState();
    if (isSignedIn()) { applyRecapAuth(); }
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
    personal.session = null;
    savePersonal();
    accountOtp = null;
    renderAccountDialog();
    afterAccountChange();
    showToast("Signed out — sign in with another account");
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
      <p class="account-note">Use the email or phone you checked in with. We’ll send a 6-digit code.</p>
      <form id="accountForm" novalidate>
        <label class="field" for="accountContact"><span>Email or phone</span>
          <input id="accountContact" name="accountContact" type="text" inputmode="email" autocomplete="email" placeholder="name@email.com or +1 415 555 0192">
        </label>
        <p class="field-error" id="accountContactError" role="alert" hidden></p>
        <button class="btn-primary" type="submit">Send code</button>
      </form>
      <div class="demo-accounts-box">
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
    personal.session = {
      contact: accountOtp.contact,
      channel: accountOtp.channel,
      masked: accountOtp.masked,
      verifiedAt: new Date().toISOString(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    };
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

function afterAccountChange() {
  renderRecipientHead();
  if (view === "game" && match && !linkUnavailable) {
    applyRecapAuth();
    renderPersonalSection();
  } else if (view === "team") {
    renderTeamPage();
  } else if (view === "player") {
    renderPlayerPage();
  }
  if ($("#accountDialog")?.open) renderAccountDialog();
  renderOtpStep(false);
}


/* This browser's check-in receipt belongs to the previous account once the
   account changes; hide it so the next family never sees it. */
function clearPrivateCheckinView() {
  if (typeof state === "undefined" || !state || !storageKey) return;
  if (state.lastReceipt) {
    state.lastReceipt = null;
    saveState();
    renderReceipt();
  }
}

function switchAccount() {
  personal.session = null;
  savePersonal();
  clearPrivateCheckinView();
  accountOtp = null;
  resetOtpGate();
  afterAccountChange();
  openAccountDialog();
  showToast("Signed out — sign in with another account");
}

function signOutAccount() {
  personal.session = null;
  savePersonal();
  clearPrivateCheckinView();
  accountOtp = null;
  resetOtpGate();
  closeClip();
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
  node.innerHTML = "Demo accounts: " + DEMO_ACCOUNTS.map((item) => `<button class="text-btn inline-link" type="button" data-demo-account="${escapeHTML(item.contact)}">${escapeHTML(item.contact)}</button><span> (${escapeHTML(item.label)})</span>`).join(" · ");
}

function syncMeta() {
  const description = $('meta[name="description"]');
  const ogTitle = $('meta[property="og:title"]');
  const ogDescription = $('meta[property="og:description"]');
  if (view === "game" && match) {
    if (description) description.setAttribute("content", `${match.title} · ${match.dateShort} · XbotGo UniLink — check in, live and match recap.`);
    if (ogTitle) ogTitle.setAttribute("content", `${match.title} · XbotGo UniLink`);
    if (ogDescription) ogDescription.setAttribute("content", "One link for check-in, live and match recap.");
    if (routeKind !== "home") document.title = `${match.title} · XbotGo UniLink`;
  } else if (view === "team" && teamInfo) {
    if (description) description.setAttribute("content", `${teamInfo.name} team page on XbotGo UniLink — live, upcoming matches and cloud-shared games.`);
    if (ogTitle) ogTitle.setAttribute("content", `${teamInfo.name} · Team · XbotGo UniLink`);
    if (ogDescription) ogDescription.setAttribute("content", "Team schedule, live stream and shared match recordings.");
  } else if (view === "player" && playerProfile) {
    if (description) description.setAttribute("content", "Private player profile on XbotGo UniLink. Access is checked per account.");
    if (ogTitle) ogTitle.setAttribute("content", "Player profile · XbotGo UniLink");
    if (ogDescription) ogDescription.setAttribute("content", "Personal highlights and match timeline.");
  }
}

/* ── Check-in sheet open / close ─────────────────────────── */

function openCheckinSheet() {
  checkinSheetOpen = true;
  applyCheckinStageState();
  syncCheckinForm();
  const sheet = $("#checkinSheet");
  if (sheet) sheet.scrollIntoView({ behavior: "smooth", block: "start" });
  if (match.roster.length === 0) {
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
  const found = locateClip(clipId);
  if (!found || found.gameId !== match.code) return;
  const account = currentAccount();
  if (!account || !hasRecapAccess(match, account.contact)) return;
  window.setTimeout(() => handlePlayPersonalClip(clipId), 60);
}

function init() {
  prepareMatch();
  loadPersonal();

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

  resumeOrders();
  syncMeta();
  openClipFromQuery();
}

init();
