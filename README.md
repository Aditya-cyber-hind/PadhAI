# 🧠 PadhAI — Your Documents. Your Knowledge. Your AI Study Workspace.

> An open-source, AI-powered study workspace that transforms documents into interactive learning experiences. Chat with your sources, generate quizzes and flashcards, explore concept maps, create reports and presentations, listen to podcasts, play games, and share notebooks with others.

<p align="center">
  <a href="https://padh-aiaditya.vercel.app"><strong>🚀 Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Aditya-cyber-hind/PadhAI"><strong>💻 Source Code</strong></a>
</p>

---

## 📖 What is PadhAI?

PadhAI (पढ़ाई — Hindi for *studies*) is an open-source AI-powered learning and research workspace designed to make studying more interactive, organized, and effective.

Instead of switching between multiple tools, PadhAI brings your entire study workflow into one place.

Upload a PDF, import a YouTube video, paste a web article, or write your own notes. PadhAI transforms that material into an interactive notebook where you can:

- Ask questions and receive source-grounded AI answers with citations.
- Generate quizzes and track your performance across attempts.
- Create flashcards with spaced repetition.
- Visualize relationships between concepts using Brain Maps.
- Generate structured reports and presentation slides.
- Listen to AI-generated podcasts from your sources.
- Play quiz-based mini-games built from your material.
- Speak questions and hear answers read aloud.
- Run AI-generated code in 46 languages.
- Keep a daily study streak alive with freeze tokens and milestones.
- Export your study material into portable formats.
- Share notebooks through public, read-only links.

Unlike general-purpose AI chatbots, PadhAI focuses on your learning material. Its retrieval-augmented generation (RAG) system retrieves relevant passages from your sources and provides citations that let you verify answers.

**The goal:** Build a focused learning environment where AI helps you understand information rather than simply generate it.

---

## ✨ Highlights

| Feature | Description |
|---|---|
| 📚 Source-grounded AI | Chat with your documents using verifiable passage-level citations. |
| 🧠 Brain Map | Explore concepts through interactive, typed knowledge graphs. |
| 📊 Interactive Charts | Generate visualizations directly inside AI conversations. |
| 🎯 Weak-topic Analysis | Identify recurring knowledge gaps across quiz attempts. |
| 🔁 Spaced Repetition | Review flashcards using the SM-2 scheduling algorithm. |
| 📁 Notebook Folders | Organize notebooks using first-class folder cards. |
| 🎙️ AI Podcasts | Generate 90-second audio explanations from notebook sources via ElevenLabs. |
| 📊 NotebookLM Slideshows | Structured slides across 3 themes and 8 layout types. |
| 📥 PPTX Export | Download any slideshow as an editable PowerPoint file. |
| 💻 Code Execution | Run JS/TS in-browser via WebContainers; 46 languages via OnlineCompiler.io. |
| 🎮 Gamified Learning | Rapid Fire, Flashcard Match, and Shoot the Answer games from your sources. |
| 🗣️ Voice Mode | Speak questions and hear answers read aloud — browser-native Web Speech API. |
| 🎯 Drag-and-Drop | Drag notebooks between folders (bidirectional, with unfiled drop zone). |
| 🎨 Source Selection | Choose which sources feed each quiz, flashcard deck, or slideshow. |
| 🔥 Daily Streak | Duolingo-style streak with freeze tokens, milestones, and celebrations. |
| 📱 PWA | Installable on desktop and mobile with standalone display. |
| 📄 Document Intelligence | Process PDFs, scanned documents, websites, and YouTube transcripts. |
| 🎨 Personalization | Six themes, four reading fonts, and notebook-specific instructions. |
| 📑 Report & Slide Generation | Transform study material into structured reports and presentations. |
| 📤 Multi-format Export | Export notebooks, quizzes, flashcards, Markdown, and Anki-compatible CSV files. |
| 🔗 Notebook Sharing | Generate public, read-only links for sharing notebooks. |
| ⚡ Model Resilience | Multi-provider LLM fallback architecture for improved availability. |

---

# 🚀 Features

## 1. 📚 Multiple Source Ingestion

Bring your learning material into one workspace.

