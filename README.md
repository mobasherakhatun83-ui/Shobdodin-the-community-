# Shobdodin-the-community-
<div align="center">

# শব্দদিন · Shobdodin
### Bridging Linguistic Divides, Empowering Local Communities, One Word a Day

[![Next.js](https://img.shields.io/badge/Next.js-16.4.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.6-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45.2-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.17-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

**A zero-cost, community-curated, AI-and-API-powered English-to-Bengali micro-learning platform built for over 270 million Bengali speakers worldwide.**

[Explore Architecture](#-system-architecture--autonomous-ingestion-pipeline) · [Community Impact](#-the-mission-hyper-local-linguistic-equity) · [API Reference](#-open-public-api) · [Quick Start](#-local-development--deployment)

</div>

---

## 🌍 The Mission: Hyper-Local Linguistic Equity

Language should be a bridge to global opportunity, never a gatekeeper. Across Bengal—from rural classrooms and neighborhood markets (*বাজার*) to local health clinics and railway stations—millions of students, parents, and workers encounter English daily without accessible, culturally grounded learning tools.

**শব্দদিন (Shobdodin)** reimagines vocabulary acquisition as a **public digital good**:
* **Frictionless Access (Zero Login Required):** Designed for shared family smartphones and low-bandwidth environments. Cookie-based anonymous state (`shobdodin_vid`) lets learners bookmark difficult words and track quiz mastery without passwords, emails, or paywalls.
* **Culturally Rooted Experience:** Built Bengali-first (`lang="bn"`) with native Bengali numerals (`০–৯`), traditional *Alpona* visual motifs, the six Bengali seasons (*ঋতু*), and the *Bangla Sôn* (বাংলা সন) calendar synchronized to `Asia/Dhaka` midnight.
* **Participatory Community Lexicon:** Standard dictionaries miss the vocabulary that matters on the ground. Through the **পাঠকের প্রস্তাব (Community Suggestions)** portal, local teachers, students, and citizens submit real-world words they encounter in clinics, offices, and classrooms—which human curators review and promote into the permanent dictionary.

---

## ✨ Core Features & User Journey

| Module | Route | Purpose & Engineering Highlights |
| :--- | :--- | :--- |
| **Daily Word Engine** | `/` | Deterministic, advisory-locked (`pg_advisory_xact_lock`) daily word selection synchronized to `Asia/Dhaka` midnight with a live Bengali countdown timer, IPA pronunciation, bilingual usage examples, and glosses. |
| **Interactive Dictionary** | `/archive` | Paginated, full-text bilingual search (`ilike` across English, Bengali headwords, and meanings) with multi-faceted filtering by cultural themes (*দৈনন্দিন*, *অনুভূতি*, *মন ও চিন্তা*, *প্রকৃতি*) and corpus-derived difficulty tiers (*সহজ*, *মধ্যম*, *কঠিন*). |
| **Active Recall Quiz** | `/quiz` | Dynamic 8-question multiple-choice assessment generated on the fly with instant feedback, detailed bilingual explanations, and persistent progress tracking. |
| **Personal Wordbook** | `/saved` | Zero-auth personal vocabulary vault allowing learners to save and review challenging words across sessions. |
| **Community Portal** | `/community` | Crowdsourced lexical intake where local communities submit words, contextual notes, and everyday usage scenarios, tracking real-time approval metrics. |
| **Curator Console** | `/curate` | Editorial workbench enabling community moderators to approve/publish reader submissions or trigger on-demand API harvesting batches (`POST /api/words/fetch`). |

---

## 🏗️ System Architecture & Autonomous Ingestion Pipeline

**Shobdodin** eliminates static, hardcoded vocabulary lists. Instead, it implements a self-healing, resilient **Multi-Source Lexical Harvesting Pipeline** (`src/lib/harvest.ts` & `src/lib/dictionary.ts`) that autonomously discovers, enriches, classifies, and translates English words into Bengali at runtime.

```mermaid
flowchart LR
    A[Seed Discovery<br/>Datamuse / Random Word API] --> B[Semantic Clustering<br/>Round-Robin Topic Diversity]
    B --> C[Lexical Enrichment<br/>Free Dictionary API<br/>IPA, POS, Definitions, Examples]
    C --> D[Corpus Frequency Scoring<br/>Difficulty Classification<br/>সহজ / মধ্যম / কঠিন]
    D --> E[Bilingual Translation<br/>MyMemory API + Regex Sanitization]
    E --> F[(PostgreSQL + Drizzle ORM<br/>Self-Replenishing Lexicon)]
```

### Key Engineering Decisions
1. **Self-Replenishing Cold-Start & Background Top-Up (`ensureDictionaryReady`):**
   * Before serving reads, the store checks dictionary inventory against `TARGET_DICTIONARY_SIZE`.
   * On an empty database, it executes a minimal synchronous harvest (`coldPromise`) so the first visitor immediately sees a complete word; subsequent replenishment runs asynchronously in the background (`backgroundHarvest`) to keep P99 page latency near zero.
2. **Distributed Concurrency Safety:**
   * Midnight word rollovers use PostgreSQL transactional advisory locks (`DAILY_LOCK_KEY`) to guarantee that concurrent traffic spikes at 00:00 `Asia/Dhaka` never trigger race conditions or duplicate daily entries.
3. **Strict Linguistic Sanitization (`cleanHeadword`):**
   * Automated translations are validated against Unicode Bengali ranges (`[\u0980-\u09FF]`), stripped of leaked Latin/numeric tokens, and bounded by length to ensure crisp, dictionary-grade headwords.
4. **Corpus-Driven Difficulty & Thematic Taxonomy (`src/lib/taxonomy.ts`):**
   * Words are automatically bucketed into learner levels (*সহজ* / Easy, *মধ্যম* / Medium, *কঠিন* / Hard) using real corpus frequency-per-million metrics, and classified into everyday Bengali life domains using bilingual keyword scoring.

---

## 🗄️ Database Schema

Built with **Drizzle ORM** (`src/db/schema.ts`) on **PostgreSQL**, structured around five normalized tables:

* **`words`**: Stores the canonical bilingual lexicon (`slug`, `english`, `bengali`, `pronunciation`, `partOfSpeech`, `meaningBn`, `definitionEn`, `exampleEn`, `exampleBn`, `exampleGloss`, `category`, `level`, `synonyms`, `source`, `frequency`).
* **`daily_words`**: Maps each `forDate` (`YYYY-MM-DD` in `Asia/Dhaka`) to a unique `wordId` with cascade integrity.
* **`favorites`**: Tracks saved vocabulary per anonymous `visitorId` with a composite unique constraint (`favorites_visitor_word_key`).
* **`word_suggestions`**: Captures community-submitted words (`name`, `english`, `bengali`, `meaningBn`, `note`, `status`) awaiting editorial curation.
* **`quiz_answers`**: Logs anonymous learner quiz attempts (`visitorId`, `wordId`, `correct`) to power community-wide learning counters.

---

## 🔌 Open Public API

**Shobdodin** exposes clean RESTful endpoints under `src/app/api/` so local developers, EdTech builders, and community bots (WhatsApp, Telegram, Discord) can integrate daily Bengali vocabulary into their own tools:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/today` | Returns today's featured Word of the Day (`Asia/Dhaka`), including Bengali date metadata and examples. |
| `GET` | `/api/words` | Paginated query endpoint supporting `q` (search), `category`, and `level` filters. |
| `GET` | `/api/words/[slug]` | Retrieves full lexical details, IPA, and synonyms for a specific word. |
| `POST` | `/api/words/fetch` | Triggers the autonomous harvesting pipeline (`{ "count": 8 }`) to ingest new validated words from upstream APIs. |
| `GET / POST` | `/api/favorites` | Reads or toggles bookmarked words for the active visitor session. |
| `GET / POST` | `/api/quiz` | Fetches randomized quiz questions or records learner answers. |
| `GET / POST` | `/api/suggestions` | Lists community proposals or submits a new word suggestion. |
| `GET` | `/api/stats` | Returns aggregate platform health and learning metrics (total words, published days, correct quiz answers). |
| `GET` | `/api/health` | Lightweight database connectivity and service liveness check. |

---

## 📂 Project Structure

```text
daily-bengali-word-app/
├── drizzle.config.json          # Drizzle Kit migration & schema configuration
├── next.config.ts               # Next.js 16 runtime configuration
├── package.json                 # Dependencies & scripts (dev, build, lint, typecheck)
└── src/
    ├── app/
    │   ├── api/                 # REST API route handlers (today, words, quiz, suggestions, health)
    │   ├── archive/             # Searchable & filterable Bengali-English dictionary UI
    │   ├── community/           # Crowdsourced word proposal portal
    │   ├── curate/              # Editorial moderation & API harvest console
    │   ├── quiz/                # Interactive 8-question active recall quiz
    │   ├── saved/               # Cookie-persisted personal wordbook
    │   ├── words/[slug]/        # Dedicated SEO-friendly word detail pages
    │   ├── globals.css          # Custom Alpona patterns, river textures & Bengali typography
    │   ├── layout.tsx           # Root layout with Noto Serif Bengali & Inter fonts
    │   └── page.tsx             # Daily Word hero, countdown & 3-step learning guide
    ├── components/              # Modular client & server UI components (QuizGame, CurateForm, Countdown, etc.)
    ├── db/
    │   ├── index.ts             # PostgreSQL connection pool & Drizzle client
    │   └── schema.ts            # Relational schema & TypeScript inference types
    └── lib/
        ├── date.ts              # Bengali calendar, ঋতু (seasons), Bangla Sôn & Dhaka timezone math
        ├── dictionary.ts        # Fault-tolerant upstream API clients (Datamuse, Free Dictionary, MyMemory)
        ├── harvest.ts           # Round-robin semantic clustering & Bengali headword sanitization
        ├── store.ts             # Transactional data access layer & background self-replenishment
        ├── taxonomy.ts          # Bilingual theme classification & corpus frequency difficulty mapping
        └── visitor.ts           # Privacy-first anonymous cookie identity management
```

---

## 🚀 Local Development & Deployment

### Prerequisites
* **Node.js** `20.x` or later
* **PostgreSQL** `15+` (compatible with Neon, Supabase, Railway, or local Postgres)

### 1. Clone & Install
```bash
git clone [https://github.com/](https://github.com/)<your-username>/daily-bengali-word-app.git
cd daily-bengali-word-app
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/shobdodin"
```

### 3. Push Database Schema
```bash
npx drizzle-kit push
```

### 4. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000`. On your first visit, **Shobdodin** will automatically harvest an initial batch of words from live dictionary APIs and publish today's word.

---

## 🔭 Roadmap for Scale & Ecosystem Impact

* **Web Speech API & Native Bengali TTS:** Audio pronunciation playback for both English headwords and Bengali example sentences to support early readers and auditory learners.
* **Offline-First PWA & Service Workers:** Caching daily words and saved wordbooks locally so students in rural areas with intermittent connectivity can study uninterrupted.
* **SMS / WhatsApp Daily Digest Webhook:** Lightweight daily push integration for feature-phone and low-data community groups.
* **Role-Based Community Moderator Auth:** Multi-tier editorial workflows for school teachers and regional Bengali language educators.

---

<div align="center">

**Built with care for Bengali learners everywhere · নিঃশুল্ক, উন্মুক্ত ও সমষ্টিগত**

</div>
