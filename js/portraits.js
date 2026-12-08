// ============================================================
//  portraits.js — character portraits. The main cast uses the
//  illustrated images in img/portraits/; the rest is drawn with SVG
//  code (no copied art). Each one is built from layers:
//  magical background → back hair → body & outfit → face →
//  front hair → crown / jewels / sparkles.
//  SVG is vector art, so it stays sharp at any size.
// ============================================================

const HAIR_GOLD = ["#fff1b8", "#f7d774", "#d9a53a"]; // light, mid, shadow
const HAIR_RAVEN = ["#5b4a6e", "#2b2233", "#15101b"];

// ---------- shared building blocks ----------

function defs(id, { sky, hair, iris, outfit }) {
  return `<defs>
    <radialGradient id="${id}-sky" cx="50%" cy="30%" r="80%">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/>
    </radialGradient>
    <radialGradient id="${id}-glow" cx="50%" cy="45%" r="50%">
      <stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-hair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hair[0]}"/><stop offset=".45" stop-color="${hair[1]}"/><stop offset="1" stop-color="${hair[2]}"/>
    </linearGradient>
    <radialGradient id="${id}-skin" cx="50%" cy="40%" r="65%">
      <stop offset="0" stop-color="#fff2e8"/><stop offset=".7" stop-color="#fcdcc7"/><stop offset="1" stop-color="#f2c2a8"/>
    </radialGradient>
    <radialGradient id="${id}-iris" cx="50%" cy="35%" r="60%">
      <stop offset="0" stop-color="${iris[0]}"/><stop offset=".6" stop-color="${iris[1]}"/><stop offset="1" stop-color="${iris[2]}"/>
    </radialGradient>
    <linearGradient id="${id}-outfit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${outfit[0]}"/><stop offset="1" stop-color="${outfit[1]}"/>
    </linearGradient>
    <linearGradient id="${id}-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#f2c650"/><stop offset="1" stop-color="#b9831f"/>
    </linearGradient>
    <linearGradient id="${id}-lips" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ef8a9f"/><stop offset="1" stop-color="#c9506c"/>
    </linearGradient>
    <clipPath id="${id}-clip"><circle cx="100" cy="100" r="98"/></clipPath>
  </defs>`;
}

function sparkle(x, y, r, color = "#fff") {
  return `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${color}"/>`;
}

function stars(list) {
  return list.map(([x, y, r]) => sparkle(x, y, r)).join("") +
    list.map(([x, y], i) => `<circle cx="${(x * 7 + i * 31) % 190 + 5}" cy="${(y * 3 + i * 17) % 70 + 8}" r="0.9" fill="#fff" opacity=".8"/>`).join("");
}

function castle(color, opacity = 0.35) {
  return `<g fill="${color}" opacity="${opacity}">
    <path d="M0 150 V128 h14 v-8 h6 v8 h10 V108 l8 -14 l8 14 v20 h10 v-6 h6 v6 h12 V150z"/>
    <path d="M128 150 V118 h8 V96 l9 -18 l9 18 v22 h8 V104 l7 -12 l7 12 v46z M176 150 v-24 h10 v-6 h6 v6 h8 v24z"/>
    <rect x="38" y="112" width="3" height="5" fill="#fff6c4" opacity=".9"/><rect x="142" y="102" width="3" height="5" fill="#fff6c4" opacity=".9"/>
  </g>`;
}