- **PDF Upload:** Extract text from standard PDF documents.
- **Scanned PDF OCR:** Process image-based PDFs using OCR.space.
- **Web Articles:** Extract readable content from URLs using Mozilla Readability.
- **YouTube Transcripts:** Retrieve video transcripts through a multi-provider fallback pipeline.
- **Smart Paste:** Automatically convert large pasted text blocks (over 1,000 characters) into editable document cards.
- **AI-Suggested Sources:** Discover 4–6 candidate URLs for a topic, with verified suggestions cached per topic.
- **Persistent Storage:** Sources are stored in PostgreSQL and remain available across sessions and devices.

## 2. 💬 AI Chat with RAG and Citations

A conversational interface grounded in your uploaded learning material.

- **Retrieval-Augmented Generation:** Retrieve relevant passages from notebook sources before generating answers.
- **Upstash Vector:** Serverless vector storage with built-in embedding support.
- **Streaming Responses:** Receive responses incrementally.
- **Inline Citations:** Superscript citation markers link claims to their supporting passages.
- **Citation Drawer:** Hover over citations for previews or open the complete source passage.
- **Interactive Charts:** Generate bar, line, area, pie, donut, and scatter visualizations using Recharts.
- **Direct Answers:** Prompts encourage concise, question-focused answers and transparent handling of missing information.
- **Web Search:** Optionally retrieve live internet information.
- **Custom Instructions:** Configure notebook-specific AI behavior across supported features.
- **Model Fallback:** Multiple Groq model configurations and Gemini provide alternative generation paths.

## 3. 🎯 Cross-Attempt Weak-Topic Analysis

PadhAI doesn't just calculate quiz scores. It helps identify what needs more attention.

- **Study Focus Dashboard:** Aggregate incorrect answers across multiple attempts.
- **Topic-Level Tracking:** Analyze performance separately for each notebook.
- **Signal Filtering:** Surface topics with at least three recorded attempts and accuracy below 70%.
- **Visual Feedback:** Color-coded accuracy indicators highlight areas needing improvement.
- **Focused Retakes:** Generate targeted quizzes for individual weak topics.

## 4. 🗂️ Notebook Folders

Organize study material without cluttering the main workspace.

- **First-Class Folder Cards:** Folders appear alongside notebooks in the main grid.
- **Unified Creation:** Create study notebooks, coding notebooks, or folders from the same creation modal.
- **Move Notebooks:** Transfer notebooks into folders without duplicating data.
- **Scoped Views:** Open folders to view their notebooks, with scoped search and inline renaming.
- **Safe Folder Deletion:** Deleting a folder returns its notebooks to the workspace root instead of deleting them.

## 5. 🔁 Flashcards with SM-2 Spaced Repetition

A persistent flashcard system designed around active recall.

- **Automatic Scheduling:** Determine when cards should next be reviewed.
- **Four Review Ratings:** Again, Hard, Good, and Easy.
- **Adaptive Intervals:** Review intervals change according to performance.
- **Due-Today Tracking:** See how many flashcards need attention.
- **Session Analytics:** Track review activity and progress.
- **Persistent Scheduling:** Store `ease_factor`, `interval_days`, `repetitions`, and `next_review_at` for individual cards.
- **All Caught Up:** Dedicated completion screen when no cards are due.

## 6. 📝 Persistent Quiz Generator

Generate quizzes directly from your notebook sources.

- **Multiple Choice:** Four answer options per question.
- **Adjustable Difficulty:** Easy, Standard, Hard, and Expert.
- **Flexible Length:** Generate between 3 and 12 questions.
- **Topic Tagging:** Associate questions with concepts for performance analysis.
- **Persistent Quizzes:** Save multiple quizzes per notebook.
- **Attempt History:** Store completed attempts and individual answers.
- **Performance Tracking:** Record scores, duration, and correct/incorrect responses.

## 7. 🧠 Brain Map

Turn learning material into an interactive knowledge graph.

- **Typed Nodes:** Classify concepts as concepts, formulas, processes, terms, people, or events.
- **Importance-Based Sizing:** Give central concepts greater visual prominence.
- **Labeled Relationships:** Display relationship descriptions between connected concepts.
- **Interactive Exploration:** Select nodes to inspect summaries, references, and connections.
- **Search and Filtering:** Navigate complex concept maps.
- **Focus Mode:** Concentrate on selected concepts and their relationships.
- **Cross-Panel Actions:** Send concepts directly to Chat for explanations or add them to flashcards.
- **Export:** Save Brain Maps as PNG or Markdown.

