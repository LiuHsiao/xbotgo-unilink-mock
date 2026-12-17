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
      { title: "Leo's best moments", meta: "4 chances created · 86% passing · 0:42", thumb: "assets/highlight-midfield.jpg" },
      { title: "Final five minutes", meta: "How the Lions held on · 0:30", thumb: "assets/highlight-team.jpg" }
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
      { title: "Leo's winner & best moments", meta: "Goal · 4 chances created · 0:42", thumb: "assets/highlight-midfield.jpg" },
      { title: "Final five minutes", meta: "Northside push for an equaliser · 0:30", thumb: "assets/highlight-team.jpg" }
    ]
  }
};

const STAGES = ["checkin", "live", "postgame"];
const STAGE_ALIASES = {
  checkin: "checkin", "check-in": "checkin", "check_in": "checkin", preg: "checkin",
  live: "live", "in-match": "live", during: "live",
  postgame: "postgame", "post-game": "postgame", "post_game": "postgame", recap: "postgame", analysis: "postgame"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const basePath = window.XBOTGO_BASE_PATH || "/";
const body = document.body;
const params = new URLSearchParams(window.location.search);
const pathCode = (window.location.pathname.match(/\/u\/([a-zA-Z0-9]+)/) || [])[1];
const fallback = MATCHES.edb8da05;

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
  if (Array.isArray(raw.roster)) {
    const accents = ["#b8f44c", "#65aaff", "#ffb45a", "#ff82b2", "#c79cff"];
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
        accent: accents[index % accents.length]
      };
    });
  }
  return result;
}

const requestedCode = (pathCode || fallback.code).toLowerCase();
const selectedBase = MATCHES[requestedCode] || fallback;
const customConfig = decodeUniLinkData(params.get("d"));
let match = JSON.parse(JSON.stringify(selectedBase));
if (customConfig) {
  const customCode = pathCode ? pathCode.toLowerCase() : codeForTitle(`${cleanConfigText(customConfig.home, selectedBase.home, 18)} vs ${cleanConfigText(customConfig.away, selectedBase.away, 18)}`);
  match = buildCustomMatch(customConfig, selectedBase, customCode);
} else if (pathCode) {
  match.code = requestedCode;
}

let currentStage = STAGE_ALIASES[(params.get("stage") || "checkin").toLowerCase()] || "checkin";
let toastTimer = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.replace("#", ""), 16);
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

/* ── Bind match text ─────────────────────────────────────── */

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

/* ── Check-in ───────────────────────────────────────────── */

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
  const rosterCount = $("#rosterCount");
  if (rosterCount) rosterCount.textContent = String(total);
}

function renderRoster() {
  const list = $("#rosterList");
  if (!list) return;
  if (!match.roster.length) {
    list.innerHTML = `
      <div class="roster-empty">
        <strong>No players yet</strong>
        <span>Tap “Not on the list? Add your details” to be the first to check in.</span>
      </div>`;
    updateCheckinSummary();
    return;
  }
  list.innerHTML = match.roster.map((player, index) => {
    const initials = player.name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
    const sub = [`#${player.number}`, player.position].filter(Boolean).join(" · ");
    const status = player.checkedIn
      ? `<span class="status"><svg class="ico"><use href="#i-check"></use></svg> Checked in</span>`
      : `<span class="status"><svg class="ico"><use href="#i-plus"></use></svg> Check in</span>`;
    return `
      <button class="player-row ${player.checkedIn ? "is-in" : "is-out"}" type="button" data-player-index="${index}"
              aria-label="${escapeHTML(player.name)}, ${escapeHTML(sub)} — ${player.checkedIn ? "checked in" : "not checked in. Tap to check in."}">
        <span class="avatar" style="background:${hexToRgba(player.accent, 0.17)};border:1px solid ${hexToRgba(player.accent, 0.32)};color:${player.accent}">${escapeHTML(initials)}</span>
        <span class="player-info">
          <span class="player-name">${escapeHTML(player.name)}</span>
          <span class="player-sub">${escapeHTML(sub)}</span>
        </span>
        ${status}
      </button>`;
  }).join("");
  updateCheckinSummary();
}

function openNewPlayerForm() {
  const form = $("#newPlayerForm");
  const button = $("#addPlayerBtn");
  if (!form || !button) return;
  form.hidden = false;
  button.hidden = true;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => form.querySelector('input[name="name"]')?.focus(), 240);
}

