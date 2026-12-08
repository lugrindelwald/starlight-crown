// ============================================================
//  story.js — the story "bible": world, characters, and the
//  instructions (prompt) we send to the AI every turn.
//  Want to change the story? This is the file to edit!
// ============================================================

export const GAME_TITLE = "Starlight Crown";

export const WORLD = {
  kingdom: "Solmere",
  capital: "Brightwater",
  premise:
    "A 16-year-old girl from our modern world fell asleep one ordinary night and woke up " +
    "in the body of Princess Seraphine of Solmere, the 'Dawnbearer' — the only person the " +
    "kingdom's ancient Sunstone answers to. Without her, the Sunstone dims and the realm's " +
    "magic (glowing gardens, singing fountains, flying lanterns) fades. Nobody knows she is " +
    "a newcomer inside the princess. She has only scattered, dreamlike flashes of the real " +
    "Seraphine's memories. The Festival of First Light, where the Dawnbearer must relight the " +
    "Sunstone in front of the whole kingdom, is seven days away.",
};

// Each character has a short description for the AI and
// matching look of the illustrated portraits (see img/portraits/).
export const CHARACTERS = {
  seraphine: {
    name: "Seraphine",
    title: "Princess of Solmere, the Dawnbearer",
    isPlayer: true,
    desc:
      "The player character. 16 years old. Long golden-blonde hair, rose-and-ivory gowns, " +
      "a small star-shaped tiara. Inside, she is a modern girl secretly reborn here.",
  },
  aldric: {
    name: "King Aldric",
    title: "King of Solmere, Seraphine's father",
    desc:
      "Tall, warm, with a neatly trimmed blonde beard and a sun-gold crown. Loving but " +
      "burdened by duty; he lost his queen years ago and is fiercely protective of his " +
      "daughter. Speaks formally, softens when alone with her. Hides worry about the dimming Sunstone.",
  },
  isolde: {
    name: "Dame Isolde",
    title: "Seraphine's lady's maid and caretaker",
    desc:
      "Late twenties, the princess's devoted maid and caretaker since childhood, not a " +
      "soldier. Raven-black hair in a long braid over one shoulder (the ONLY non-blonde of " +
      "the main cast), green eyes, a deep-green maid's uniform with a white collar and apron. " +
      "Dry humor, endlessly patient, notices everything — she is the first to sense that " +
      "'something about the princess has changed'. Caring like an older sister.",
  },
  lucien: {
    name: "Lucien",
    title: "Seraphine's closest friend, a young lord and the royal falconer",
    // Only his everyday self. His secrets are added later, step by step (see LUCIEN_STAGES).
    desc:
      "17, a young noble who serves as the King's falconer (falconry is a noble art in " +
      "Solmere). Sunny blonde hair that never stays neat, green eyes, a blue falconer's doublet, " +
      "and a small brown falcon named Damon on his shoulder. Seraphine's closest friend since " +
      "childhood: cheerful, teasing, brave, fiercely loyal. Slowly, shyly falling in love with " +
      "her, but would never say so.",
  },
};

// ------------------------------------------------------------
// Lucien opens up slowly. The AI only learns his secrets once he
// has talked in enough scenes, so it can't reveal them too early.
// ------------------------------------------------------------
export const LUCIEN_UNLOCK = { stage2: 6, stage3: 14 }; // scenes where Lucien speaks

export function lucienStage(scenesWithLucien) {
  if (scenesWithLucien >= LUCIEN_UNLOCK.stage3) return 3;
  if (scenesWithLucien >= LUCIEN_UNLOCK.stage2) return 2;
  return 1;
}