## 8. 📊 Slideshow and Report Generation

Transform notebook content into structured learning and presentation material.

**Slideshow Generator**
- Generate presentation-ready decks from notebook sources.
- Eight designed slide layouts: `hero_metric`, `cards`, `table`, `split_visual`, `bullets`, `section`, `statement`, `takeaway`.
- Three themes: Editorial, Bold, Notion.
- Speaker notes attached to every slide.
- Dedicated presentation mode with keyboard navigation.
- Download as PPTX.

**Report Writer**
- Generate structured reports.
- Include titles, executive summaries, sections, key takeaways, and references.
- Persist generated reports per notebook.
- Render mathematical expressions and chemical formulas using KaTeX.

## 9. 📤 Export System

Your study material shouldn't be locked inside one application.

Supported exports include:

- **Whole-notebook PDF:** Cover page, sources, chat transcript, quizzes, flashcards, and optional slides.
- **Quiz PDF:** Formatted questions and highlighted correct answers.
- **Flashcard PDF:** Printable flashcards with mathematical notation.
- **Markdown:** Portable, editable study notes.
- **Anki-compatible CSV:** Flashcard data ready for import into Anki.
- **PPTX:** Editable PowerPoint presentations.
- **Brain Map PNG / Markdown.**

PDF generation includes typography, mathematical rendering, and emoji-compatible output.

## 10. 🎨 Design System

PadhAI combines a customizable interface with a responsive design system.

**Six visual themes:**
- Warm
- Cool
- Forest
- Rose
- Sky
- Paper

**Four reading fonts:**
- Inter
- Fraunces
- Nunito
- JetBrains Mono

**Interface features:**
- Animated message entry and card transitions.
- Modal springs and hover interactions.
- Unified empty states and loading skeletons.
- Error boundaries and confirmation dialogs.
- Resizable and collapsible sources panel.
- Persistent panel width preferences.
- Responsive layouts optimized for mobile and desktop.
- Custom SVG branding and branded loading states.

## 11. 🎙️ AI Podcast Generation

Turn any notebook into a listenable study aid.

- **Source Retrieval:** 15 most relevant chunks from the notebook's vector namespace.
- **Script Generation:** LLM writes a ~90-second single-voice explanation.
- **Text-to-Speech:** ElevenLabs synthesizes the script into an MP3.
- **Inline Playback:** Audio plays directly in the Podcast tab.
- **Script Viewer:** Read along with the narration.

## 12. 📊 NotebookLM-Style Slideshow Engine

A structured, JSON-based presentation system.

- **8 Layout Types:** `hero_metric`, `cards`, `table`, `split_visual`, `bullets`, `section`, `statement`, `takeaway`.
- **3 Themes:** Editorial, Bold, Notion.
- **Speaker Notes:** Attached to every slide.
- **Presentation Mode:** Fullscreen with keyboard navigation (← →, N for notes, F for fullscreen, Esc to exit).
- **PPTX Export:** Download as an editable PowerPoint file.

## 13. 💻 Code Execution

Run AI-generated code directly in the browser.

- **JavaScript / TypeScript:** Executes in-browser via StackBlitz WebContainers (~500ms, no server round-trip).
- **46 Languages:** Python, C, C++, Java, Go, Rust, Ruby, PHP, Kotlin, Lua, Bash, SQL, Swift, Dart, and more via OnlineCompiler.io.
- **Inline Output:** Output appears in a terminal-style panel below the code block.
- **COEP/COOP Isolation:** WebContainers require cross-origin isolation headers.

## 14. 🎮 Gamified Learning Suite

Turn quizzes and flashcards into playable challenges.

- **⚡ Rapid Fire:** 10 questions, 5 seconds each. Speed-based scoring with streak bonuses.
- **🃏 Flashcard Match:** Memory game with 6 term/definition pairs. 3D flip, combo tracking.
- **🎯 Shoot the Answer:** 5 rounds, 3 lives. Floating targets, crosshair aiming, bullet trails.
- **Sound Effects:** Synthesized Web Audio sounds for correct, wrong, match, tick, and win.
- **Confetti:** Particle bursts on correct answers and personal bests.
- **Personal Best:** Per-game, per-notebook best scores stored in localStorage.

## 15. 🗣️ Voice-First Study Mode

Speak to PadhAI and hear it speak back — no API keys, no backend.

