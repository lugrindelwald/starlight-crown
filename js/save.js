// ============================================================
//  save.js — saving progress in the browser (localStorage) and
//  exporting / importing a save file.
// ============================================================

const SAVE_KEY = "starlight-crown:save";
const SETTINGS_KEY = "starlight-crown:settings";
const SAVE_VERSION = 1;

export function loadSettings() {
  try {
    return { apiKey: "", model: "", playerName: "Seraphine", sparkles: true, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return { apiKey: "", model: "", playerName: "Seraphine", sparkles: true };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    return isValidSave(data) ? data : null;
  } catch {
    return null;
  }
}

export function saveGame(state) {
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, version: SAVE_VERSION, savedAt: new Date().toISOString() }));
}

function isValidSave(data) {
  return !!data && typeof data === "object" && Array.isArray(data.log) && Array.isArray(data.memories);
}

/** Downloads the current save as a .json file. The API key is NOT included. */
export function exportGame(state) {
  const blob = new Blob([JSON.stringify({ ...state, version: SAVE_VERSION }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `starlight-crown-save-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Reads a save file the player picked. Resolves to the save, or throws. */
export function importGame(file) {
  return file.text().then((text) => {
    const data = JSON.parse(text);
    if (!isValidSave(data)) throw new Error("This file doesn't look like a Starlight Crown save.");
    return data;
  });
}
