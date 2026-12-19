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

PadhAI is an existing open-source project that was developed and published before Cosmo Hacks 2026. Before participating, I contacted the hackathon organizers directly to confirm whether I could use PadhAI as my starting platform and develop substantial new features during the official hackathon period.

The organizers explicitly approved this approach:

> "Yes thats fine. You can use your existing app as long as a substantial amount of new work is done during the hackathon. Just make sure to clearly document what's new through commit history. You can use the same repo also."

**Proof of permission:** [`docs/permission.png`](./docs/permission.png)

In accordance with this permission, I have documented the pre-existing functionality separately from the features developed during the hackathon. Git history and a dedicated baseline tag provide a way to distinguish the two.

## 2. Establishing the Baseline

The exact state of the repository immediately before the hackathon development period is preserved using the following Git tag:

`cosmo-hacks-2026-baseline`

This tag serves as the reference point for identifying hackathon-specific development.

To inspect all commits made after the baseline:

```bash
git log cosmo-hacks-2026-baseline..HEAD --oneline
```

To inspect the changes introduced across the entire hackathon development period:

```bash
git diff cosmo-hacks-2026-baseline..HEAD --stat
```

Every commit reachable from `HEAD` after the baseline tag represents work documented as part of the hackathon development period.

---

## 3. Pre-Existing Functionality

The following capabilities were developed and integrated into PadhAI before December 18, 2026. They form the foundation on which the hackathon-specific features are being built.

### Core AI Study Workspace

- Retrieval-Augmented Generation (RAG) chat with inline citations and a citation drawer.
- PDF upload and scanned-document OCR.
- Web article ingestion using Mozilla Readability.
- YouTube transcript ingestion with a four-provider fallback pipeline.
- Upstash Vector retrieval with per-notebook isolation.
- Multi-notebook support, with up to 15 notebooks per user.
- Custom instructions for individual notebooks.
- Google sign-in through Neon Auth.

### Active Learning and Assessment

- AI-generated quizzes with persistent storage and attempt tracking.
- Cross-attempt weak-topic analysis.
- SM-2 spaced-repetition flashcard system.
- Brain Maps with typed knowledge-graph nodes.
- Emoji-rich AI responses.
- NotebookLM-style expandable reasoning sections.

### Content Creation and Export

- Basic slideshow generator with five layout types.
- Persistent AI report writer.
- AI-generated charts in chat using Recharts.
- Whole-notebook PDF export.
- Quiz and flashcard PDF exports.
- Markdown and Anki CSV exports.
- Shareable, read-only notebook links.

### Interface and Infrastructure

- First-class notebook folders.
- Six interface themes and four reading fonts.
- Resizable sources panel.
- Smart Paste for converting large text inputs into document cards.
- Multi-provider LLM fallback using two Groq configurations and Google Gemini.
- Continuous integration and deployment through GitHub Actions.

These capabilities are part of the original PadhAI platform and are not being claimed as newly developed hackathon features.

---

## 4. Work Developed During Cosmo Hacks 2026

The following features represent new development undertaken during the official hackathon period.

### Shipped Features

#### 4.1 AI Podcast Generation from Notebook Sources

**Development date:** December 19, 2026

**Key files added:**

- `src/app/api/podcast/route.ts` — Backend API responsible for source retrieval, script generation and audio synthesis.
- `src/components/PodcastPanel.tsx` — Frontend interface containing the generation controls, audio player and script viewer.
- `src/components/FeatureTabs.tsx` — Updated feature navigation with a dedicated Podcast tab.

**How it works:**

PadhAI transforms the contents of a student's notebook into an audio-based learning experience through a source-grounded, two-host podcast.

The generation pipeline follows these steps:

1. **Source Retrieval:** Retrieves the 15 most relevant text chunks from the notebook's isolated vector namespace.
2. **Script Generation:** Sends the retrieved content to an LLM, which generates an approximately two-minute dialogue between two hosts (Host A and Host B).
3. **Text-to-Speech:** Sends the generated dialogue to ElevenLabs for audio synthesis, using the free-tier Roger voice.
4. **Audio Delivery:** Returns the generated script and base64-encoded MP3 audio to the frontend.
5. **Playback:** Displays the script alongside an inline audio player, allowing students to listen to and follow the discussion.

