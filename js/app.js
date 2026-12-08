// ============================================================
//  app.js — the main game loop: shows the story, handles your
//  choices and typed messages, asks the AI for the next scene.
// ============================================================

import { CHARACTERS, OPENING, buildSystemPrompt, lucienStage } from "./story.js";
import { generateScene, listModels, DEFAULT_MODEL, FALLBACK_MODELS, PROXY_URL } from "./api.js";
import { portrait, portraitFor } from "./portraits.js";
import { loadSettings, saveSettings, loadGame, saveGame, exportGame, importGame } from "./save.js";
import { burst, setSparkles } from "./sparkles.js";

const HISTORY_TURNS = 8; // how many recent entries the AI sees (fewer = cheaper)
const MAX_MEMORIES = 12;

const $ = (id) => document.getElementById(id);
let settings = loadSettings();
let state = null; // { playerName, log: [...], memories: [...] }
let busy = false;

// ---------------- screens ----------------
function showTitle() {
  $("game-screen").hidden = true;
  $("title-screen").hidden = false;
  $("btn-continue").hidden = !loadGame();
}

function showGame() {
  $("title-screen").hidden = true;
  $("game-screen").hidden = false;
  renderAll();
}

function newGame() {
  if (loadGame() && !confirm("Start over? Your current story will be replaced.")) return;
  const nick = settings.playerName === "Seraphine" ? "Sera" : settings.playerName;
  const opening = JSON.parse(JSON.stringify(OPENING).replaceAll("Sera!", `${nick}!`));
  state = {
    playerName: settings.playerName,
    log: [{ kind: "scene", scene: { ...opening, memory: "" } }],
    memories: [],
  };
  saveGame(state);
  showGame();
}

// ---------------- rendering ----------------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // textContent = safe, never runs AI text as code
  return node;
}

function renderBeat(beat) {
  if (beat.type === "speech") {
    const row = el("div", "beat speech");
    const avatar = el("div", "avatar");
    avatar.innerHTML = speakerPortrait(beat.speaker); // our own portrait markup only, never AI text
    const bubble = el("div", "bubble");
    bubble.append(el("div", "who", beat.speaker || "Someone"), el("div", "", beat.text));
    row.append(avatar, bubble);
    return row;
  }
  return el("div", "beat narration", beat.text);
}

function speakerPortrait(name = "") {
  if (state && name.toLowerCase().includes(state.playerName.toLowerCase())) return portrait("seraphine");
  return portraitFor(name);
}

function renderPlayer(entry) {
  const row = el("div", "beat player");
  const label = entry.target ? `To ${entry.target}: “${entry.text}”` : entry.text;
  row.append(el("div", "bubble", label));
  return row;
}

function renderAll() {
  const story = $("story");
  story.replaceChildren();
  for (const entry of state.log) {
    if (entry.kind === "player") story.append(renderPlayer(entry));
    else entry.scene.beats.forEach((b) => story.append(renderBeat(b)));
  }
  const last = state.log[state.log.length - 1];
  if (last.kind === "scene") {
    renderChoices(last.scene.choices);
  } else {
    renderChoices([]);
    showRetry("The story paused here. Press Retry to continue.");
  }
  $("location").textContent = currentLocation();
  scrollDown();
}

function currentLocation() {
  for (let i = state.log.length - 1; i >= 0; i--) {
    const loc = state.log[i].scene?.location;
    if (loc) return `📍 ${loc}`;
  }
  return "";
}

function renderChoices(choices) {
  const box = $("choices");
  box.replaceChildren();
  for (const text of choices) {
    const b = el("button", "choice", text);
    b.type = "button";
    b.addEventListener("click", (e) => {
      burst(e.clientX, e.clientY);
      takeTurn({ text, viaChoice: true });
    });
    box.append(b);
  }
}

function scrollDown() {
  const story = $("story");
  requestAnimationFrame(() => (story.scrollTop = story.scrollHeight));
}

function setBusy(on) {
  busy = on;
  document.querySelectorAll(".choice, #free-form button, #free-text").forEach((n) => (n.disabled = on));
  document.querySelector(".thinking")?.remove();
  if (on) $("story").append(el("div", "thinking", "The story is being written"));
  scrollDown();
}

function showRetry(message) {
  document.querySelector(".error")?.remove();
  const box = el("div", "beat error");
  const btn = el("button", "btn small", "Retry");
  btn.type = "button";
  btn.onclick = () => {
    box.remove();
    requestNextScene();
  };
  box.append(el("span", "", message), btn);
  $("story").append(box);
  scrollDown();
}

// ---------------- talking to the AI ----------------
function takeTurn({ text, target = "", viaChoice = false }) {
  if (busy || !text.trim()) return;
  state.log.push({ kind: "player", text: text.trim(), target, viaChoice });
  saveGame(state);
  $("story").append(renderPlayer(state.log[state.log.length - 1]));
  renderChoices([]);
  requestNextScene();
}

function playerLine(entry) {
  const name = state.playerName;
  if (entry.target) return `${name} says to ${entry.target}: "${entry.text}"`;
  if (entry.viaChoice) return `${name} chooses to: ${entry.text}`;
  return `${name} (free action): ${entry.text}`;
}

