# 👑 Starlight Crown

**An interactive AI fairytale.** You fell asleep an ordinary 16-year-old girl, and woke up as Princess Seraphine of Solmere, the only person the kingdom's magical Sunstone answers to. Chat with the people around you, make choices, and write your own story.

**▶ Play it:** https://lugrindelwald.github.io/starlight-crown/

![Title screen](docs/title-screen.png)
![Story screen](docs/story-screen.png)

## ✨ Features

- **AI storytelling.** Each turn, an AI writes a short new scene with narration and character dialogue.
- **Chat with characters.** Pick *Talk to King Aldric / Dame Isolde / Lucien* and type what you want to say, or type any action you like.
- **Choices.** Three suggested choices every turn if you don't feel like typing.
- **Auto-save.** Progress is saved in your browser. **Export** and **Import** let you keep a save file or move it to another device.
- **Fairytale look.** Floating sparkles, star bursts when you choose, and original illustrated character portraits.
- **Bring your own key.** Uses a free [Groq](https://console.groq.com) API key that stays in your browser.

## 🏰 The cast

| | Character | Who they are |
|---|---|---|
| 🌹 | **Seraphine** (you) | 16, the "Dawnbearer" princess. Secretly a girl from our world, reborn here. |
| 👑 | **King Aldric** | Your loving, duty-bound father. Worried about the dimming Sunstone. |
| 🧺 | **Dame Isolde** | Your raven-haired maid and caretaker. The first to notice you've changed. |
| 🦅 | **Lucien** | Your closest friend, a young lord and royal falconer with a falcon named Damon. He knows the palace's secret corridors... and maybe a secret about you. |

All characters, names, and art are original.

## 🔑 How to play

1. Get a free API key at [console.groq.com/keys](https://console.groq.com/keys) (sign up, then **Create API Key**, then copy it).
2. Open the game and click **⚙ Settings & AI key**.
3. Paste the key, click **Test key**, then **Save**.
4. Click **Begin a new story**.

**Is my key safe?** It is saved only in your own browser (`localStorage`) and sent only to Groq. It is never put in save files or uploaded anywhere else. On a shared computer, use **Forget my key** when you're done.

## 🛠 How it works (for the curious)

It's a **static website**: just HTML, CSS, and JavaScript, with no server and no build step. GitHub Pages hosts it for free.

```
index.html          the page layout (title screen, game screen, settings)
css/style.css       all the colors, fonts, and animations
js/story.js         ⭐ the story bible: world, characters, and the AI's instructions
js/api.js           sends your turn to Groq and reads the answer
js/app.js           the game loop: shows scenes, handles choices and typing
js/save.js          saving, exporting, and importing progress
js/portraits.js     shows the character portraits (images in img/portraits/)
js/sparkles.js      the floating sparkle effect
```

**Each turn:**

1. Your choice or message is added to the story log.
2. `app.js` builds a message for the AI. It includes the story rules from `story.js`, a short list of key facts remembered so far, and only the **last 8 entries** of the story, which keeps it cheap.
3. The AI replies in a fixed JSON shape: `location`, `beats` (narration and speech), `choices`, and one `memory` fact.
4. The app shows the new scene, saves it, and waits for you.

**Prompt engineering notes.** The system prompt in `js/story.js` asks for short scenes (80–140 words) and exactly 3 choices. It also tells the AI never to speak for the player and to keep the mystery of the reborn princess going. Lucien's secrets unlock in stages: the AI only learns about the hidden corridors after he has talked in 6 scenes, and about his secret after 14, so it can't spoil them early (`LUCIEN_UNLOCK` in `js/story.js`). The reply has to be JSON (`response_format: json_object`) so the app can always read it safely. AI text is shown with `textContent`, never as HTML.

**Saving free-tier limits.** The model is `openai/gpt-oss-120b` with `reasoning_effort: "low"` and a 900-token cap. Groq's free tier allows roughly 1,000 requests a day on this model ([current limits](https://console.groq.com/docs/rate-limits)). If you hit the limit, the game shows a friendly message and a **Retry** button.

## 🚀 Run it yourself

Because it uses JavaScript modules, open it through a tiny local server, not by double-clicking the file:

```bash
git clone https://github.com/lugrindelwald/starlight-crown.git
cd starlight-crown
python3 -m http.server 8000
# then open http://localhost:8000
```

**Make it your own:**

- Change the story, characters, or opening scene in `js/story.js`.
- Change the colors at the top of `css/style.css`.

## 🗺 Ideas for later

- **Free turns for visitors without a key.** A tiny [Cloudflare Worker](https://workers.cloudflare.com/) could hold the owner's key and give each visitor a few turns. The code is ready: set `PROXY_URL` in `js/api.js`.
- Chapters and a story map.
- Friendship meters for each character.
- Read-aloud voices.

## 📄 License

MIT. Made with 💖 as a portfolio project.