function closeNewPlayerForm() {
  const form = $("#newPlayerForm");
  const button = $("#addPlayerBtn");
  if (!form || !button) return;
  form.hidden = true;
  button.hidden = false;
  form.reset();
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

/* ── Post-game ───────────────────────────────────────────── */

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

/* ── Stage switching ─────────────────────────────────────── */

function updateStageUI(stage) {
  body.dataset.stage = stage;

  $$("[data-stage-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.stagePanel !== stage;
  });

  $$(".mock-stage-btn").forEach((tab) => {
    tab.setAttribute("aria-pressed", String(tab.dataset.stageTab === stage));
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

function setStage(stage, updateHistory = true) {
  if (!STAGES.includes(stage)) return;
  currentStage = stage;
  updateStageUI(stage);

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
  const preview = new URL(`${window.location.origin}${basePath}u/${match.code}`);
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

function setMockPanel(open) {
  const panel = $("#mockPanel");
  const trigger = $("#mockTrigger");
  if (!panel || !trigger) return;
  panel.hidden = !open;
  trigger.setAttribute("aria-expanded", String(open));
}

function wireEvents() {
  $$(".mock-stage-btn").forEach((button) => {
    button.addEventListener("click", () => {
      setStage(button.dataset.stageTab);
      setMockPanel(false);
      showToast(`Mock stage: ${button.querySelector("strong")?.textContent || button.dataset.stageTab}`);
    });
  });

  $("#mockTrigger")?.addEventListener("click", (event) => {
    event.stopPropagation();
    setMockPanel($("#mockPanel")?.hidden ?? false);
  });
  $("#mockClose")?.addEventListener("click", () => setMockPanel(false));

  $("#rosterList")?.addEventListener("click", (event) => {
    const row = event.target.closest(".player-row");
    if (!row) return;
    const player = match.roster[Number(row.dataset.playerIndex)];
    if (!player) return;
    if (player.checkedIn) {
      showToast(`${player.name} is already checked in`);
      return;
    }
    player.checkedIn = true;
    renderRoster();
    showToast(`${player.name} is checked in · ${match.roster.filter((item) => item.checkedIn).length} of ${match.roster.length}`);
  });

  $("#addPlayerBtn")?.addEventListener("click", openNewPlayerForm);
  $("#cancelAddBtn")?.addEventListener("click", closeNewPlayerForm);

  $("#newPlayerForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const number = String(data.get("number") || "").trim();
    const position = String(data.get("position") || "MID");
    const contact = String(data.get("contact") || "").trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isPhone = /^\+?[\d][\d\s().-]{5,}$/.test(contact);
    if (!name || !number) {
      showToast("Add your name and jersey number");
      return;
    }
    if (!contact) {
      showToast("Add your email or phone to check in");
      form.querySelector('input[name="contact"]')?.focus();
      return;
    }
    if (!isEmail && !isPhone) {
      showToast("Enter a valid email or phone number");
      form.querySelector('input[name="contact"]')?.focus();
      return;
    }
    const accents = ["#b8f44c", "#65aaff", "#ffb45a", "#ff82b2", "#c79cff"];
    match.roster.push({
      name,
      number,
      position,
      contact,
      checkedIn: true,
      accent: accents[match.roster.length % accents.length]
    });
    renderRoster();
    closeNewPlayerForm();
    showToast(`${name} is checked in`);
    window.setTimeout(() => $("#checkinHead")?.scrollIntoView({ behavior: "smooth", block: "center" }), 40);
  });

  document.addEventListener("click", (event) => {
    const copyButton = event.target.closest("[data-copy]");
    if (copyButton) copyUniLink();

    const clipButton = event.target.closest("[data-clip-title]");
    if (clipButton) openClip(clipButton.dataset.clipTitle, clipButton.dataset.clipMeta);

    const panel = $("#mockPanel");
    const trigger = $("#mockTrigger");
    if (panel && !panel.hidden && !panel.contains(event.target) && !(trigger && trigger.contains(event.target))) {
      setMockPanel(false);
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
      else setMockPanel(false);
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea" || event.target?.isContentEditable) return;
    const byKey = { "1": "checkin", "2": "live", "3": "postgame" };
    if (byKey[event.key] && byKey[event.key] !== currentStage) {
      event.preventDefault();
      setStage(byKey[event.key]);
      setMockPanel(false);
      showToast(`Mock stage: ${byKey[event.key] === "checkin" ? "Check-in" : byKey[event.key] === "live" ? "Live" : "Analysis & Video"}`);
    }
  });
}

function init() {
  bindMatchText();
  renderRoster();
  renderEvents();
  renderLiveStats();
  renderClips();
  renderInsights();
  renderStats();
  wireEvents();
  setStage(currentStage, false);
  syncLiveState();
}

init();
