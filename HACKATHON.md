# Cosmo Hacks 2026 — PadhAI Submission

**Hackathon:** Cosmo Hacks 2026  
**Hackathon Period:** December 18, 2026 – January 18, 2027  
**Division:** Middle & High School (Ages 13–18)  
**Team:** Aditya Choudhary (Solo Developer)  
**Project:** PadhAI — AI-Powered Study Workspace  
**Repository:** [github.com/Aditya-cyber-hind/PadhAI](https://github.com/Aditya-cyber-hind/PadhAI)  
**Live Application:** [padh-aiaditya.vercel.app](https://padh-aiaditya.vercel.app/)

---

## 1. Organizer Permission and Existing Project Disclosure

PadhAI is an existing open-source project that was developed and published before Cosmo Hacks 2026. Before participating, I contacted the hackathon organizers to confirm whether I could use PadhAI as my starting platform and develop substantial new features during the official hackathon period.

The organizers explicitly approved this approach:

> "Yes thats fine. You can use your existing app as long as a substantial amount of new work is done during the hackathon. Just make sure to clearly document what's new through commit history. You can use the same repo also."

**Proof of permission:** [`docs/permission.png`](./docs/permission.png)

In accordance with this permission, I have documented the pre-existing functionality separately from the features developed during the hackathon. Git history and a dedicated baseline tag provide a reference for distinguishing the original project from subsequent development.

## 2. Establishing the Baseline

The repository state used as the starting point for hackathon development is identified by the following Git tag:

```bash
cosmo-hacks-2026-baseline
```

This tag serves as the reference point for identifying hackathon-specific development.

To inspect commits made after the baseline:

```bash
git log cosmo-hacks-2026-baseline..HEAD --oneline
```

To inspect the overall file-level changes:

```bash
git diff cosmo-hacks-2026-baseline..HEAD --stat
```

To inspect the complete code differences:

```bash
git diff cosmo-hacks-2026-baseline..HEAD
```

The baseline tag, commit history, and code differences collectively provide a record of development undertaken during Cosmo Hacks 2026.

## 3. Pre-Existing Functionality

The following capabilities were developed and integrated into PadhAI before December 18, 2026. They form the foundation on which the hackathon-specific features are being built.

### 3.1 Core AI Study Workspace

- Retrieval-Augmented Generation (RAG) chat with inline citations and a citation drawer.
- PDF upload and scanned-document OCR.
- Web article ingestion using Mozilla Readability.
- YouTube transcript ingestion with a four-provider fallback pipeline.
- Upstash Vector retrieval with per-notebook isolation.
- Multi-notebook support, with up to 15 notebooks per user.
- Custom instructions for individual notebooks.
- Google sign-in through Neon Auth.

### 3.2 Active Learning and Assessment

- AI-generated quizzes with persistent storage and attempt tracking.
- Cross-attempt weak-topic analysis.
- SM-2 spaced-repetition flashcard system.
- Brain Maps with typed knowledge-graph nodes.
- Emoji-rich AI responses.
- NotebookLM-style expandable reasoning sections.

### 3.3 Content Creation and Export

- Basic slideshow generator with five layout types.
- Persistent AI report writer.
- AI-generated charts in chat using Recharts.
- Whole-notebook PDF export.
- Quiz and flashcard PDF exports.
- Markdown and Anki CSV exports.
- Shareable, read-only notebook links.

### 3.4 Interface and Infrastructure

- First-class notebook folders.
- Six interface themes and four reading fonts.
- Resizable sources panel.
- Smart Paste for converting large text inputs into document cards.
- Multi-provider LLM fallback using two Groq configurations and Google Gemini.
- Continuous integration and deployment through GitHub Actions.

These capabilities are part of the original PadhAI platform and are not being claimed as newly developed hackathon features.

## 4. Work Developed During Cosmo Hacks 2026

The following features represent new development undertaken during the official hackathon period.

### 4.1 AI Podcast Generation from Notebook Sources

**Development date:** December 19, 2026

**Key files added:**
- `src/app/api/podcast/route.ts` — Source retrieval, script generation, and audio synthesis.
- `src/components/PodcastPanel.tsx` — Generation controls, audio player, and script viewer.
- `src/components/FeatureTabs.tsx` — Integration of the dedicated Podcast tab.

**What it does:**

Transforms a student's notebook content into an audio-based learning experience through a source-grounded podcast.

**How it works:**

1. **Source Retrieval:** Retrieves the 15 most relevant chunks from the notebook's isolated vector namespace.
2. **Script Generation:** Sends the retrieved content to an LLM to generate a concise, approximately 90-second, single-voice explanation.
3. **Text-to-Speech:** Sends the generated script to ElevenLabs for audio synthesis using the free-tier Roger voice and `eleven_turbo_v2_5` model.
4. **Audio Delivery:** Returns the generated script and base64-encoded MP3 to the frontend for inline playback.

**How to test:** Open a notebook with sources → Podcast tab → Generate Podcast → audio plays inline.

### 4.2 NotebookLM-Style Slideshow Engine

**Development date:** December 19, 2026

**Key files updated:**
- `src/app/api/slideshow/route.ts` — Updated schema and prompt for structured slide layouts.
- `src/components/SlideshowPanel.tsx` — Added layout renderers and theme-aware text colors.

**What it does:**

Replaces the earlier flat-text slideshow approach with a structured, JSON-based layout engine. Four additional layout types were introduced:

- **`hero_metric`** — A prominent number or short phrase accompanied by a label.
- **`cards`** — A grid of two to four related concept cards with icons.
- **`table`** — A clean, two-column comparison table.
- **`split_visual`** — A paragraph on the left and numbered steps on the right.

All four layouts render within the existing three theme frames: Editorial, Bold, and Notion. The slideshow also retains presentation mode and speaker notes.

**How to test:** Slideshow tab → Generate Slideshow → scroll through layouts → click Present for fullscreen.

### 4.3 PowerPoint (PPTX) Export

**Development date:** December 20, 2026

**Key files added or updated:**
- `src/lib/slideshow/pptx.ts` — PowerPoint export builder using `pptxgenjs`.
- `src/components/SlideshowPanel.tsx` — Added a Download `.pptx` button to the deck header.
- `next.config.ts` — Added a Webpack `NormalModuleReplacementPlugin` configuration to handle `node:`-prefixed imports from `pptxgenjs` during browser bundling.

**What it does:**

Allows users to export generated slideshows as editable PowerPoint presentations. The export system converts supported slide layouts into PowerPoint slides, including:
- Hero metrics
- Card grids
- Tables
- Split visuals
- Bulleted lists
- Takeaway slides

It uses theme-aware colors corresponding to the in-app Editorial, Bold, and Notion themes. PowerPoint generation runs through the browser-side `pptxgenjs` library, avoiding a separate server round-trip for the export.

**How to test:** Generate a slideshow → click "📥 Download .pptx" → open in PowerPoint, Google Slides, or Keynote.

### 4.4 Interactive Code Execution with WebContainers

**Development date:** December 21, 2026

**Key files added or updated:**
- `src/components/CodeRunner.tsx` — Browser-based code runner using StackBlitz WebContainers.
- `src/components/ChatPanel.tsx` — Added a preprocessing handler to detect JavaScript code blocks and render the `CodeRunner` component.
- `src/components/CoderPanel.tsx` — Added a ▶ Run toggle to `CodeCard` so Coder mode also runs code inline.
- `next.config.ts` — Added Cross-Origin-Embedder-Policy (COEP) and Cross-Origin-Opener-Policy (COOP) headers required for WebContainer isolation.

**What it does:**

Allows students to execute JavaScript code generated in AI responses directly within the browser. When the AI response contains a supported JavaScript code block, a **Run** button appears. Clicking it starts a browser-based Node.js environment through WebContainers and displays the execution output inline.

Code execution takes place within the WebContainers environment rather than being sent to a custom application server for execution. This makes it easier for students to experiment with code, understand programming examples, and learn through practical interaction.

### 4.5 Progressive Web App (PWA) Support

**Development date:** December 22, 2026

**Key files added/updated:**
- `src/app/manifest.ts` — Web app manifest with standalone display, stone-50 background, and amber theme color.
- `public/sw.js` — Lightweight service worker for install prompt eligibility.
- `src/app/layout.tsx` — Manifest link, Apple Web App metadata, viewport config, service worker registration.
- `src/app/api/avatar/route.ts` — Same-origin avatar proxy to bypass COEP restrictions.

**What it does:**

PadhAI can now be installed as a Progressive Web App on desktop and mobile. When installed, it runs in its own window without browser chrome, appears in the system app launcher or mobile home screen, and uses a stone-50 title bar that blends seamlessly into the app interface.

**Implementation notes:**
- `themeColor` is set to `#fafaf9` (matching the app's primary background) so the installed window's title bar blends into the UI. This replaces the default amber accent, which looked jarring on desktop.
- The service worker registers on page load and skips caching `/api/*` paths to keep responses fresh.
- Google profile avatars are proxied through `/api/avatar` because the COEP headers required by WebContainers block direct cross-origin image loads. The proxy only allows `lh3`–`lh7.googleusercontent.com` hosts, forwards no credentials, and caches responses for 1 hour.

**How to test:** Open the live site in Chrome → click install icon in address bar → "Install PadhAI" → opens in standalone window with stone-50 title bar.

### 4.6 Multi-Language Code Execution (46 Languages)

**Development date:** December 23, 2026

**Key files added/updated:**
- `src/app/api/run/route.ts` — Server-side proxy to OnlineCompiler.io (46 languages).
- `src/components/MultiLangRunner.tsx` — Output terminal for non-JS languages.
- `src/components/CoderPanel.tsx` — Route non-JS code blocks to MultiLangRunner via `/api/run`.
- `src/components/ChatPanel.tsx` — Same for Chat tab code blocks.

**What it does:**

PadhAI now runs code in 46 languages — Python, C, C++, Java, Go, Rust, Ruby, PHP, Kotlin, Lua, Bash, SQL, Swift, Dart, and more — through the OnlineCompiler.io API.

**Architecture:**
- JavaScript and TypeScript still run in-browser via WebContainers (no network round-trip, ~500ms).
- All other languages execute via `/api/run` which proxies to OnlineCompiler.io's sync compiler. The API key stays server-side (never exposed to the browser).
- Free tier supports 100,000 runs/month.

**How to test:** Ask Coder tab: "Write a C++ program that prints hello world" → click ▶ Run in the code card → click ▶ Run in MultiLangRunner → output appears in the green terminal.

**Verified working languages:** C++, JavaScript, Python, Bash, SQL, Ruby, Rust, Go.

### 4.7 Drag-and-Drop Notebook Organization

**Development date:** December 23, 2026

**Key files updated:**
- `src/components/Dashboard.tsx` — Made notebook cards draggable, folder cards drop targets, added unfiled drop zone inside folder views.

**What it does:**

Notebooks can now be dragged directly onto folder cards in the dashboard grid. The target folder highlights with an amber ring and a "Drop here" badge during the drag. Releasing the drop moves the notebook into that folder via the existing `/api/folders/move` endpoint.

Additionally, when viewing a folder, an "Unfiled" drop zone appears below the folder header. Dragging a notebook onto it moves the notebook back to the workspace root — allowing bidirectional notebook organization via drag-and-drop.

**UX details:**
- Dragging card fades to 40% opacity + scales down slightly.
- Target folder scales up 1.02× and gains an amber ring + glow.
- Uses HTML5 drag-and-drop (works on desktop; mobile uses the 📁 button as fallback).
- Unfiled drop zone only appears inside folder views (no need at root).
- Dragging onto the unfiled zone moves notebook to `folder_id = null`.

### 4.8 Voice-First Study Mode

**Development date:** December 24, 2026

**Key files added:**
- `src/components/VoiceButton.tsx` — Browser-native speech recognition
- `src/components/SpeakButton.tsx` — Text-to-speech for AI responses
- `src/components/ChatPanel.tsx` — Integrated mic in input + speak in message actions

**What it does:**

Students can now **speak questions** to PadhAI and **hear answers read aloud** using the browser-native Web Speech API — no API keys, no backend, zero cost.

**How it works:**
- **Input:** Clicking 🎤 activates `webkitSpeechRecognition`. Spoken text is transcribed and pre-filled into the chat input.
- **Output:** Clicking 🔊 on any assistant message triggers `window.speechSynthesis`. Markdown is stripped (headings, code blocks, citation markers) so speech sounds natural.
- **No infrastructure:** Both APIs are browser-native. No keys, no server, no latency from an LLM round-trip.

**Browser support:** Chrome, Edge, Android Chrome (Firefox doesn't support speech recognition; synthesis works everywhere).

**How to test:** Chat tab → click 🎤 → allow mic → speak → Send. Hover any message → click 🔊 Speak.

### 4.9 Gamified Learning Suite

**Development date:** December 25, 2026

**Key files added:**
- `src/components/GameHubPanel.tsx` — Game selector hub
- `src/components/RapidFirePanel.tsx` — Speed quiz (10 questions, 5s each)
- `src/components/FlashcardMatchPanel.tsx` — Memory match (6 pairs)
- `src/components/QuizGamePanel.tsx` — "Shoot the Answer" (floating targets)
- `src/components/FeatureTabs.tsx` — Added Games tab
- `src/components/MobileTabs.tsx` — Added Games nav entry

**What it does:**

Turns quiz questions and flashcards into playable mini-games, all reusing the existing `/api/quiz` and `/api/flashcards` endpoints — no new AI prompts, no new dependencies.

Three games:

1. **⚡ Rapid Fire** — 10 questions, 5 seconds each. Speed-based scoring with a streak bonus. Best streak and accuracy tracked at the end.
2. **🃏 Flashcard Match** — Memory game with 6 term/definition pairs. Flip two cards, match them, clear the board in minimum moves.
3. **🎯 Shoot the Answer** — 5 rounds, 3 lives. Four answer cards float across the screen; click the correct one before the timer runs out. Wrong answer costs a life.

**Architecture:**
- One `games` tab in `FeatureTabs.tsx`, matching every other feature panel
- `GameHubPanel` is a grid of game cards; clicking one mounts the game in place with an "← Back to games" button
- Each game is a self-contained component that fetches from the existing quiz/flashcard endpoints
- No new API routes, no new dependencies

### 4.10 Source Selection for AI Generation

**Development date:** December 26, 2026

**Key files added:**
- `src/components/SourceSelector.tsx` — Reusable checkbox list of notebook sources

**Key files updated:**
- `src/components/FeatureTabs.tsx` — Pass `sourceNames` to Quiz, Flashcards, Slideshow panels
- `src/components/QuizPanel.tsx` — Source selector in quiz setup + `includedSources` in POST body
- `src/components/FlashcardPanel.tsx` — Source selector in flashcard setup + `includedSources` in POST body
- `src/components/SlideshowPanel.tsx` — Source selector in slideshow setup + `includedSources` in POST body
- `src/app/api/quiz/route.ts` — Accept `includedSources`, pass to `retrieveChunks`
- `src/app/api/flashcards/route.ts` — Same
- `src/app/api/slideshow/route.ts` — Same

**What it does:**

When a notebook has multiple sources, students can choose which ones feed a quiz, flashcard deck, or slideshow generation. A checkbox list appears in each panel's setup view, with a "Select all / Deselect all" toggle. The selected source names are passed to the API and used as a filter on vector retrieval — so the AI only sees content from the chosen sources.

**How it works:**
- `SourceSelector` uses a sentinel pattern: `selected = []` means "all selected", `selected = ['__none__']` means "none selected", `selected = ['Physics.pdf', 'Bio.pdf']` means "only those two"
- Selected names are passed as `includedSources` in the POST body
- Each API route sanitizes the array (drops `__none__`, non-strings) and passes it to `retrieveChunks` as the 3rd argument, which Upstash Vector uses for its `sourceName IN (...)` filter
- If source names contain unsafe characters (`'`, `"`, `\`, newlines), `retrieveChunks` already skips the filter safely — retrieval falls back to all notebook sources

**How to test:** Open a notebook with 2+ sources → Quiz / Flashcards / Slideshow tab → setup view → uncheck a source → Generate → the output only references the selected sources.

### 4.11 Daily Study Streak

**Development date:** December 27, 2026

**Key files added:**
- `src/lib/streak/db.ts` — Streak queries, freeze logic, milestone detection
- `src/lib/streak/useStreak.ts` — Client hook for fetching + checking in
- `src/app/api/streak/route.ts` — `GET` current streak, `POST` check-in
- `src/components/StreakBadge.tsx` — Flame badge in the dashboard header
- `src/components/StreakAtRiskBanner.tsx` — Evening reminder banner
- `src/components/StreakCelebration.tsx` — First-open-of-day celebration overlay

**Key files updated:**
- `src/components/Dashboard.tsx` — Badge, at-risk banner, milestone toast, celebration trigger
- `src/app/page.tsx` — (no longer needed — Dashboard owns the check-in)

**What it does:**

A Duolingo-style daily study streak that rewards consistency and brings students back every day. Opening any notebook counts as studying for the day.

**Mechanics:**
- **🔥 Streak badge** in the dashboard header — current streak + best streak. Clickable to open a **calendar popover** with:
  - **7-day strip** — which of the last 7 days you studied
  - Current streak, best streak, freeze balance
  - **Next milestone countdown** ("3 more days to 7-day milestone")
- **🧊 Streak freeze** — 1 free freeze per week. If a day is missed, the freeze auto-applies and the streak survives
- **🎉 Milestones** at 3, 7, 14, 30, 60, and 100 days — confetti + banner + milestone label
- **⚠️ At-risk banner** — shows after 8 PM if the user has a streak but hasn't studied today. Left accent bar, pulsing flame with ping ring, freeze chip, dismiss button
- **🏆 Celebration overlay** — on first open of the day: fullscreen overlay, flame springs in, confetti burst, "Day N" card, milestone badge if applicable, auto-dismisses after 4s
- **Inline greeting streak** — the dashboard greeting shows "🔥 3 days" next to the user's name

**Database:**
```sql
CREATE TABLE IF NOT EXISTS user_streaks (
  user_id UUID PRIMARY KEY,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  last_check_in DATE,
  freeze_balance INT NOT NULL DEFAULT 1,
  freeze_reset_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


## 5. Technology and AI Tools

### 5.1 AI and Language Models

- **Groq:** LLM inference, speech-to-text (Whisper), and text-to-speech (Orpheus).
- **Google Gemini:** Language-model fallback.
- **ElevenLabs:** Text-to-speech synthesis for AI-generated podcast audio.
- **OnlineCompiler.io:** Multi-language code execution (46 languages).
- **Web Audio API:** Synthesized game sound effects (no audio assets).
- **Web Speech API:** Browser-native speech recognition and synthesis.
- **Deepseek:** AI-assisted debugging, code review, and development support.
- **localStorage / sessionStorage:** Client-side persistence for game personal bests and streak celebration flags.

### 5.2 Development and Infrastructure

- React
- TypeScript
- Next.js 16
- Vercel
- Neon Serverless PostgreSQL
- Upstash Vector
- Tailwind CSS
- Recharts
- `pptxgenjs` — PowerPoint generation
- `@webcontainer/api` — Browser-based code execution (JS/TS)
- **Web Audio API** — Synthesized game sound effects
- **Web Speech API** — Browser-native speech recognition and synthesis
- **PWA** — Manifest + service worker for installability
- **localStorage / sessionStorage** — Game personal bests + streak celebration flags
- GitHub Actions

### 5.3 AI-Assistance Disclosure

AI coding assistants were used during development to help debug React and TypeScript issues, generate boilerplate code, and explore architectural approaches.

However, the product concept, feature selection, architectural direction, implementation decisions, testing, and final integration decisions were handled by me.

I review and understand the code integrated into the project and can explain the architecture and functionality of its components.

## 6. Running the Project Locally

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Aditya-cyber-hind/PadhAI.git
cd PadhAI
npm install --legacy-peer-deps
npm run dev
```

Refer to `README.md` for complete environment setup instructions.

**Live application:** https://padh-aiaditya.vercel.app/  
**Source code:** https://github.com/Aditya-cyber-hind/PadhAI

## 7. Hackathon Development Commit History

The following commands can be used to inspect the development history after the baseline tag.

**View all commits after the baseline:**

```bash
git log cosmo-hacks-2026-baseline..HEAD --oneline
```

**View file-level changes:**

```bash
git diff --stat cosmo-hacks-2026-baseline..HEAD
```

**View the complete code differences:**

```bash
git diff cosmo-hacks-2026-baseline..HEAD
```

The baseline tag, commit history, and code differences collectively document the development undertaken during Cosmo Hacks 2026.

## 8. License

PadhAI is an open-source project distributed under the MIT License.

See the [`LICENSE`](./LICENSE) file for the complete license text.

## 9. About the Developer

**Aditya Choudhary**  
13-year-old developer from India  
Founder and solo developer of PadhAI.

**GitHub:** [Aditya-cyber-hind](https://github.com/Aditya-cyber-hind)  
**Project:** [PadhAI](https://github.com/Aditya-cyber-hind/PadhAI)

*PadhAI — Your Documents. Your Knowledge. Your AI Study Workspace.*