/** A big-eyed, soft animated-film style face. */
function face(id, { lashes = true, brows = "#a8772f", lips = true, browTilt = 0, age = false } = {}) {
  const eye = (cx, flip) => {
    const s = flip ? -1 : 1;
    return `
      <path d="M${cx - 11 * s} ${93} Q${cx} ${79} ${cx + 11 * s} ${91} Q${cx} ${100} ${cx - 11 * s} ${93}Z" fill="#fff"/>
      <circle cx="${cx}" cy="91" r="7.2" fill="url(#${id}-iris)"/>
      <circle cx="${cx}" cy="91.5" r="3.4" fill="#1d1426"/>
      <circle cx="${cx + 2.4 * s}" cy="88" r="2.3" fill="#fff"/>
      <circle cx="${cx - 2.6 * s}" cy="94" r="1.1" fill="#fff" opacity=".9"/>
      <path d="M${cx - 12 * s} ${93} Q${cx} ${77} ${cx + 12 * s} ${90}" stroke="#2a1a22" stroke-width="${lashes ? 2.6 : 1.8}" fill="none" stroke-linecap="round"/>
      ${lashes ? `<path d="M${cx - 11 * s} ${92} l${-4.5 * s} -3.5 M${cx - 8 * s} ${86.5} l${-3.5 * s} -4" stroke="#2a1a22" stroke-width="1.6" stroke-linecap="round"/>` : ""}
      <path d="M${cx - 10 * s} ${77 + browTilt} Q${cx} ${71} ${cx + 10 * s} ${75 - browTilt}" stroke="${brows}" stroke-width="${lashes ? 2 : 3}" fill="none" stroke-linecap="round"/>`;
  };
  return `
    <path d="M100 135 q-9 0 -12 10 h24 q-3 -10 -12 -10z" fill="#f2c2a8"/>
    <rect x="91" y="120" width="18" height="24" fill="url(#${id}-skin)"/>
    <path d="M68 82 Q66 118 100 138 Q134 118 132 82 Q130 50 100 49 Q70 50 68 82Z" fill="url(#${id}-skin)"/>
    <ellipse cx="81" cy="109" rx="8" ry="4.5" fill="#f79bb0" opacity=".45"/>
    <ellipse cx="119" cy="109" rx="8" ry="4.5" fill="#f79bb0" opacity=".45"/>
    ${eye(86, false)}${eye(114, true)}
    <path d="M99 101 q-2 6 1.5 7.5" stroke="#d99a86" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${lips
      ? `<path d="M92 117 Q96 114 100 116 Q104 114 108 117 Q100 124 92 117Z" fill="url(#${id}-lips)"/><path d="M96 116.5 q2 0.6 3 0" stroke="#fff" stroke-width=".8" opacity=".6"/>`
      : `<path d="M92 117 Q100 122 108 117" stroke="#b25a5a" stroke-width="2" fill="none" stroke-linecap="round"/>`}
    ${age ? `<path d="M74 98 q2 2 5 2 M126 98 q-2 2 -5 2" stroke="#d9a58c" stroke-width="1" fill="none"/>` : ""}`;
}

