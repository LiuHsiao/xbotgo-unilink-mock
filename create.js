/* XbotGo UniLink mock generator.
   Fixture details travel in the `d` query parameter, so a generated link works
   from GitHub Pages (or any static host) without a backend. */

const basePath = window.XBOTGO_BASE_PATH || "/";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const STAGES = {
  checkin: "Check-in",
  live: "Live",
  postgame: "Analysis & Video"
};

let toastTimer = null;
let generatedLink = "";

function codeForTitle(title) {
  const normalized = (String(title).toLowerCase().match(/[\p{L}\p{N}]/gu) || []).join("");
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function encodeConfig(config) {
  const bytes = new TextEncoder().encode(JSON.stringify(config));
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function cleanField(value, fallbackValue, maxLength) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return (text || fallbackValue).slice(0, maxLength);
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error("clipboard unavailable");
    }
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    try { document.execCommand("copy"); } catch (_) {}
    helper.remove();
  }
}

function setResultVisible(visible) {
  $("#createForm").hidden = visible;
  $("#createResult").hidden = !visible;
  if (visible) {
    $("#createResult").scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    $("#homeTeam").focus();
  }
}

function generateLink() {
  const home = cleanField($("#homeTeam")?.value, "", 18);
  const away = cleanField($("#awayTeam")?.value, "", 18);
  if (!home || !away) {
    showToast("Add both team names first");
    ($("#homeTeam")?.value.trim() ? $("#awayTeam") : $("#homeTeam"))?.focus();
    return;
  }

  const date = cleanField($("#matchDate")?.value, "Today · 15:30", 28);
  const venue = cleanField($("#matchVenue")?.value, "Greenfield Pitch 2", 34);
  const format = $("#matchFormat")?.value || "11v11 Full Pitch";
  const stage = $("#startStage")?.value || "checkin";

  const code = codeForTitle(`${home} vs ${away}`);
  const config = { home, away, date, venue, format };
  const link = new URL(`${window.location.origin}${basePath}u/${code}`);
  link.searchParams.set("d", encodeConfig(config));
  if (stage !== "checkin") link.searchParams.set("stage", stage);

  generatedLink = link.href;
  $("#resultShort").textContent = `xbotgo.com/u/${code}`;
  $("#resultUrl").textContent = generatedLink;
  $("#resultStage").textContent = STAGES[stage] || STAGES.checkin;
  $("#resultOpen").href = generatedLink;
  setResultVisible(true);
}

function wireEvents() {
  $$(".stage-pick").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".stage-pick").forEach((item) => item.classList.toggle("is-active", item === button));
      $("#startStage").value = button.dataset.stagePick;
    });
  });

  $("#createForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    generateLink();
  });

  $("#createAgain")?.addEventListener("click", () => {
    setResultVisible(false);
  });

  $("#resultCopy")?.addEventListener("click", async () => {
    if (!generatedLink) return;
    await copyText(generatedLink);
    showToast("Mock link copied");
    const button = $("#resultCopy");
    if (button) {
      button.innerHTML = `<svg class="ico"><use href="#i-check"></use></svg> Copied`;
      window.setTimeout(() => {
        button.innerHTML = `<svg class="ico"><use href="#i-copy"></use></svg> Copy link`;
      }, 1800);
    }
  });

  $("#resultCopyIcon")?.addEventListener("click", async () => {
    if (!generatedLink) return;
    await copyText(generatedLink);
    showToast("Mock link copied");
  });
}

wireEvents();
