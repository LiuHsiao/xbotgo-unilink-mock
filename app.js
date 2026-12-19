/* XbotGo UniLink — interactive mock
   The URL is the same in every stage. Stage switching here is a demo affordance;
   in production the landing page resolves the stage from the match state. */

const MATCHES = {
  edb8da05: {
    code: "edb8da05",
    title: "Falcons vs Lions",
    home: "Falcons",
    away: "Lions",
    dateShort: "Today · 15:30",
    venue: "Greenfield Pitch 2",
    format: "11v11 Full Pitch",
    mode: "Game",
    homeScore: 2,
    awayScore: 3,
    liveMinute: 78,
    viewers: 128,
    roster: [
      { name: "Leo", number: "10", position: "CM", checkedIn: true, accent: "#b8f44c" },
      { name: "Ryan", number: "7", position: "ST", checkedIn: true, accent: "#65aaff" },
      { name: "Noah", number: "11", position: "LW", checkedIn: false, accent: "#ffb45a" }
    ],
    events: [
      { minute: "12'", title: "Goal — Leo #10", tag: "Falcons", detail: "Falcons take the lead, 1–0.", type: "goal" },
      { minute: "34'", title: "Goal — Lions", tag: "Lions", detail: "Lions pull one back before the break, 1–1.", type: "goal" },
      { minute: "56'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons edge in front again, 2–1.", type: "goal" },
      { minute: "67'", title: "Goal — Lions", tag: "Lions", detail: "A quick reply makes it 2–2.", type: "goal" },
      { minute: "74'", title: "Goal — Lions", tag: "Lions", detail: "Lions turn it around late, 2–3.", type: "goal" }
    ],
    liveStats: [
      { label: "Possession", home: "54%", away: "46%" },
      { label: "Shots", home: "9", away: "7" },
      { label: "Corners", home: "4", away: "3" }
    ],
    insights: [
      "Lions came from behind twice, then found the winner at 74'.",
      "Leo was the focal point: 4 chances created and 86% passing.",
      "Falcons led 2–1 at 56' before conceding twice in the final 25 minutes."
    ],
    stats: [
      { label: "Possession", home: "54%", away: "46%", homePct: 54 },
      { label: "Shots", home: "12", away: "9", homePct: 57.1 },
      { label: "On target", home: "6", away: "5", homePct: 54.5 }
    ],
    clips: [
      { title: "All five goals", meta: "12' · 34' · 56' · 67' · 74' · 1:05", thumb: "assets/highlight-goal.jpg" },
      { title: "The comeback", meta: "67' · 74' · 0:35", thumb: "assets/highlight-team.jpg" },
      { title: "Final five minutes", meta: "How the Lions held on · 0:30", thumb: "assets/highlight-team.jpg" }
    ],
    spotlights: [
      { title: "First touch to final whistle", meta: "Leo #10 · 0:18", thumb: "assets/highlight-midfield.jpg", clipMeta: "Falcons vs Lions · Leo #10 · 0:18" },
      { title: "The goal build-up", meta: "Chance created · 0:22", thumb: "assets/highlight-goal.jpg", clipMeta: "Falcons vs Lions · Leo #10 · 0:22" },
      { title: "Pressing & recoveries", meta: "3 recoveries · 0:16", thumb: "assets/highlight-midfield.jpg", clipMeta: "Falcons vs Lions · Leo #10 · 0:16" },
      { title: "Late-game impact", meta: "74'–FT · 0:20", thumb: "assets/highlight-team.jpg", clipMeta: "Falcons vs Lions · Leo #10 · 0:20" }
    ],
    coaching: [
      "Scan the far defender before receiving — it gives you the first-second advantage.",
      "Attack the space behind the press when the full-back steps high.",
      "Finish the final-third action earlier instead of taking an extra touch."
    ]
  },
  fa2e195f: {
    code: "fa2e195f",
    title: "Riverside vs Northside",
    home: "Riverside",
    away: "Northside",
    dateShort: "Today · 18:00",
    venue: "Riverside Sports Park",
    format: "7v7",
    mode: "Game",
    homeScore: 1,
    awayScore: 0,
    liveMinute: 64,
    viewers: 86,
    roster: [
      { name: "Leo", number: "10", position: "CM", checkedIn: true, accent: "#b8f44c" },
      { name: "Ryan", number: "7", position: "ST", checkedIn: true, accent: "#65aaff" },
      { name: "Noah", number: "11", position: "LW", checkedIn: false, accent: "#ffb45a" }
    ],
    events: [
      { minute: "14'", title: "Goal — Leo #10", tag: "Riverside", detail: "Riverside take an early lead, 1–0.", type: "goal" },
      { minute: "41'", title: "Chance — Northside", tag: "Northside", detail: "Northside hit the post from a quick break.", type: "chance" },
      { minute: "57'", title: "Save — Northside keeper", tag: "Riverside", detail: "Ryan's low strike is pushed around the post.", type: "chance" }
    ],
    liveStats: [
      { label: "Possession", home: "58%", away: "42%" },
      { label: "Shots", home: "8", away: "5" },
      { label: "On target", home: "4", away: "2" }
    ],
    insights: [
      "Leo's 14th-minute goal proved to be the difference.",
      "Riverside controlled 58% of possession and limited Northside to two shots on target.",
      "Northside's best chance came off the post at 41'."
    ],
    stats: [
      { label: "Possession", home: "58%", away: "42%", homePct: 58 },
      { label: "Shots", home: "8", away: "5", homePct: 61.5 },
      { label: "On target", home: "4", away: "2", homePct: 66.7 }
    ],
    clips: [
      { title: "Match highlights", meta: "The goal, the post and the late save · 1:30", thumb: "assets/live-cover.jpg" },
      { title: "The only goal", meta: "14' · Riverside · 0:22", thumb: "assets/highlight-goal.jpg" },
      { title: "Final five minutes", meta: "Northside push for an equaliser · 0:30", thumb: "assets/highlight-team.jpg" }
    ],
    spotlights: [
      { title: "First touch to final whistle", meta: "Leo #10 · 0:18", thumb: "assets/highlight-midfield.jpg", clipMeta: "Riverside vs Northside · Leo #10 · 0:18" },
      { title: "The winning run", meta: "Goal build-up · 0:20", thumb: "assets/highlight-goal.jpg", clipMeta: "Riverside vs Northside · Leo #10 · 0:20" },
      { title: "Chances created", meta: "2 key passes · 0:17", thumb: "assets/highlight-midfield.jpg", clipMeta: "Riverside vs Northside · Leo #10 · 0:17" },
      { title: "Final ten minutes", meta: "Riverside hold on · 0:21", thumb: "assets/highlight-team.jpg", clipMeta: "Riverside vs Northside · Leo #10 · 0:21" }
    ],
    coaching: [
      "Hold your position between the lines to receive under pressure.",
      "Use the first touch to escape the press and open the switch.",
      "Arrive late in the box for cut-backs instead of waiting on the ball."
    ]
  }
};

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

