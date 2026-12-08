// ============================================================
//  portraits.js — original character portraits drawn with SVG
//  code (no copied art). Each portrait is a small drawing made
//  of circles and curves, so it stays crisp at any size.
// ============================================================

const GOLD_HAIR = "#f5cf6b";
const GOLD_HAIR_DARK = "#d9a93f";
const SKIN = "#fde3cf";

function face({ eyes = "#4a7bd0", lashes = false } = {}) {
  return `
    <ellipse cx="50" cy="52" rx="17" ry="20" fill="${SKIN}"/>
    <ellipse cx="43" cy="53" rx="2.6" ry="3.4" fill="${eyes}"/>
    <ellipse cx="57" cy="53" rx="2.6" ry="3.4" fill="${eyes}"/>
    <circle cx="44" cy="52" r="0.9" fill="#fff"/>
    <circle cx="58" cy="52" r="0.9" fill="#fff"/>
    ${lashes ? `<path d="M39.5 50 l-1.6 -1.4 M60.5 50 l1.6 -1.4" stroke="#5a3b2a" stroke-width="0.9"/>` : ""}
    <ellipse cx="40" cy="60" rx="3" ry="1.6" fill="#f7a8b8" opacity=".6"/>
    <ellipse cx="60" cy="60" rx="3" ry="1.6" fill="#f7a8b8" opacity=".6"/>
    <path d="M46 63 q4 3 8 0" stroke="#c2566b" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
}

function frame(id, bgA, bgB, inner) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs><radialGradient id="bg-${id}" cx="50%" cy="35%" r="70%">
      <stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></radialGradient></defs>
    <circle cx="50" cy="50" r="49" fill="url(#bg-${id})"/>
    <g clip-path="circle(49px at 50px 50px)">${inner}</g>
  </svg>`;
}

export const PORTRAITS = {
  seraphine: frame("sera", "#fff1f8", "#f4b8d4", `
    <path d="M28 52 q-6 30 4 48 h36 q10 -18 4 -48 q-2 -26 -22 -26 q-20 0 -22 26z" fill="${GOLD_HAIR}"/>
    <path d="M24 100 q4 -18 26 -20 q22 2 26 20z" fill="#f7a6c8"/>
    <path d="M38 82 q12 8 24 0" stroke="#fff" stroke-width="2" fill="none"/>
    ${face({ lashes: true })}
    <path d="M32 46 q4 -20 18 -20 q14 0 18 20 q-8 -10 -18 -9 q-10 -1 -18 9z" fill="${GOLD_HAIR}"/>
    <path d="M40 30 l3 -7 l3 5 l4 -8 l4 8 l3 -5 l3 7z" fill="#fff6c9" stroke="#e7b94c" stroke-width="0.8"/>
    <circle cx="50" cy="22" r="1.6" fill="#ff8fc0"/>`),

  aldric: frame("king", "#fff7e0", "#e8c36a", `
    <path d="M22 100 q4 -20 28 -22 q24 2 28 22z" fill="#7a2f4a"/>
    <path d="M30 86 q20 8 40 0 l2 14 h-44z" fill="#fff" opacity=".9"/>
    <path d="M36 80 l14 10 l14 -10" stroke="${GOLD_HAIR_DARK}" stroke-width="3" fill="none"/>
    <path d="M30 50 q-2 -22 20 -24 q22 2 20 24 q-4 -8 -20 -9 q-16 1 -20 9z" fill="${GOLD_HAIR}"/>
    ${face({ eyes: "#3d6aa8" })}
    <path d="M34 60 q2 18 16 20 q14 -2 16 -20 q-6 8 -16 8 q-10 0 -16 -8z" fill="${GOLD_HAIR}"/>
    <path d="M45 64 q5 -2 10 0" stroke="${GOLD_HAIR_DARK}" stroke-width="2" fill="none"/>
    <path d="M33 30 l4 -12 l6 7 l7 -11 l7 11 l6 -7 l4 12z" fill="#f6c843" stroke="#b8862b" stroke-width="1"/>
    <circle cx="50" cy="20" r="2" fill="#e04a6a"/>`),

  isolde: frame("isolde", "#eaf6f8", "#7fb3c2", `
    <path d="M62 40 q14 20 8 60 h-8 q4 -30 -6 -50z" fill="#2b2530"/>
    <path d="M22 100 q2 -20 28 -22 q26 2 28 22z" fill="#9fb6cc"/>
    <path d="M30 86 q20 -6 40 0" stroke="#e8f0f7" stroke-width="3" fill="none"/>
    <path d="M24 100 q2 -12 8 -18 l4 18z M76 100 q-2 -12 -8 -18 l-4 18z" fill="#1f6b72"/>
    ${face({ eyes: "#3a7d5c" })}
    <path d="M32 50 q0 -24 18 -24 q18 0 18 24 q-6 -12 -18 -12 q-12 0 -18 12z" fill="#2b2530"/>
    <path d="M44 46 l4 -1.5 M56 46 l-4 -1.5" stroke="#2b2530" stroke-width="1.4"/>`),

  lucien: frame("lucien", "#f1f8ec", "#a9d59a", `
    <path d="M22 100 q4 -20 28 -22 q24 2 28 22z" fill="#3e6fa8"/>
    <path d="M44 80 l6 8 l6 -8" fill="#fff"/>
    <path d="M66 86 q8 -2 10 6" stroke="#8a5a2b" stroke-width="3" fill="none"/>
    ${face({ eyes: "#4f8a3c" })}
    <path d="M31 50 q-2 -26 19 -25 q21 -1 19 25 q-3 -6 -6 -7 l-2 4 l-3 -7 l-4 5 l-3 -6 l-4 6 l-3 -5 l-4 7 q-6 0 -9 3z" fill="${GOLD_HAIR}"/>
    <path d="M60 28 q8 -6 12 -2" stroke="${GOLD_HAIR_DARK}" stroke-width="2" fill="none"/>`),

  narrator: frame("narr", "#fbf4ff", "#c9b3f0", `
    <path d="M50 22 l6 18 l18 0 l-14 11 l5 18 l-15 -11 l-15 11 l5 -18 l-14 -11 l18 0z" fill="#fff6c9" stroke="#e7b94c" stroke-width="1.2"/>`),
};

/** Finds the portrait for a speaker name the AI wrote, e.g. "King Aldric". */
export function portraitFor(speaker = "") {
  const s = speaker.toLowerCase();
  if (s.includes("aldric") || s.includes("king")) return PORTRAITS.aldric;
  if (s.includes("isolde")) return PORTRAITS.isolde;
  if (s.includes("lucien")) return PORTRAITS.lucien;
  if (s.includes("seraphine") || s.includes("sera") || s.includes("you")) return PORTRAITS.seraphine;
  return PORTRAITS.narrator;
}