function frame(id, palette, layers) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img">
    ${defs(id, palette)}
    <g clip-path="url(#${id}-clip)">
      <rect width="200" height="200" fill="url(#${id}-sky)"/>
      ${layers}
    </g>
    <circle cx="100" cy="100" r="97" fill="none" stroke="url(#${id}-gold)" stroke-width="4"/>
  </svg>`;
}

// ---------- the cast ----------

export const PORTRAITS = {
  // Princess Seraphine — rose gown, flowing golden hair, star tiara
  seraphine: frame("sera", {
    sky: ["#fff4fb", "#f6c3dd", "#9b6fc4"], hair: HAIR_GOLD, iris: ["#a9e4ff", "#4c8fe0", "#1f4c9a"], outfit: ["#ffc4dd", "#e2669a"],
  }, `
    ${castle("#7a4f9c")}
    ${stars([[24, 30, 4], [176, 40, 5], [160, 14, 3], [40, 64, 2.5]])}
    <circle cx="100" cy="95" r="70" fill="url(#sera-glow)"/>
    <path d="M58 80 Q48 140 40 200 H160 Q152 140 142 80 Q140 36 100 34 Q60 36 58 80Z" fill="url(#sera-hair)"/>
    <path d="M30 200 Q36 158 78 150 Q100 162 122 150 Q164 158 170 200Z" fill="url(#sera-outfit)"/>
    <path d="M66 156 Q100 176 134 156" stroke="url(#sera-gold)" stroke-width="3.5" fill="none"/>
    <path d="M44 172 q8 -6 16 0 q8 6 16 0 M124 172 q8 -6 16 0 q8 6 16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
    ${face("sera")}
    <path d="M86 142 Q100 152 114 142" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="0.1 4" stroke-linecap="round"/>
    ${sparkle(100, 152, 5, "#fff6c4")}
    <path d="M62 86 Q60 46 100 42 Q140 46 138 86 Q130 62 112 60 Q118 70 116 76 Q104 62 90 62 Q92 70 86 74 Q76 66 62 86Z" fill="url(#sera-hair)"/>
    <path d="M60 90 Q52 130 64 160 M140 90 Q148 130 136 160 M70 60 Q80 50 96 52" stroke="#fff6cc" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M56 120 Q48 150 58 178 M144 120 Q152 150 142 178" stroke="${HAIR_GOLD[2]}" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M74 50 L80 34 L88 44 L94 26 L100 38 L106 26 L112 44 L120 34 L126 50 Q100 42 74 50Z" fill="url(#sera-gold)" stroke="#b9831f" stroke-width="1"/>
    <circle cx="100" cy="40" r="4" fill="#ff8fc0" stroke="#fff" stroke-width="1"/>
    <circle cx="87" cy="45" r="2.2" fill="#9ad8ff"/><circle cx="113" cy="45" r="2.2" fill="#9ad8ff"/>
    ${sparkle(100, 24, 6, "#fff")}${sparkle(132, 40, 3.5, "#fff")}${sparkle(66, 44, 3, "#fff")}`),

  // King Aldric — crimson & gold robes, ermine collar, jeweled crown, golden beard
  aldric: frame("king", {
    sky: ["#fff8e3", "#f1cf7f", "#a0562f"], hair: HAIR_GOLD, iris: ["#b6dcff", "#3f78c4", "#1c3f7a"], outfit: ["#b8324f", "#6e1630"],
  }, `
    <g opacity=".35" fill="#7a2a1e">${[20, 50, 150, 180].map((x) => `<path d="M${x - 9} 200 V70 q9 -14 18 0 V200z"/>`).join("")}</g>
    ${stars([[28, 28, 3.5], [172, 32, 4.5], [154, 60, 2.5]])}
    <circle cx="100" cy="95" r="72" fill="url(#king-glow)"/>
    <path d="M64 84 Q58 110 66 128 L134 128 Q142 110 136 84 Q132 46 100 44 Q68 46 64 84Z" fill="url(#king-hair)"/>
    <path d="M22 200 Q30 156 76 148 L100 168 L124 148 Q170 156 178 200Z" fill="url(#king-outfit)"/>
    <path d="M54 156 Q76 140 92 162 L100 178 L108 162 Q124 140 146 156 L152 176 Q126 166 112 182 H88 Q74 166 48 176Z" fill="#fffdf6"/>
    ${[[62, 160], [74, 168], [126, 160], [138, 168], [96, 176], [106, 176]].map(([x, y]) => `<path d="M${x} ${y} l1.5 -4 l1.5 4z" fill="#1d1426"/>`).join("")}
    <path d="M78 170 Q100 196 122 170" stroke="url(#king-gold)" stroke-width="4" fill="none"/>
    <circle cx="100" cy="190" r="7" fill="url(#king-gold)"/><circle cx="100" cy="190" r="3" fill="#e2405f"/>
    ${face("king", { lashes: false, brows: "#c48f2e", lips: false, age: true })}
    <path d="M70 104 Q70 146 100 156 Q130 146 130 104 Q122 126 112 124 Q100 130 88 124 Q78 126 70 104Z" fill="url(#king-hair)"/>
    <path d="M88 121 Q94 116 100 119 Q106 116 112 121 Q106 124 100 122 Q94 124 88 121Z" fill="${HAIR_GOLD[1]}" stroke="${HAIR_GOLD[2]}" stroke-width=".8"/>
    <path d="M100 126 q-6 6 -2 12" stroke="#fff3c4" stroke-width="1.5" fill="none" opacity=".7"/>
    <path d="M66 84 Q68 56 100 56 Q132 56 134 84 Q122 66 100 66 Q78 66 66 84Z" fill="url(#king-hair)"/>
    <path d="M64 62 L70 26 L84 44 L100 18 L116 44 L130 26 L136 62 Q100 54 64 62Z" fill="url(#king-gold)" stroke="#9a6a14" stroke-width="1.2"/>
    <path d="M66 58 Q100 50 134 58 L134 64 Q100 56 66 64Z" fill="#7a1630"/>
    <circle cx="100" cy="40" r="5" fill="#e2405f" stroke="#fff6c4" stroke-width="1.2"/>
    <circle cx="80" cy="50" r="3" fill="#5ab0f0"/><circle cx="120" cy="50" r="3" fill="#5ab0f0"/>
    <circle cx="70" cy="26" r="2.6" fill="#fff6c4"/><circle cx="100" cy="18" r="3" fill="#fff6c4"/><circle cx="130" cy="26" r="2.6" fill="#fff6c4"/>
    ${sparkle(100, 30, 4)}${sparkle(150, 50, 3)}`),

  // Dame Isolde — raven braid, silver armor, teal cloak, sun crest
  isolde: frame("isolde", {
    sky: ["#effbfb", "#9fd0d6", "#2f5f78"], hair: HAIR_RAVEN, iris: ["#b8f0cf", "#3e9b6c", "#1d5a3c"], outfit: ["#eef4fb", "#8ea6c0"],
  }, `
    ${castle("#1d3f55", 0.4)}
    ${stars([[24, 34, 4], [178, 28, 4], [150, 66, 2.5]])}
    <circle cx="100" cy="95" r="70" fill="url(#isolde-glow)"/>
    <path d="M62 82 Q60 112 70 130 H130 Q140 112 138 82 Q134 46 100 44 Q66 46 62 82Z" fill="url(#isolde-hair)"/>
    <path d="M14 200 Q20 160 50 150 L60 200Z M186 200 Q180 160 150 150 L140 200Z" fill="#1f7480"/>
    <path d="M36 200 Q40 160 78 150 Q100 158 122 150 Q160 160 164 200Z" fill="url(#isolde-outfit)"/>
    <path d="M36 176 Q44 150 76 148 Q70 166 52 182Z M164 176 Q156 150 124 148 Q130 166 148 182Z" fill="#d4e0ee" stroke="#7d95b0" stroke-width="1.5"/>
    <path d="M86 150 H114 L110 160 H90Z" fill="#7d95b0"/>
    <circle cx="100" cy="182" r="11" fill="url(#isolde-gold)"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${100 + Math.cos(a) * 12} ${182 + Math.sin(a) * 12} L${100 + Math.cos(a) * 17} ${182 + Math.sin(a) * 17}" stroke="#f2c650" stroke-width="2.4" stroke-linecap="round"/>`; }).join("")}
    ${face("isolde", { brows: "#2b2233", browTilt: 1.5 })}
    <path d="M64 88 Q60 50 100 48 Q140 50 136 88 Q126 64 100 62 Q74 64 64 88Z" fill="url(#isolde-hair)"/>
    <path d="M100 50 Q84 56 74 76" stroke="#6b5a80" stroke-width="2" fill="none" opacity=".8"/>
    <path d="M134 80 Q148 104 140 124 Q134 142 142 160 Q148 178 140 200" stroke="url(#isolde-hair)" stroke-width="15" fill="none" stroke-linecap="round"/>
    ${[110, 128, 146, 164, 182].map((y, i) => `<path d="M${134 + (i % 2) * 4} ${y} q6 4 12 0" stroke="#4a3b5c" stroke-width="2" fill="none"/>`).join("")}
    <circle cx="137" cy="86" r="4" fill="url(#isolde-gold)"/>
    ${sparkle(46, 120, 3)}${sparkle(160, 104, 3.5)}`),

  // Lucien — tousled blond hair, falconer's blue doublet, falcon companion
  lucien: frame("lucien", {
    sky: ["#f6fdee", "#bde3a6", "#4f8a5a"], hair: HAIR_GOLD, iris: ["#d4f7a9", "#5fa53f", "#2e6a22"], outfit: ["#5a8fd0", "#2c4f8a"],
  }, `
    <g opacity=".35" fill="#2e5a36"><path d="M0 200 V140 q20 -40 44 -10 q16 -30 40 0 V200z"/><path d="M120 200 V130 q24 -40 48 -8 q16 -20 32 4 V200z"/></g>
    ${stars([[26, 30, 3.5], [174, 26, 4.5], [150, 54, 2.5], [40, 70, 2]])}
    <circle cx="100" cy="95" r="70" fill="url(#lucien-glow)"/>
    <path d="M28 200 Q34 156 78 148 Q100 158 122 148 Q166 156 172 200Z" fill="url(#lucien-outfit)"/>
    <path d="M84 148 L100 170 L116 148 L110 146 L100 160 L90 146Z" fill="#fffdf6"/>
    <path d="M62 152 L132 200" stroke="#8a5a2b" stroke-width="7"/><circle cx="76" cy="162" r="4.5" fill="url(#lucien-gold)"/>
    <path d="M34 200 Q44 176 64 168" stroke="#9cc3f0" stroke-width="2" fill="none" opacity=".6"/>
    ${face("lucien", { lashes: false, brows: "#c48f2e", lips: false })}
    <path d="M100 118 q5 3 9 -1" stroke="#b25a5a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M62 92 Q54 50 98 44 Q146 44 140 94 Q136 74 128 70 L126 80 L118 64 L112 76 L104 60 L96 74 L88 62 L84 76 L76 66 L74 80 Q66 80 62 92Z" fill="url(#lucien-hair)"/>
    <path d="M78 52 Q92 42 112 46 M120 50 Q132 56 136 70" stroke="#fff6cc" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>
    <path d="M104 42 Q112 30 122 34" stroke="${HAIR_GOLD[2]}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="translate(150 132)">
      <path d="M-14 14 Q-16 -6 0 -12 Q14 -8 12 8 Q6 22 -14 14Z" fill="#8a5a33"/>
      <path d="M-12 12 Q-6 -2 8 4 Q4 14 -12 12Z" fill="#c99a62"/>
      <circle cx="0" cy="-12" r="8" fill="#6b4426"/><path d="M-6 -10 Q0 -2 6 -10" fill="#f3e2c4"/>
      <circle cx="2.5" cy="-14" r="2.2" fill="#1d1426"/><circle cx="3.2" cy="-14.8" r=".8" fill="#fff"/>
      <path d="M6 -13 l6 2 l-5 2z" fill="#f2c650"/>
      <path d="M-14 14 l-6 10 M-10 15 l-4 10" stroke="#6b4426" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    ${sparkle(124, 30, 4)}${sparkle(52, 52, 3)}`),

  // The narrator — a glowing star
  narrator: frame("narr", {
    sky: ["#fffaff", "#d9c4f5", "#7a5bb5"], hair: HAIR_GOLD, iris: HAIR_GOLD, outfit: HAIR_GOLD,
  }, `
    ${stars([[40, 50, 5], [160, 60, 4], [60, 150, 4], [150, 150, 5]])}
    <circle cx="100" cy="100" r="60" fill="url(#narr-glow)"/>
    <path d="M100 44 L114 84 L156 84 L122 108 L135 150 L100 124 L65 150 L78 108 L44 84 L86 84Z" fill="url(#narr-gold)" stroke="#fff6c4" stroke-width="2"/>`),
};

// The four main characters use illustrated portraits (img/portraits/).
// The narrator star is still drawn in SVG code below.
const IMAGES = {
  seraphine: { src: "img/portraits/seraphine.jpg", alt: "Princess Seraphine" },
  aldric: { src: "img/portraits/aldric.jpg", alt: "King Aldric" },
  isolde: { src: "img/portraits/isolde.jpg", alt: "Dame Isolde" },
  lucien: { src: "img/portraits/lucien.jpg", alt: "Lucien" },
};

// Every copy on the page needs its own gradient ids, otherwise a
// hidden copy can "steal" the colors from a visible one.
let copies = 0;
export function portrait(key) {
  const img = IMAGES[key];
  if (img) return `<img class="portrait-img" src="${img.src}" alt="${img.alt}" width="512" height="512" loading="lazy" decoding="async">`;
  const n = ++copies;
  return PORTRAITS[key].replace(/id="([\w-]+)"/g, `id="$1-${n}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1-${n})`);
}

/** Finds the portrait for a speaker name the AI wrote, e.g. "King Aldric". */
export function portraitFor(speaker = "") {
  const s = speaker.toLowerCase();
  if (s.includes("aldric") || s.includes("king")) return portrait("aldric");
  if (s.includes("isolde")) return portrait("isolde");
  if (s.includes("lucien")) return portrait("lucien");
  if (s.includes("seraphine") || s.includes("sera") || s.includes("you")) return portrait("seraphine");
  return portrait("narrator");
}