const basePath = window.XBOTGO_BASE_PATH || "/";
const body = document.body;
const params = new URLSearchParams(window.location.search);
const fallback = MATCHES.edb8da05;

let match = null;
let linkUnavailable = false;
let currentStage = STAGE_ALIASES[(params.get("stage") || "checkin").toLowerCase()] || "checkin";
let toastTimer = null;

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
  return result;
}

/* ── Link resolution ─────────────────────────────────────── */

function prepareMatch() {
  const rawPath = window.location.pathname;
  const cleanPath = rawPath.replace(/index\.html$/i, "");
  const linkMatch = cleanPath.match(/\/u\/([a-zA-Z0-9]+)\/?$/);
  const linkCode = linkMatch ? linkMatch[1] : null;

  let relative = rawPath;
  if (basePath !== "/" && relative.startsWith(basePath)) relative = relative.slice(basePath.length);
  relative = relative.replace(/^\/+/, "");
  const isRoot = relative === "" || /^index\.html$/i.test(relative);

  const decoded = decodeUniLinkData(params.get("d"));
  const hasCustom = Boolean(decoded) && Boolean(
    cleanConfigText(decoded.title, "", 1) ||
    cleanConfigText(decoded.home, "", 1) ||
    cleanConfigText(decoded.away, "", 1)
  );
  const custom = hasCustom ? decoded : null;

  if (!linkCode && !isRoot) {
    linkUnavailable = true;
    return;
  }

  if (linkCode) {
    const known = MATCHES[linkCode.toLowerCase()] || null;
    if (custom) {
      match = buildCustomMatch(custom, known || fallback, linkCode.toLowerCase());
    } else if (known) {
      match = JSON.parse(JSON.stringify(known));
      match.code = linkCode.toLowerCase();
    } else {
      linkUnavailable = true;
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
  document.title = `${match.title} · XbotGo UniLink`;
}

/* ── Local mock state ─────────────────────────────────────── */

function createEmptyState() {
  return { addedPlayers: [], checkedIn: {}, registrations: {}, lastReceipt: null, session: null, entitlements: {} };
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
  roster.forEach((player) => {
    const base = `p:${slug(player.name) || "player"}:${slug(player.number) || "0"}`;
    let id = base;
    let suffix = 2;
    while (used.has(id)) { id = `${base}:${suffix}`; suffix += 1; }
    used.add(id);
    player.id = id;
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
      verifiedAt: typeof raw.session.verifiedAt === "string" ? raw.session.verifiedAt : "",
      playerId: typeof raw.session.playerId === "string" ? raw.session.playerId : null
    };
  }

  if (isRecord(raw.entitlements)) {
    Object.keys(raw.entitlements).forEach((key) => {
      if (raw.entitlements[key] === true) state.entitlements[key] = true;
    });
  }
}

function saveState() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, ...state }));
  } catch (error) {
    /* localStorage can be unavailable (private mode / file://); keep working in memory. */
  }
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
    newPosition = String($("#newPlayerPosition")?.value || "MID");
    if (!newName) {
      setFieldError($("#newPlayerName"), $("#nameError"), "Enter your name.");
      hasError = true;
      firstInvalid = firstInvalid || $("#newPlayerName");
    }
    if (!newNumber) {
      setFieldError($("#newPlayerNumber"), $("#numberError"), "Enter your jersey number.");
      hasError = true;
      firstInvalid = firstInvalid || $("#newPlayerNumber");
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
    applyRegistration(duplicate, contact, false);
    showToast(`${duplicate.name} is checked in`);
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

/* ── Live ────────────────────────────────────────────────── */

const eventIcon = (type) => type === "goal" ? "#i-ball" : "#i-spark";

function renderEvents() {
  const list = $("#eventList");
  if (!list) return;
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
  list.innerHTML = hasFullRecapAccess()
    ? match.insights.map((insight) => `<li>${escapeHTML(insight)}</li>`).join("")
    : "";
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

/* ── Signed-in access: match recap is free; one Spotlight is free ── */

function currentPersonalPlayer() {
  const preferred = [state.session?.playerId, state.lastReceipt]
    .map((playerId) => findPlayerById(playerId))
    .find(Boolean);
  return preferred || match.roster.find((player) => player.checkedIn) || match.roster[0] || { name: "Your", number: "", position: "" };
}

function hasFullRecapAccess() {
  return Boolean(state.session?.masked && state.entitlements[state.session.masked]);
}

function syncRecapPlanVisibility() {
  const recap = $("#recapFull");
  if (!recap) return;
  const unlocked = hasFullRecapAccess();
  $$("[data-free-plan]", recap).forEach((node) => { node.hidden = unlocked; });
  $$("[data-paid-plan]", recap).forEach((node) => { node.hidden = !unlocked; });
}

function renderCoaching() {
  const list = $("#coachingList");
  if (!list) return;
  list.innerHTML = hasFullRecapAccess()
    ? (match.coaching || []).map((insight) => `<li>${escapeHTML(insight)}</li>`).join("")
    : "";
}

function renderPersonalRecap() {
  const root = $("#personalSpotlight");
  if (!root) return;
  const unlocked = hasFullRecapAccess();
  const player = currentPersonalPlayer();
  const playerLabel = [player.name, player.number ? `#${player.number}` : ""].filter(Boolean).join(" ");
  const clips = Array.isArray(match.spotlights) ? match.spotlights : [];
  const freeClip = clips[0];
  const moreClips = clips.slice(1);

  const playerNode = $("#personalPlayerLabel");
  if (playerNode) playerNode.textContent = playerLabel;
  const coachingNode = $("#coachingPlayerLabel");
  if (coachingNode) coachingNode.textContent = player.name || "you";
  renderInsights();
  renderCoaching();
  const personalPlanBadge = $("#personalPlanBadge");
  if (personalPlanBadge) personalPlanBadge.textContent = unlocked ? "ALL ACCESS" : "1 FREE";
  const premiumPlanLabel = $("#premiumPlanLabel");
  if (premiumPlanLabel) premiumPlanLabel.textContent = unlocked ? "Premium · unlocked" : "Personal · premium";

  let html = "";
  if (freeClip) {
    const freeMeta = freeClip.clipMeta || `${match.title} · ${freeClip.meta}`;
    html += `
      <div class="spotlight-free-label">
        <span class="spotlight-free-pill">${unlocked ? "SPOTLIGHT" : "FREE SPOTLIGHT"}</span>
        <span>${unlocked ? `All ${clips.length} personal clips unlocked` : `1 of ${clips.length} personal clips included`}</span>
      </div>
      <button class="spotlight-card" type="button" data-clip-title="${escapeHTML(freeClip.title)}" data-clip-meta="${escapeHTML(freeMeta)}">
        <img src="${escapeHTML(freeClip.thumb)}" alt="">
        <span class="spotlight-shade"></span>
        <span class="spotlight-play"><svg class="ico"><use href="#i-play"></use></svg></span>
        <span class="spotlight-copy">
          <span>Personal SPOTLIGHT · ${escapeHTML(freeClip.meta)}</span>
          <strong>${escapeHTML(freeClip.title)}</strong>
          <span>${escapeHTML(playerLabel)}${player.position ? ` · ${escapeHTML(player.position)}` : ""}</span>
        </span>
      </button>`;
  }

  if (moreClips.length) {
    html += `
      <div class="section-head personal-more-head">
        <h3>More personal highlights</h3>
        <span class="section-side">${unlocked ? "Included" : `${moreClips.length} clips · Paid`}</span>
      </div>`;
    html += `<div class="clip-list premium-clip-list">${moreClips.map((clip) => {
      const clipMeta = clip.clipMeta || `${match.title} · ${clip.meta}`;
      if (unlocked) {
        return `
          <button class="clip-row" type="button" data-clip-title="${escapeHTML(clip.title)}" data-clip-meta="${escapeHTML(clipMeta)}">
            <img src="${escapeHTML(clip.thumb)}" alt="">
            <span class="clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.meta)}</span></span>
            <span class="clip-play"><svg class="ico"><use href="#i-play"></use></svg></span>
          </button>`;
      }
      return `
        <button class="clip-row is-locked" type="button" data-unlock-feature="highlights" aria-label="Unlock ${escapeHTML(clip.title)} with full access">
          <span class="clip-thumb"><img src="${escapeHTML(clip.thumb)}" alt=""><span class="clip-lock-mask"><svg class="ico"><use href="#i-lock"></use></svg></span></span>
          <span class="clip-copy"><strong>${escapeHTML(clip.title)}</strong><span>${escapeHTML(clip.meta)} · Paid</span></span>
          <span class="clip-lock"><svg class="ico"><use href="#i-lock"></use></svg></span>
        </button>`;
    }).join("")}</div>`;
  }

  root.innerHTML = html;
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
  const session = state.session;
  const authed = Boolean(session && session.masked);
  const panel = $(".stage-postgame");
  if (panel) panel.dataset.recapAuth = authed ? "authed" : "guest";

  const gate = $("#recapGate");
  const full = $("#recapFull");
  if (gate) gate.hidden = authed;
  if (full) full.hidden = !authed;

  const heroMeta = $(".stage-postgame .hero-meta");
  if (heroMeta) heroMeta.hidden = !authed;
  const shareButton = $(".stage-postgame .recap-share");
  if (shareButton) shareButton.hidden = !authed;

  const channel = $("#recapSessionChannel");
  if (channel) channel.textContent = authed ? session.masked : "";
  syncRecapPlanVisibility();
  renderPersonalRecap();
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
    code: generateOtpCode()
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
  if (entered !== pendingOtp.code) {
    setFieldError(input, $("#otpCodeError"), "That code isn’t right. Use the mock code shown above.");
    input?.focus();
    input?.select?.();
    return;
  }
  state.session = {
    channel: pendingOtp.channel,
    masked: pendingOtp.masked,
    verifiedAt: new Date().toISOString(),
    playerId: Object.values(state.registrations).find(
      (registration) => String(registration.contact || "").toLowerCase() === String(pendingOtp.contact || "").toLowerCase()
    )?.playerId || null
  };
  pendingOtp = null;
  saveState();
  renderOtpStep(false);
  applyRecapAuth();
  $("#otpForm")?.reset();
  showToast("Verified — recap unlocked");
  window.setTimeout(() => $("#recapFull")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
}

function handleOtpSubmit(event) {
  event.preventDefault();
  if (state.session) return;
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

function signOutRecap() {
  state.session = null;
  saveState();
  resetOtpGate();
  applyRecapAuth();
  showToast("Signed out");
  window.setTimeout(() => $("#recapGate")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
}

/* ── Full-access paywall (mock, no real payment) ──────────── */

function openUnlockDialog(feature) {
  const dialog = $("#unlockDialog");
  if (!dialog) return;
  const copy = {
    highlights: "Unlock every personal highlight beyond your free SPOTLIGHT.",
    "ai-recap": "Unlock the AI Recap for this match — the turning points and performance story.",
    "ai-coaching": "Unlock AI Coaching for this match — a clear next step for your game.",
    all: "The match recap is free. Unlock every personal highlight, AI Recap and AI Coaching for this match."
  };
  const context = $("#unlockContext");
  if (context) context.textContent = copy[feature] || copy.all;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeUnlockDialog() {
  const dialog = $("#unlockDialog");
  if (!dialog) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function completeMockUnlock() {
  if (!state.session?.masked) return;
  state.entitlements[state.session.masked] = true;
  saveState();
  closeUnlockDialog();
  applyRecapAuth();
  showToast("Full access unlocked");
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

  const liveVideo = $("#liveVideo");
  if (stage === "live") {
    liveVideo?.play().catch(() => {});
  } else {
    liveVideo?.pause();
  }
  syncLiveState();
}

function prepareCheckinStage() {
  if (formMode !== "new" || formPlayerId) {
    formMode = "new";
    formPlayerId = null;
    clearCheckinErrors();
    syncCheckinForm();
  }
  openCheckinForm();
}

function setStage(stage, updateHistory = true) {
  if (!STAGES.includes(stage)) return;
  const previousStage = currentStage;
  currentStage = stage;
  updateStageUI(stage);
  if (stage === "checkin") {
    if (previousStage !== "checkin") prepareCheckinStage();
    else openCheckinForm();
  }

  if (updateHistory) {
    const url = new URL(window.location.href);
    if (stage === "checkin") url.searchParams.delete("stage");
    else url.searchParams.set("stage", stage);
    window.history.replaceState({}, "", url);
  }
}

/* ── Live video controls ─────────────────────────────────── */

function syncLiveState() {
  const player = $("#livePlayer");
  const video = $("#liveVideo");
  const toggle = $("#livePlayToggle");
  if (!player || !video) return;
  const playing = !video.paused && !video.ended && currentStage === "live";
  player.dataset.playing = String(playing);
  if (toggle) toggle.setAttribute("aria-label", playing ? "Pause live preview" : "Play live preview");
}

function toggleLivePlayback() {
  const video = $("#liveVideo");
  if (!video) return;
  if (video.paused) video.play().catch(() => {});
  else video.pause();
}

/* ── Clip dialog ─────────────────────────────────────────── */

function openClip(title, meta) {
  const dialog = $("#clipDialog");
  if (!dialog) return;
  $("#dialogTitle").textContent = title || "Match highlights";
  $("#dialogMeta").textContent = meta || "XbotGo UniLink";
  const video = $("#dialogVideo");
  if (video) {
    video.currentTime = 0;
    video.play().catch(() => {});
  }
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeClip() {
  const dialog = $("#clipDialog");
  if (!dialog) return;
  $("#dialogVideo")?.pause();
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

/* ── Copy ────────────────────────────────────────────────── */

async function copyUniLink() {
  const preview = new URL(`${window.location.origin}${basePath}u/${match.code}/`);
  if (params.get("d")) preview.searchParams.set("d", params.get("d"));
  if (currentStage !== "checkin") preview.searchParams.set("stage", currentStage);
  const fallbackURL = `https://xbotgo.com/u/${match.code}`;
  const value = window.location.protocol === "file:" ? fallbackURL : preview.href;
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
  showToast("UniLink copied");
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

  $("#otpForm")?.addEventListener("submit", handleOtpSubmit);
  $("#otpResendBtn")?.addEventListener("click", handleOtpResend);
  $("#otpChangeBtn")?.addEventListener("click", handleOtpChangeContact);
  $("#otpContact")?.addEventListener("input", clearOtpContactError);
  $("#otpCode")?.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
    clearOtpCodeError();
  });
  $("#recapSignOut")?.addEventListener("click", signOutRecap);

  document.addEventListener("click", (event) => {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) copyUniLink();

    const unlockTrigger = event.target.closest("[data-unlock-feature]");
    if (unlockTrigger) {
      openUnlockDialog(unlockTrigger.dataset.unlockFeature);
      return;
    }

    const clipButton = event.target.closest("[data-clip-title]");
    if (clipButton) openClip(clipButton.dataset.clipTitle, clipButton.dataset.clipMeta);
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
  $("#unlockClose")?.addEventListener("click", closeUnlockDialog);
  $("#unlockButton")?.addEventListener("click", completeMockUnlock);
  $("#unlockDialog")?.addEventListener("click", (event) => {
    if (event.target === $("#unlockDialog")) closeUnlockDialog();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if ($("#unlockDialog")?.open) closeUnlockDialog();
      if ($("#clipDialog")?.open) closeClip();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea" || event.target?.isContentEditable) return;
    const byKey = { "1": "checkin", "2": "live", "3": "postgame" };
    if (byKey[event.key] && byKey[event.key] !== currentStage) {
      event.preventDefault();
      setStage(byKey[event.key]);
      showToast(`Stage: ${STAGE_LABELS[byKey[event.key]]}`);
    }
  });
}

/* ── Unavailable link ────────────────────────────────────── */

function initUnavailable() {
  body.dataset.linkState = "unavailable";
  document.title = "Link unavailable · XbotGo UniLink";
  $$("[data-stage-panel]").forEach((panel) => { panel.hidden = true; });
  const unavailable = $("#linkUnavailable");
  if (unavailable) unavailable.hidden = false;

  const cleanPath = window.location.pathname.replace(/index\.html$/i, "");
  const linkMatch = cleanPath.match(/\/u\/([a-zA-Z0-9]+)\/?$/);
  if (linkMatch) {
    $$('[data-bind="code"]').forEach((node) => { node.textContent = linkMatch[1].toLowerCase(); });
  } else {
    const browserUrl = $(".browser-url");
    if (browserUrl) browserUrl.textContent = "xbotgo.com";
  }
}

function init() {
  prepareMatch();
  if (linkUnavailable) {
    initUnavailable();
    return;
  }

  body.dataset.linkState = "available";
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
  applyRecapAuth();
  wireEvents();
  setStage(currentStage, false);
  syncLiveState();
}

init();