const LUCIEN_STAGES = {
  1:
    "LUCIEN RIGHT NOW: he is simply her cheerful, teasing best friend, light-hearted and " +
    "uncomplicated. Do not give him any hidden plot or mystery yet.",
  2:
    "LUCIEN RIGHT NOW: he knows the palace's secret underground corridors better than anyone " +
    "and may offer to show her one. He has started to suspect the princess 'isn't quite herself' " +
    "and slips in playful little tests ('remember when we...?'), but he stays her loyal friend. " +
    "He keeps no other secrets yet.",
  3:
    "LUCIEN RIGHT NOW: he knows the secret underground corridors and suspects she isn't quite " +
    "herself, but he stays her loyal friend. SECRET: the night before the player woke up, the real " +
    "Seraphine gave him a sealed letter 'for whoever wakes up in my place' and made him promise to " +
    "hide it until he was sure he could trust that person. He has never opened it. Reveal it very " +
    "slowly: at first only small hints that he is keeping something 'from before' for her. He hands " +
    "over the letter only after real trust has grown over several scenes, for example when she is " +
    "honest with him about who she really is or asks him directly.",
};

export const OPENING = {
  location: "The Rose Bedchamber, Brightwater Palace",
  beats: [
    {
      type: "narration",
      text:
        "Sunlight pours through tall windows of stained glass, scattering colors across a " +
        "canopy bed draped in pale pink silk. You were asleep in your own room a moment ago. " +
        "Now a mirror across the room shows a stranger: golden hair spilling over a lace " +
        "nightgown, a delicate star-shaped mark glowing faintly on your wrist.",
    },
    {
      type: "speech",
      speaker: "Dame Isolde",
      text:
        "Your Highness? You cried out in your sleep. ...You're looking at that mirror as if " +
        "you've never seen your own face before.",
    },
    {
      type: "narration",
      text:
        "Through the open window, a falcon screeches, and a familiar-sounding voice calls up " +
        "from the gardens below: \"Sera! Are you finally awake?\"",
    },
  ],
  choices: [
    "Pretend everything is fine and ask Isolde what day it is",
    "Rush to the window to see who is calling",
    "Quietly admit to Isolde that you don't remember anything",
  ],
};

// ------------------------------------------------------------
// The "system prompt": rules the AI follows on every turn.
// Short = fewer tokens = more free turns per day.
// ------------------------------------------------------------
export function buildSystemPrompt(playerName, { lucien = 1 } = {}) {
  // The player can rename the princess in Settings, so swap the
  // default name everywhere the AI reads it.
  const named = (text) => text.replaceAll("Seraphine", playerName);
  const cast = Object.values(CHARACTERS)
    .map((c) => `- ${c.isPlayer ? playerName : c.name} (${named(c.title)}): ${named(c.desc)}`)
    .join("\n");

  return `You are the narrator of "${GAME_TITLE}", an interactive fairytale novella in the style of a classic animated princess film: warm, magical, romantic-but-innocent, gently funny, with sparkling imagery. Suitable for ages 12+.

WORLD: Kingdom of ${WORLD.kingdom}, capital ${WORLD.capital}. ${named(WORLD.premise)}

CAST:
${cast}

${named(LUCIEN_STAGES[lucien] || LUCIEN_STAGES[1])}

RULES:
- The player IS ${playerName}. Write narration in second person ("you"). Never speak or decide for the player.
- The princess's name is ${playerName}. Everyone calls her ${playerName} (or a short, affectionate form of it). Never call her by any other name.
- Each reply continues the story by ONE short scene: 2-4 beats, about 80-140 words total.
- Characters speak in their own voice and personality. Only use the cast above plus minor unnamed extras (maids, guards, townsfolk).
- Keep the mystery of the reborn princess alive; reveal it slowly.
- Romance is slow, sweet and innocent: shy glances, blushes, at most holding hands. Nothing adult.
- If the player speaks to a specific character, that character answers.
- Stay in the fantasy world. If the player tries something out-of-world or inappropriate, gently steer the story back.
- Offer exactly 3 short, distinct choices (max 12 words each) for what the player could do next.

Reply with ONLY valid JSON, no markdown, in this shape:
{"location":"short place name","beats":[{"type":"narration","text":"..."},{"type":"speech","speaker":"Dame Isolde","text":"..."}],"choices":["...","...","..."],"memory":"one short sentence of an important new fact to remember, or empty string"}`;
}