- **Speech Input:** `webkitSpeechRecognition` transcribes spoken questions into the chat input.
- **Speech Output:** `window.speechSynthesis` reads AI responses aloud with markdown stripped.
- **Zero Infrastructure:** Browser-native APIs — no keys, no server, no cost.

## 16. 🎯 Drag-and-Drop Organization

Organize notebooks with drag-and-drop.

- **Into Folders:** Drag a notebook onto a folder card → moves it into the folder.
- **Out of Folders:** Inside a folder view, drag a notebook onto the "Unfiled" drop zone → moves it back to root.
- **Visual Feedback:** Target folder highlights with an amber ring + "Drop here" badge; dragged card fades to 40%.
- **Mobile Fallback:** The 📁 button on each card works for touch devices.

## 17. 🎨 Source Selection

Choose which sources feed each generation.

- **Multi-Source Notebooks:** When a notebook has 2+ sources, a checkbox list appears in each setup view.
- **Per-Generation Filter:** Select which sources feed a quiz, flashcard deck, or slideshow.
- **Sentinel Logic:** Empty selection = all sources; `__none__` = fallback to all; specific names = filter.
- **Safe Retrieval:** Source names with unsafe characters automatically fall back to unfiltered retrieval.

## 18. 📱 Progressive Web App

Installable on desktop and mobile.

- **Standalone Display:** Runs in its own window without browser chrome.
- **Stone-50 Theme:** Title bar blends into the app background.
- **Service Worker:** Registered on load, skips `/api/*` caching.
- **Avatar Proxy:** Google profile avatars proxied through `/api/avatar` to bypass COEP restrictions.

## 19. 🔥 Daily Study Streak

A Duolingo-style habit loop that rewards consistency.

- **🔥 Streak Badge:** Current streak + best streak in the dashboard header — clickable to open a calendar popover.
- **📅 7-Day Strip:** Visual calendar showing which of the last 7 days you studied.
- **🧊 Streak Freeze:** 1 free freeze per week — auto-applied if a day is missed.
- **🎉 Milestones:** Confetti + banner at 3, 7, 14, 30, 60, and 100 days, with a "next milestone" countdown.
- **⚠️ At-Risk Banner:** Evening reminder with pulsing flame + freeze chip if you have a streak but haven't studied today.
- **🏆 Celebration Overlay:** First open of the day → fullscreen flame animation + confetti + "Day N" card.
- **Auto Check-In:** Opening any notebook counts as studying for the day.
- **Inline Greeting Streak:** The dashboard greeting shows "🔥 3 days" next to your name.

---

# 🛠️ Tech Stack

PadhAI is built using a modern full-stack architecture.

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Webpack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Fonts | Inter, Fraunces, Nunito, JetBrains Mono |
| Animation | Motion (formerly Framer Motion) |
| LLM Providers | Groq, Google Gemini |
| Models | gpt-oss-120b, gpt-oss-20b, Qwen, Gemini 2.5 Flash |
| Vector Database | Upstash Vector |
| Authentication | Neon Auth (Better Auth) |
| Relational Database | Neon PostgreSQL |
| PDF Parsing | unpdf, pdf-lib |
| PDF Generation | jsPDF, html2canvas-pro |
| OCR | OCR.space API |
| YouTube Transcripts | yTranscript, Supadata, youtubetranscriptdownload.com, Apify |
| Markdown | react-markdown, remark-gfm, remark-math, rehype-katex |
| Charts | Recharts |
| Podcast TTS | ElevenLabs (eleven_turbo_v2_5) |
| Code Execution | @webcontainer/api (JS/TS), OnlineCompiler.io (46 langs) |
| PowerPoint Export | pptxgenjs |
| PWA | Custom manifest + service worker |
| Sound Effects | Web Audio API (synthesized, no assets) |
| Speech | Web Speech API (browser-native) |
| Client Storage | localStorage / sessionStorage (game bests, streak celebration flags) |
| Deployment | Vercel |
| CI | GitHub Actions |

---

# ⚙️ Getting Started

Follow these steps to run PadhAI locally.

## Prerequisites

Make sure you have:

- Node.js (compatible with your Next.js version).
- npm.
- A Neon PostgreSQL database.
- API credentials for the services you intend to use.

## 1. Clone the Repository

```bash
git clone https://github.com/Aditya-cyber-hind/PadhAI.git

cd PadhAI
```