The generated discussion is grounded in the notebook's retrieved sources rather than being an unrelated general-purpose podcast.

**How to test the feature:**

1. Open PadhAI.
2. Create or open a notebook containing learning materials.
3. Navigate to the Podcast tab.
4. Select **Generate Podcast**.
5. Wait for the script and audio to be generated.
6. Listen to the resulting two-host discussion directly within the application.

**Development evidence:** The implementation is documented in the Git commit history following `cosmo-hacks-2026-baseline`.

### Features Currently in Development

The following features are being developed during the hackathon period but are not yet being claimed as shipped:

- **Advanced Slideshow Engine:** A structured JSON-based generation system for more flexible, content-aware slide layouts.
- **PowerPoint Export:** Downloadable `.pptx` presentations using `pptxgenjs`.
- **Interactive Code Execution:** Browser-based coding and execution through WebContainers.

### Planned Features

These are future development goals and are not included among the currently shipped hackathon deliverables:

- **Voice-First Study Mode:** Speech-based interaction using the Web Speech API.
- **Progressive Web App (PWA):** Installable application support for a more accessible study experience.

---

## 5. Technology and AI Tools

PadhAI uses a combination of modern web technologies, AI inference providers, vector retrieval and external services.

### AI and Language Models

- **Groq:** LLM inference and speech-related capabilities.
- **Google Gemini:** Language-model fallback.
- **ElevenLabs:** Text-to-speech synthesis for AI-generated podcast audio.
- **Claude and Gemini:** AI-assisted debugging, code review and development support.

### Development and Infrastructure

- React
- TypeScript
- Vercel
- Neon Serverless PostgreSQL
- Upstash Vector
- Tailwind CSS
- GitHub Actions
- Recharts
- `pptxgenjs` (for the slideshow export currently in development)
- WebContainers (for interactive code execution currently in development)

### AI-Assistance Disclosure

AI coding assistants were used during development to help debug React and TypeScript issues, generate boilerplate code and explore architectural approaches.

However, the product concept, feature selection, architectural decisions, implementation direction, testing and final integration decisions were handled by me.

I review and understand the code integrated into the project and can explain the architecture and functionality of its components.

---

## 6. Running the Project Locally

To test PadhAI locally, clone the repository and install its dependencies:

```bash
git clone https://github.com/Aditya-cyber-hind/PadhAI.git

cd PadhAI

npm install --legacy-peer-deps

npm run dev
```

**Important:** The application requires the appropriate environment variables and API credentials to access its external services. Refer to `README.md` for the complete setup instructions.

**Live application:** https://padh-aiaditya.vercel.app/

**Source code:** https://github.com/Aditya-cyber-hind/PadhAI

---

## 7. Hackathon Development Commit History

Transparency and verifiable development history are important parts of this submission.

The following command displays the commits made after the established baseline:

```bash
git log cosmo-hacks-2026-baseline..HEAD --oneline
```

For a detailed overview of the files changed:

```bash
git diff --stat cosmo-hacks-2026-baseline..HEAD
```

For the complete changes:

```bash
git diff cosmo-hacks-2026-baseline..HEAD
```

The baseline tag, commit history and code differences collectively document the development undertaken during Cosmo Hacks 2026.

---

## 8. License

PadhAI is an open-source project distributed under the MIT License.

See [`LICENSE`](./LICENSE) for the complete license text.

---

## 9. About the Developer

**Aditya Choudhary**  
13-year-old developer from India  
Founder and solo developer of PadhAI.

- **GitHub:** [Aditya-cyber-hind](https://github.com/Aditya-cyber-hind)
- **Project:** [PadhAI](https://padh-aiaditya.vercel.app/)

PadhAI started as an attempt to solve a problem I experienced as a student: using multiple AI tools to study, switching between different platforms and struggling to keep learning materials organized.

I wanted to build a single workspace where students could understand their own learning materials through source-grounded AI conversations, quizzes, flashcards, visual knowledge maps and other interactive learning tools.

Cosmo Hacks 2026 gives me an opportunity to take that existing foundation further by introducing new ways for students to interact with and learn from their study materials.

**PadhAI — Your Documents. Your Knowledge. Your AI Study Workspace.**