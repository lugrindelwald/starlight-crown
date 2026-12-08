// ============================================================
//  api.js — talks to the AI.
//
//  Today: "Bring your own key" — the player's Groq key is sent
//  straight from their browser to Groq. It is never stored on
//  any server and never committed to GitHub.
//
//  Later (optional): set PROXY_URL to a Cloudflare Worker that
//  holds YOUR key and gives visitors a few free turns. The rest
//  of the app won't need to change.
// ============================================================

export const PROXY_URL = ""; // e.g. "https://starlight-proxy.yourname.workers.dev"

const GROQ_BASE = "https://api.groq.com/openai/v1";

// Checked against Groq's docs in Dec 2026. Older Llama models were
// retired in Aug 2026; gpt-oss-120b is Groq's recommended replacement.
export const DEFAULT_MODEL = "openai/gpt-oss-120b";
export const FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

// Keep generations short so the free tier lasts longer.
const MAX_TOKENS = 900; // includes the model's hidden "thinking"

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function endpoint(path) {
  return PROXY_URL ? `${PROXY_URL}${path}` : `${GROQ_BASE}${path}`;
}

function headers(apiKey) {
  const h = { "Content-Type": "application/json" };
  if (!PROXY_URL || apiKey) h.Authorization = `Bearer ${apiKey}`;
  return h;
}

function friendlyError(status, body) {
  if (status === 401) return "Your Groq key was not accepted. Check it in ⚙ Settings.";
  if (status === 429) return "The free AI limit was reached for now. Wait a minute (or try tomorrow) and press Retry.";
  if (status === 404) return "That AI model isn't available anymore. Pick another one in ⚙ Settings.";
  if (status >= 500) return "Groq's servers are having a moment. Press Retry in a little while.";
  return `Something went wrong (${status}). ${body?.error?.message || ""}`.trim();
}

/** Lists chat models available to this key (used by the Settings screen). */
export async function listModels(apiKey) {
  const res = await fetch(endpoint("/models"), { headers: headers(apiKey) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(friendlyError(res.status, body), res.status);
  const skip = /whisper|tts|orpheus|guard|safeguard|compound/i;
  return (body.data || [])
    .filter((m) => m.active !== false && !skip.test(m.id))
    .map((m) => m.id)
    .sort();
}

/** Sends the conversation and returns the parsed story JSON. */
export async function generateScene({ apiKey, model, messages }) {
  const payload = {
    model: model || DEFAULT_MODEL,
    messages,
    temperature: 0.9,
    max_completion_tokens: MAX_TOKENS,
    response_format: { type: "json_object" },
  };
  if (/gpt-oss/.test(payload.model)) {
    payload.reasoning_effort = "low"; // less thinking = fewer tokens
    payload.include_reasoning = false;
  }

  let res;
  try {
    res = await fetch(endpoint("/chat/completions"), {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError("Couldn't reach the AI. Check your internet connection.", 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(friendlyError(res.status, body), res.status);

  const text = body.choices?.[0]?.message?.content || "";
  return parseScene(text);
}

/** Turns the AI's text into a safe, predictable scene object. */
export function parseScene(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    try {
      data = match ? JSON.parse(match[0]) : null;
    } catch {
      data = null;
    }
  }
  if (!data || !Array.isArray(data.beats)) {
    // Fall back to showing whatever the AI wrote as plain narration.
    return { location: "", beats: [{ type: "narration", text: text.trim() || "…" }], choices: [], memory: "" };
  }
  const str = (v, max = 800) => String(v ?? "").slice(0, max);
  return {
    location: str(data.location, 80),
    beats: data.beats.slice(0, 6).map((b) => ({
      type: b.type === "speech" ? "speech" : "narration",
      speaker: str(b.speaker, 40),
      text: str(b.text),
    })),
    choices: (data.choices || []).slice(0, 3).map((c) => str(c, 120)),
    memory: str(data.memory, 200),
  };
}