function buildMessages() {
  // How far Lucien has opened up depends on how many scenes he has talked in.
  const lucienScenes = state.log.filter(
    (e) => e.kind === "scene" && e.scene.beats.some((b) => /lucien/i.test(b.speaker || ""))
  ).length;
  const messages = [{ role: "system", content: buildSystemPrompt(state.playerName, { lucien: lucienStage(lucienScenes) }) }];
  if (state.memories.length) {
    messages.push({ role: "system", content: "STORY SO FAR (key facts):\n- " + state.memories.join("\n- ") });
  }
  for (const entry of state.log.slice(-HISTORY_TURNS)) {
    if (entry.kind === "player") messages.push({ role: "user", content: playerLine(entry) });
    else messages.push({ role: "assistant", content: JSON.stringify({ location: entry.scene.location, beats: entry.scene.beats }) });
  }
  return messages;
}

async function requestNextScene() {
  if (!settings.apiKey && !PROXY_URL) {
    showRetry("Add your free Groq key in Settings first, then press Retry.");
    openSettings();
    return;
  }
  setBusy(true);
  try {
    const scene = await generateScene({ apiKey: settings.apiKey, model: settings.model, messages: buildMessages() });
    state.log.push({ kind: "scene", scene });
    if (scene.memory) state.memories = [...state.memories, scene.memory].slice(-MAX_MEMORIES);
    saveGame(state);
    setBusy(false);
    scene.beats.forEach((b) => $("story").append(renderBeat(b)));
    renderChoices(scene.choices);
    $("location").textContent = currentLocation();
    scrollDown();
  } catch (err) {
    setBusy(false);
    showRetry(err.message || "Something went wrong.");
  }
}

// ---------------- settings ----------------
function fillModelSelect(models) {
  const select = $("model");
  const current = settings.model || DEFAULT_MODEL;
  const list = models.includes(current) ? models : [current, ...models];
  select.replaceChildren(...list.map((m) => {
    const o = el("option", "", m === DEFAULT_MODEL ? `${m} (recommended)` : m);
    o.value = m;
    return o;
  }));
  select.value = current;
}

function openSettings() {
  $("api-key").value = settings.apiKey;
  $("player-name").value = settings.playerName;
  $("sparkle-toggle").checked = settings.sparkles;
  $("key-status").textContent = "";
  fillModelSelect(FALLBACK_MODELS);
  if (settings.apiKey) refreshModels(settings.apiKey, true);
  $("settings").showModal();
}

async function refreshModels(key, quiet = false) {
  const status = $("key-status");
  if (!quiet) status.textContent = "Checking your key…";
  try {
    const models = await listModels(key);
    fillModelSelect(models.length ? models : FALLBACK_MODELS);
    if (!quiet) status.textContent = `✅ Your key works! ${models.length} models available.`;
  } catch (err) {
    if (!quiet) status.textContent = `❌ ${err.message}`;
  }
}

$("btn-show-key").onclick = () => {
  const input = $("api-key");
  input.type = input.type === "password" ? "text" : "password";
  $("btn-show-key").textContent = input.type === "password" ? "Show" : "Hide";
};
$("btn-test-key").onclick = () => refreshModels($("api-key").value.trim());
$("btn-forget-key").onclick = () => {
  $("api-key").value = "";
  settings.apiKey = "";
  saveSettings(settings);
  $("key-status").textContent = "Your key was removed from this browser.";
};
$("settings-form").addEventListener("submit", () => {
  settings = {
    ...settings,
    apiKey: $("api-key").value.trim(),
    model: $("model").value,
    playerName: $("player-name").value.trim() || "Seraphine",
    sparkles: $("sparkle-toggle").checked,
  };
  saveSettings(settings);
  if (state && state.playerName !== settings.playerName) {
    state.playerName = settings.playerName; // renaming mid-story updates the current story too
    saveGame(state);
  }
  setSparkles(settings.sparkles);
  toast("Settings saved ✨");
});

// ---------------- save files ----------------
$("import-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    state = await importGame(file);
    saveGame(state);
    toast("Save loaded 📜");
    showGame();
  } catch (err) {
    toast(err.message.includes("JSON") ? "That file couldn't be read." : err.message);
  }
});

function pickImport() {
  $("import-file").click();
}

// ---------------- misc ----------------
let toastTimer;
function toast(message) {
  const t = $("toast");
  t.textContent = message;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2500);
}

function renderCastRow() {
  const row = $("cast-row");
  for (const [id, c] of Object.entries(CHARACTERS)) {
    const fig = el("figure");
    fig.innerHTML = portrait(id);
    fig.append(el("figcaption", "", c.isPlayer ? "You" : c.name));
    row.append(fig);
  }
}

// ---------------- wire up buttons ----------------
$("btn-new").onclick = () => {
  if (!settings.apiKey && !PROXY_URL) toast("Tip: add your free Groq key in Settings so the story can continue.");
  newGame();
};
$("btn-continue").onclick = () => {
  state = loadGame();
  if (state) showGame();
};
$("btn-import-title").onclick = pickImport;
$("btn-import").onclick = pickImport;
$("btn-export").onclick = () => state && exportGame(state);
$("btn-settings-title").onclick = openSettings;
$("btn-settings").onclick = openSettings;
$("btn-home").onclick = showTitle;
$("free-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("free-text");
  takeTurn({ text: input.value, target: $("target").value });
  input.value = "";
});

renderCastRow();
setSparkles(settings.sparkles);
showTitle();