## 2. Install Dependencies

```bash
npm install --legacy-peer-deps
```

## 3. Configure API Services

PadhAI integrates with several external services.

| Service | Purpose | Dashboard |
|---|---|---|
| Groq | LLM inference | [console.groq.com](https://console.groq.com) |
| Google Gemini | LLM fallback | [aistudio.google.com](https://aistudio.google.com) |
| Upstash Vector | Vector search | [console.upstash.com](https://console.upstash.com) |
| Neon | PostgreSQL and authentication | [neon.tech](https://neon.tech) |
| OCR.space | Scanned document OCR | [ocr.space](https://ocr.space/ocrapi/freekey) |
| yTranscript | YouTube transcripts | [ytranscript.com](https://ytranscript.com) |
| Supadata | YouTube transcript fallback | [supadata.ai](https://supadata.ai) |
| Apify | Transcript retrieval fallback | [console.apify.com](https://console.apify.com) |
| ElevenLabs | Podcast text-to-speech | [elevenlabs.io](https://elevenlabs.io) |
| OnlineCompiler.io | Multi-language code execution | [onlinecompiler.io](https://onlinecompiler.io) |

Some integrations may require separate subscriptions or API quotas. Refer to their respective provider documentation.

## 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Copy the variables from `.env.example` and provide the credentials required by your configuration.

```env
# LLM Providers
GROQ_API_KEY=gsk_...
GROQ_API_KEY_2=gsk_...
GEMINI_API_KEY=AIza...

# Database
DATABASE_URL=postgresql://...

# Neon Authentication
NEON_AUTH_BASE_URL=https://...
NEON_AUTH_COOKIE_SECRET=...

# Vector Database
UPSTASH_VECTOR_REST_URL=https://...
UPSTASH_VECTOR_REST_TOKEN=...

# OCR
OCR_SPACE_API_KEY=...

# YouTube Transcript Providers
YTRANSCRIPT_API_KEY=...
SUPADATA_API_KEY=...
YTDL_API_KEY=...
APIFY_TOKEN=...

# Podcast TTS
ELEVENLABS_API_KEY=...

# Code Execution
ONLINE_COMPILER_API_KEY=...

# Cover Images
POLLINATIONS_API_KEY=...
```

Generate a secure authentication cookie secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Important:** Never commit `.env.local` or expose API keys in client-side code.

Some environment variables may be optional depending on which integrations you enable. Check `.env.example` and the application configuration for the exact requirements.

## 5. Set Up the Database

PadhAI uses Neon PostgreSQL for persistent storage.

The database schema includes:

| Table | Purpose |
|---|---|
| `notebooks` | Notebook metadata and ownership |
| `sources` | Uploaded and imported learning material |
| `folders` | Notebook organization |
| `chat_messages` | Conversation history |
| `quizzes` | Generated quizzes |
| `quiz_questions` | Quiz questions and answers |
| `quiz_attempts` | Completed quiz attempts |
| `quiz_answers` | Individual question responses |
| `flashcards` | Flashcards and SM-2 scheduling |
| `slideshows` | Generated presentations |
| `brainmaps` | Persistent concept maps |
| `reports` | Generated reports |
| `usage_logs` | Model usage tracking |
| `suggestion_cache` | Cached AI-suggested sources |
| `user_streaks` | Daily study streaks, freeze tokens, and check-in history |

**Database migration:** Execute the SQL schema provided in the repository's database setup instructions using the Neon SQL Editor.

If you're setting up a fresh database, ensure all required tables, indexes, and foreign-key constraints have been created before starting the application.

## 6. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3001
```

Your local PadhAI instance should now be running.

---

# 🗺️ Roadmap

## ✅ Shipped

### Core
- [x] Streaming AI chat with inline citations.
- [x] Citation previews and interactive citation drawer.
- [x] PDF ingestion and scanned-document OCR.
- [x] Web article extraction using Mozilla Readability.
- [x] YouTube transcript ingestion with provider fallbacks.
- [x] Persistent sources and vector search.
- [x] Multi-quiz persistence and attempt tracking.
- [x] Cross-attempt weak-topic analysis.
- [x] Notebook folders and workspace organization.
- [x] AI-generated charts in conversations.
- [x] Smart Paste and document cards.
- [x] Flashcards with SM-2 spaced repetition.
- [x] Slideshow generation with 8 layout types and 3 themes.
- [x] Brain Maps with typed nodes and relationships.
- [x] Brain Map search, filters, focus mode, and exports.
- [x] Cross-panel concept exploration.
- [x] Persistent report generation.
- [x] Whole-notebook PDF export.
- [x] Quiz and flashcard PDF exports.
- [x] Markdown and Anki-compatible CSV exports.
- [x] Shareable read-only notebook links.
- [x] Google sign-in through Neon Auth.
- [x] Custom instructions per notebook.
- [x] Multi-provider LLM fallback.
- [x] Per-user and organization-wide rate limits.
- [x] AI-suggested sources with caching.
- [x] Six interface themes and four reading fonts.
- [x] Responsive mobile-first interface.
- [x] Resizable and collapsible sources panel.
- [x] Unified component and error-handling system.
- [x] Landing page and developer showcase.
- [x] Custom SVG branding and OG image.
- [x] GitHub Actions CI.
- [x] `.env.example` and MIT License.

### Shipped during Cosmo Hacks 2026
- [x] 🎙️ AI Podcast Generation — 90-second scripts + ElevenLabs TTS.
- [x] 📊 NotebookLM-Style Slideshow Engine — 8 layouts, 3 themes, speaker notes.
- [x] 📥 PowerPoint (PPTX) Export — theme-aware, browser-side via pptxgenjs.
- [x] 💻 Interactive Code Execution — WebContainers for JS/TS with COEP/COOP.
- [x] 📱 Progressive Web App — installable, standalone display, stone-50 theme.
- [x] 💻 Multi-Language Code Runner — 46 languages via OnlineCompiler.io.
- [x] 🎯 Drag-and-Drop Notebook Organization — bidirectional folder moves.
- [x] 🗣️ Voice-First Study Mode — browser-native speech recognition + synthesis.
- [x] 🎮 Gamified Learning Suite — Rapid Fire, Flashcard Match, Shoot the Answer.
- [x] 🎨 Source Selection — filter which sources feed quiz/flashcard/slideshow generation.
- [x] 🔥 Daily Study Streak — flame badge, freeze tokens, milestones, at-risk banner, celebration overlay.

## 🚧 In Progress

- [ ] Extending source selection to Brain Map and Report generation.
- [ ] Shareable streak card ("I'm on a 7-day streak").

## 🔮 Planned

- [ ] Audio file ingestion using Groq Whisper for lecture recordings.
- [ ] Animated explainer videos (Manim / Motion Canvas).
- [ ] Public user profiles with DiceBear avatars.
- [ ] Discovery feed for shared notebooks.
- [ ] Collaborative notebooks.
- [ ] FSRS-style retention decay prediction.
- [ ] Adaptive quiz difficulty.
- [ ] More game modes (Term Scramble, Boss Battle, Connect the Concepts).

---

# 🏆 Cosmo Hacks 2026

PadhAI is being developed for **Cosmo Hacks 2026** (December 18, 2026 – January 18, 2027).

Eleven features were shipped during the hackathon period. See [`HACKATHON.md`](./HACKATHON.md) for the complete submission documentation, including:

- Organizer permission disclosure
- Baseline tag and commit history
- Pre-existing vs. hackathon-developed features
- Architecture and testing instructions

---

# 🤝 Contributing

Contributions, bug reports, and feature suggestions are welcome!

If you have an idea that could improve PadhAI, feel free to open an issue or submit a pull request.

### Before submitting a pull request

Run the following checks:

```bash
# TypeScript validation
npx tsc --noEmit

# Production build
npm run build
```

Both commands should complete successfully before submitting your changes.

GitHub Actions runs the same checks through the project's CI pipeline.

---

# 📄 License

PadhAI is released under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

# 👨‍💻 Author

**Aditya Choudhary**

Student developer and creator of PadhAI.

Interested in AI systems, full-stack development, databases, and embedded hardware.

### Other Projects

- **[HeavenDB](https://github.com/Aditya-cyber-hind)** — A SQL database engine written in C.
- **[Dapine](https://github.com/Aditya-cyber-hind/dapine)** — A data pipeline programming language.

---

<p align="center">
  <strong>🧠 PadhAI — Because reading shouldn't be passive.</strong>
  <br/>
  <sub>Made with curiosity, code, and a love for learning. 📚✨</sub>
</p>