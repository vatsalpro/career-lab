# CareerLab — "Try Before You Choose"
### Evidence-First AI Career Discovery, Skill-Gap Diagnostics, Time-Fitted Roadmaps & Live Interview Coaching

> 🌐 **Live Web App (Vercel):** **[https://career-lab-delta.vercel.app](https://career-lab-delta.vercel.app)**
> 🎥 **Screen-Recording Demo Video (MP4):** **[Watch Demo Video on Google Drive](https://drive.google.com/file/d/1frWGp72dsJOWiV6voITvqtMsRTlKpTIX/view?usp=sharing)**
> 📊 **Project Presentation Deck (`CareerLab.pptx`):** **[Download / View in Repo (`docs/CareerLab.pptx`)](./docs/CareerLab.pptx)** • **[Full Demo + PPT Google Drive Folder](https://drive.google.com/drive/folders/1wdtAQLN3zpdkwAlJfUV2X8Qq_YTl526l?usp=sharing)**
> 👨‍💻 **Author & Organization:** **Vatsal Kumar** (`+919611877514`) • **M S Ramaiah Institute of Technology (MSRIT), Bangalore**

[![Live Demo](https://img.shields.io/badge/Live%20App-career--lab--delta.vercel.app-000000?logo=vercel&logoColor=white)](https://career-lab-delta.vercel.app)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express%205-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%208-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4%20%2B%20Framer%20Motion-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![AI Providers](https://img.shields.io/badge/AI-Groq%20%7C%20Gemini%203.8%20%7C%20Zero--Key%20Fallback-6366F1)](#6-ai-integration--every-ai-tool-used)
[![Automated Tests](https://img.shields.io/badge/Tests-9%2F9%20Passing-10B981)](#8-local-setup--one-command-quickstart)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg)](./LICENSE)

---

## Table of Contents
1. [Problem & Core Innovation ("Try Before You Choose")](#1-problem--core-innovation-try-before-you-choose)
2. [Hackathon Rubric & Capability Matrix](#2-hackathon-rubric--capability-matrix)
3. [System Architecture & Diagrams](#3-system-architecture--diagrams)
   - [3.1 Full-Stack & Serverless Architecture](#31-full-stack--serverless-architecture)
   - [3.2 End-to-End Diagnostic & Readiness Sequence](#32-end-to-end-diagnostic--readiness-sequence)
   - [3.3 Skill Mastery & Progress State Machine](#33-skill-mastery--progress-state-machine)
4. [Core Engineering & Mathematical Models](#4-core-engineering--mathematical-models)
5. [Repository Structure](#5-repository-structure)
6. [AI Integration & Every AI Tool Used](#6-ai-integration--every-ai-tool-used)
7. [REST API Reference](#7-rest-api-reference)
8. [Local Setup & One-Command Quickstart](#8-local-setup--one-command-quickstart)
9. [Deploying to Vercel](#9-deploying-to-vercel)
10. [Open-Source Attribution & Delta Changelist](#10-open-source-attribution--delta-changelist)
11. [Limitations, Fairness & Privacy](#11-limitations-fairness--privacy)

---

## 1. Problem & Core Innovation ("Try Before You Choose")

Most student career platforms suffer from the **Self-Report Fallacy**: students check off skills they barely touched in a lecture, pick a trending job title blindly, and receive a generic 6-month checklist they abandon in week two.

**CareerLab replaces self-reported guesswork with empirical hands-on evidence:**

| Dimension | Traditional Career Platforms | CareerLab ("Try Before You Choose") |
|---|---|---|
| **Career Exploration** | Static personality quizzes or buzzword lists | **6 Hands-On Mini-Trials** across **Web Development**, **Data Analytics**, and **AI / ML** (reasoning + live isolated code sandboxes) |
| **Skill Verification** | Trusts self-reported resume keywords equally | **Confidence-Weighted Skill Model**: trial-verified telemetry (`0.85–0.95` confidence) outweighs self-reported claims (`0.40` confidence) |
| **Intrinsic Fit** | Ignores whether the student enjoys the actual work | Captures post-task **Energy Telemetry** (*Fun* 😊 / *Okay* 😐 / *Draining* 😫) alongside accuracy, velocity, and hint independence |
| **Roadmap Planning** | Flat topic lists ignoring prerequisites & schedule | **Kahn's Topological Prerequisite Sort** + mathematical **Weekly Time-Budget Fitting** + **Reality Check** overload alerts |
| **AI Role** | Unverifiable LLM-hallucinated scores & links | **Deterministic code** grades code/math/graphs; **LLMs** diagnose misconceptions, explain fit, and power **Lumi** (multi-turn gap-aware interview coach) |
| **Resilience** | Breaks immediately when free API quotas hit `429` | **5-Tier Fallback Chain** (Groq → Gemini → OpenRouter → Ollama → Hash-Cached & Curated JSON) — **100% functional even with 0 API keys** |

---

## 2. Hackathon Rubric & Capability Matrix

Built specifically for the **UnsaidTalks "AI-Powered Career Development Platform"** hackathon:

| Required Capability | Status | Where It Lives in CareerLab |
|---|---|---|
| **Onboarding & Student Profile** | ✅ Complete | **Step 0 (`WelcomePage`) & Step 1 (`OnboardingPage`)**: Track selection, target role, study hours/week, target weeks, and self-reported baseline skills with stateless JWT session persistence. |
| **Career Exploration** | ✅ Complete | Interactive comparison of **3 Career Worlds** (*Web*, *Data*, *AI/ML*) and **6 Industry Roles** (`roles.json`) with weighted skill requirements and estimated learning hours. |
| **Hands-On Skill Assessment** | ✅ Complete | **Step 2 (`TrialsPage`)**: 6 interactive trials (3 tracks × 2 tasks: 1 diagnostic reasoning task + 1 live JavaScript/Python sandbox task), 3 progressive hints, Elo adaptive difficulty, and energy rating. |
| **AI Skill-Gap Analysis** | ✅ Complete | **Step 4 (`GapPage`)**: Synonym-normalized skill matching (`skills_graph.json`), evidence-weighted readiness score, missing/weak/verified breakdown, and interactive **What-If Simulator** (hours slider + prospective skill toggles). |
| **Personalised Time-Fitted Roadmap** | ✅ Complete | **Step 5 (`RoadmapPage`)**: Prerequisite-ordered weekly plan fitted to `hours/week × target weeks`, optimistic–realistic week range, **Reality Check** banner when target timeline is unrealistic, curated free resources (`MDN`, `freeCodeCamp`, `scikit-learn`, `PostgreSQL`), and **1-Click Adaptive Re-Plan**. |
| **Project Recommendations** | ✅ Complete | **Step 6 (`ProjectsPage`)**: Gap-matched portfolio projects (`projects.json`) ranked by direct coverage of missing/weak skills, complete with architecture milestones, tech stacks, and resume-ready impact bullets. |
| **Progress Dashboard** | ✅ Complete | **Step 7 (`DashboardPage`)**: Live readiness score ring, velocity telemetry, Elo rating badge, and interactive 4-stage skill mastery state machine (`not_started → learning → practicing → completed`). |
| **Interview Prep & Meaningful AI** | ✅ Complete | **Lumi Career & Interview Guide (`InterviewCopilot.jsx` + `/api/chat`)**: Playful animated mascot drawer available on every screen, delivering live multi-turn mock interviews, syntax-highlighted code walkthroughs, and STAR behavioral coaching grounded in the student's exact gaps. |

---

## 3. System Architecture & Diagrams

### 3.1 Full-Stack & Vercel Multi-Service Architecture

```mermaid
flowchart TB
    Router["Vercel Edge Router (vercel.json rewrites)"]

    subgraph FrontendSvc["Service: frontend (root: frontend/ | Vite + React 19 + Tailwind v4)"]
        Landing["Step 0: SaaS Welcome & Track Explorer"]
        Onboard["Step 1: Profile, Role & Schedule Setup"]
        TrialsUI["Step 2: 6 Career Trials (MCQ + Code Editor + Hints + Energy)"]
        FitUI["Step 3: 4-Factor Fit Reveal & Recharts Radar"]
        GapUI["Step 4: Evidence-Weighted Gap & What-If Simulator"]
        RoadmapUI["Step 5: Prerequisite Roadmap, Reality Check & Re-Plan"]
        ProjectsUI["Step 6: Gap-Matched Portfolio Projects"]
        DashUI["Step 7: Live Readiness Dashboard & Mastery Tracker"]
        LumiUI["Lumi AI Drawer (Animated SVG Mascot + Multi-Turn Markdown/Code)"]
    end

    subgraph BackendSvc["Service: backend (root: backend/ | Express 5 Server | entrypoint: server.js)"]
        AuthMW["Stateless JWT Auth & Cold-Start Session Hydrator"]
        TrialCtrl["Trials Controller & Isolated Child-Process Sandboxes (JS / Python)"]
        GapCtrl["Skill Gap & What-If Simulation Controller"]
        RoadCtrl["Roadmap & Task Toggle Controller"]
        ProgCtrl["Progress State Machine Controller"]
        ChatCtrl["Multi-Turn Profile-Aware Chat Controller (/api/chat)"]
    end

    subgraph CoreEngines["Deterministic Domain Engines (Pure JS — Zero LLM Hallucination)"]
        Sandbox["Code Sandbox Runner (Strict Timeout, Stripped Env, Unit Test Harness)"]
        EloEngine["Elo Adaptive Difficulty & Skill Evidence Model"]
        FitEngine["4-Factor Career Fit Calculator (Accuracy, Speed, Hints, Energy)"]
        NormEngine["Canonical Skill Alias Normalizer & Readiness Scorer"]
        TopoEngine["Kahn's Priority-Weighted Topological Sort & Time-Budget Fitter"]
    end

    subgraph LLMLayer["Resilient Multi-Provider AI Layer (backend/llm/llmClient.js)"]
        Groq["1. Groq API (openai/gpt-oss-120b • gpt-oss-20b • qwen3.8-27b)"]
        Gemini["2. Google Gemini API (gemini-3.5-flash-lite • gemini-3.8-flash)"]
        OpenRouter["3. OpenRouter (:free Models)"]
        Ollama["4. Optional Local Ollama"]
        FallbackCache["5. SHA-256 Disk Cache + Verified Fallback JSON (Zero-Key Safe)"]
    end

    subgraph DataLayer["Self-Contained Ontology & Persistence (backend/data/)"]
        Ontology["roles.json • skills_graph.json • trials.json • resources.json • projects.json"]
        Store["JSON Store (backend/data/db.json locally | /tmp/careerlab_data on Vercel)"]
    end

    Router -->|"/api/(.*)"| AuthMW
    Router -->|"/(.*)"| FrontendSvc
    FrontendSvc -->|"Relative /api/* fetches"| Router
    Landing & Onboard & TrialsUI & FitUI & GapUI & RoadmapUI & ProjectsUI & DashUI --> AuthMW
    LumiUI --> ChatCtrl
    AuthMW --> TrialCtrl & GapCtrl & RoadCtrl & ProgCtrl & ChatCtrl

    TrialCtrl --> Sandbox & EloEngine & FitEngine
    GapCtrl --> NormEngine
    RoadCtrl --> TopoEngine
    ProgCtrl --> NormEngine

    TrialCtrl & FitEngine & GapCtrl & ChatCtrl --> Groq
    Groq -->|429 / Missing Key| Gemini
    Gemini -->|429 / Missing Key| OpenRouter
    OpenRouter -->|Unavailable| Ollama
    Ollama -->|Offline| FallbackCache

    CoreEngines --> Ontology
    BackendSvc --> Store
```

---

### 3.2 End-to-End Diagnostic & Readiness Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as React Frontend
    participant API as Express / Vercel API
    participant Sandbox as Isolated JS/Py Sandbox
    participant Engine as Deterministic Math Engines
    participant LLM as Multi-Provider LLM Chain

    Student->>UI: Select Track, Role, Hours/Wk & Baseline Skills
    UI->>API: POST /api/profile/save
    API-->>UI: Signed Stateless JWT (embeds profileSnapshot)

    loop Hands-On Career Trials (Web, Data, AI/ML)
        Student->>UI: Submit Reasoning Choice or Code + Energy Rating
        UI->>API: POST /api/trials/submit
        alt Coding Trial
            API->>Sandbox: Execute in isolated child process (2.5s timeout)
            Sandbox-->>API: Unit test pass/fail telemetry
        end
        API->>Engine: Update Elo rating + weighted skill mastery & confidence
        API->>LLM: Tag conceptual misconception (Zod-validated JSON)
        LLM-->>API: Targeted pedagogical feedback (or verified fallback)
        API-->>UI: Graded result + Elo delta + misconception coaching
    end

    UI->>API: GET /api/trials/fit-map
    API->>Engine: Compute 4-factor Career Fit scores across all tracks
    API->>LLM: Generate grounded narrative explanation
    API-->>UI: Radar scores + per-factor breakdown + "Early Signal" badge

    UI->>API: POST /api/gap/analyze & POST /api/roadmap/generate
    API->>Engine: Alias-normalize skills -> Kahn's topological sort -> Fit to hrs/wk
    Engine-->>API: Weekly phases + time-to-ready range + Reality Check warning
    API-->>UI: Interactive Gap Matrix, What-If Sliders & Weekly Roadmap

    Student->>UI: Ask Lumi any coding, concept, or mock interview question
    UI->>API: POST /api/chat (message + multi-turn history + live gap context)
    API->>LLM: generateChatMarkdown (Groq gpt-oss-120b -> Gemini Flash)
    LLM-->>API: Tailored Markdown + syntax-highlighted code blocks
    API-->>UI: Live AI coaching + dynamic follow-up chips
```

---

### 3.3 Skill Mastery & Progress State Machine

```mermaid
stateDiagram-v2
    [*] --> not_started: Missing Skill Identified in Gap Analysis
    not_started --> learning: Start First Roadmap Milestone (1–39% Tasks Done)
    learning --> practicing: Build Hands-On Exercise / Pass Trial w/ Hints (40–99% Done)
    practicing --> completed: All Skill Milestones Completed or High-Mastery Trial (100%)
    completed --> practicing: Milestone Unchecked for Review
```

---

## 4. Core Engineering & Mathematical Models

> **Strict Architectural Rule:** LLMs **never** invent scores, prerequisite graphs, or hour estimates. All quantitative decisions run in deterministic, unit-tested JavaScript modules:

1. **4-Factor Career Fit Formula (`backend/services/fitMap.service.js`)**:
   $$\text{FitScore}_{\text{track}} = 0.40 \cdot \text{Accuracy} + 0.20 \cdot \text{SpeedScore} + 0.20 \cdot \text{HintIndependence} + 0.20 \cdot \text{EnergyScore}$$
   - Tracks without direct trial attempts yet receive conservative baseline priors clearly marked **"Early Signal — Retake Trials to Refine"**.
2. **Adaptive Elo Rating (`backend/services/trialRunner.service.js`)**:
   - Student skill rating starts at `1200` and updates after each trial against task difficulty (`1150–1300`) using standard logistic expectation $E = \frac{1}{1 + 10^{(R_{\text{task}} - R_{\text{user}})/400}}$ with hint-adjusted score factor $K = 32$.
3. **Confidence-Weighted Skill Evidence (`backend/services/skillModel.service.js`)**:
   - Trial-verified skills carry `0.85–0.95` confidence and directly reflect measured performance; unverified self-reported claims are capped at `0.40` confidence (`55%` provisional mastery) until proven in trials or roadmap tasks.
4. **Topological Prerequisite Ordering & Time-Budget Fitting (`backend/services/dependencyResolver.service.js`, `timeFitRoadmap.service.js`)**:
   - Missing/weak skills and their upstream prerequisites in `skills_graph.json` are ordered via priority-weighted **Kahn's Algorithm** (guaranteeing e.g. `JavaScript → React → Next.js` and `Python → Pandas → Scikit-Learn`).
   - Total hours $\sum H_i \cdot (1 - \text{mastery}_i / 100)$ are packed into weekly phases bounded by `hoursPerWeek`. If `requiredWeeks > targetWeeks * 1.15`, a **Reality Check** alert recommends concrete scope or schedule adjustments.

---

## 5. Repository Structure

```text
careerlab/
├── api/
│   └── index.js                        # Vercel Serverless Function entrypoint
├── backend/
│   ├── config/
│   │   └── db.js                       # Zero-dependency JSON store (/tmp fallback on serverless)
│   ├── controllers/                    # Express route handlers (auth, profile, trials, gap, roadmap, progress, chat)
│   ├── data/
│   │   ├── roles.json                  # 6 curated roles across Web, Data & AI/ML with skill weights
│   │   ├── skills_graph.json           # Canonical skill prerequisites, learning hours & synonym aliases
│   │   ├── trials.json                 # 6 hands-on trials (prompts, starter code, unit tests, 3 hints, misconceptions)
│   │   ├── resources.json              # Verified free learning links (MDN, freeCodeCamp, official docs)
│   │   ├── projects.json               # Gap-matched portfolio project blueprints & resume impact bullets
│   │   └── fallbacks/                  # Verified offline JSON fallbacks for 0-key operation
│   ├── llm/
│   │   ├── llmClient.js                # Multi-provider chain + 429 retry + Zod validation + SHA-256 disk cache
│   │   └── schemas.js                  # Strict Zod schemas for structured LLM outputs
│   ├── middleware/
│   │   └── auth.middleware.js          # JWT verification + stateless serverless profile hydration
│   ├── routes/                         # Modular Express routers (/api/auth, /profile, /jd, /trials, /gap, /roadmap, /progress, /chat)
│   ├── services/                       # Pure domain logic (trialRunner, fitMap, skillModel, dependencyResolver, timeFitRoadmap, whatIfSimulator, chat)
│   ├── scripts/
│   │   └── seed.js                     # Clean fictional demo student seeder (zero personal data)
│   ├── tests/
│   │   └── careerlab.test.js           # 9-suite automated unit + end-to-end integration tests
│   └── server.js                       # Express 5 app setup, CORS, static SPA serving & health check
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── AmbientBackground.jsx   # Animated pastel aurora & SVG ribbon backdrop
│       │   ├── CoachMascot.jsx         # Playful interactive SVG mascot ("Lumi") with mood animations
│       │   ├── InterviewCopilot.jsx    # Multi-turn Live AI drawer with code/table/Markdown renderer
│       │   ├── Navbar.jsx              # Sticky glass header & track indicator
│       │   ├── Stepper.jsx             # Interactive 7-stage progress navigator
│       │   └── Footer.jsx              # SaaS navigation footer
│       ├── pages/                      # WelcomePage, OnboardingPage, TrialsPage, FitRevealPage, GapPage, RoadmapPage, ProjectsPage, DashboardPage
│       ├── lib/api.js                  # Typed fetch client & local session storage helpers
│       └── App.jsx                     # Root state synchronisation across all 8 views
├── vercel.json                         # One-click Vercel build & /api/* rewrite config
├── .env.example                        # Documented optional environment variables
├── LICENSE                             # MIT License
└── package.json                        # Root workspace scripts (install:all, dev, test, seed)
```

---

## 6. AI Integration & Every AI Tool Used

In full compliance with the hackathon rules, **every AI model, API, and development tool used** is listed below:

### A. Runtime AI / LLM APIs Integrated in CareerLab
1. **Groq Cloud API (`https://api.groq.com/openai/v1`)** — Primary ultra-low-latency inference provider:
   - `openai/gpt-oss-120b` (Large tier: multi-turn Lumi technical & interview coaching, nuanced career fit narratives)
   - `openai/gpt-oss-20b` (Fast structured JSON tier: misconception tagging, gap summaries)
   - `qwen/qwen3.8-27b` (Secondary Groq fallback model)
2. **Google Gemini API (`https://generativelanguage.googleapis.com/v1beta`)** — Automatic secondary provider:
   - `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-flash-latest`
3. **OpenRouter API (`https://openrouter.ai/api/v1`)** — Tertiary fallback (`meta-llama/llama-3.3-70b-instruct:free`)
4. **Ollama Local Runtime (`http://localhost:11434`)** — Optional local offline LLM inference
5. **Deterministic Offline Fallback Engine (`backend/data/fallbacks/` + Domain Knowledge Base)** — Guarantees **100% uptime with ZERO API keys**

### B. Engineering Safeguards Around AI
- **Rate-Limit Resilience**: Automatic `429` handling respecting `Retry-After` headers before cascading to the next provider.
- **Schema Validation**: Structured outputs are validated via **Zod** (`backend/llm/schemas.js`) with automatic single-retry repair before falling back.
- **Zero-Cost Demo Caching**: Deterministic SHA-256 disk caching (`backend/data/llm_cache/`, gitignored) prevents duplicate token burn during live demos.

### C. AI Development Tools Used During Engineering
- **Google Antigravity (AI Pair-Programming IDE & Browser QA Agent)**: Used for candidate repository evaluation, architecture planning, frontend animation polish, and automated multi-scenario browser testing.

---

## 7. REST API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health & runtime version check |
| `POST` | `/api/auth/demo-login` | Instant 1-click demo student session + JWT |
| `POST` | `/api/profile/save` | Save onboarding track, target role, schedule & baseline skills |
| `GET` | `/api/profile/me` | Retrieve hydrated student profile |
| `GET` | `/api/profile/projects` | Fetch portfolio projects ranked by student's missing/weak skills |
| `GET` | `/api/jd/roles` | List all 6 curated roles across Web, Data, and AI/ML |
| `GET` | `/api/trials` | Fetch 6 diagnostic trials ordered by preferred career track |
| `POST` | `/api/trials/submit` | Grade reasoning/code submission in sandbox, update Elo & tag misconceptions |
| `POST` | `/api/trials/reset` | Clear trial telemetry for a fresh diagnostic run |
| `GET` | `/api/trials/fit-map` | Compute 4-factor Career Fit Map & AI explanation |
| `POST` | `/api/gap/analyze` | Run alias-normalized, evidence-weighted skill gap analysis |
| `POST` | `/api/gap/simulate` | Simulate What-If readiness & timeline deltas for new hours/skills |
| `POST` | `/api/roadmap/generate` | Generate prerequisite-ordered, time-fitted weekly roadmap + Reality Check |
| `POST` | `/api/roadmap/toggle-task` | Toggle milestone completion & recalculate live readiness |
| `POST` | `/api/roadmap/replan` | Dynamically re-fit remaining milestones to updated weekly hours |
| `GET` | `/api/progress/dashboard` | Aggregate mastery state machine, velocity, and readiness metrics |
| `POST` | `/api/chat` | Multi-turn profile-aware AI coaching with Lumi |

---

## 8. Local Setup & One-Command Quickstart

### Prerequisites
- **Node.js** `v18+` (tested on Node `v20`–`v24`) and **npm** `v9+`
- *(Optional)* **Python 3** on `PATH` for Python sandbox execution (JavaScript sandbox and all reasoning tasks run natively in Node with zero extra dependencies)

### Step-by-Step Installation
```bash
# 1. Clone the repository
git clone https://github.com/vatsalpro/career-lab.git
cd career-lab

# 2. Install root, backend, and frontend dependencies
npm run install:all

# 3. (Optional) Configure free AI keys — app also works 100% with ZERO keys!
cp .env.example .env
# Add GROQ_API_KEY=... or GEMINI_API_KEY=... inside .env if desired

# 4. Seed clean fictional demo data
npm run seed

# 5. Run the 9 automated unit & integration tests
npm test

# 6. Launch both backend (port 5000) and frontend (port 5173) with one command
npm run dev
```

Open **`http://localhost:5173`** in your browser!

---

## 9. Deploying to Vercel (Multi-Service Project)

Live Production Deployment: **[https://career-lab-delta.vercel.app](https://career-lab-delta.vercel.app)** (`GET /api/health` → live Express backend service)

CareerLab is configured to deploy on **Vercel Services** (`vercel.json` at repo root) as two independent services under a single domain:
- **`backend`** (`root: "backend"`, `framework: "express"`, `entrypoint: "server.js"`) — handles all `/api/(.*)` endpoints with self-contained catalog data in `backend/data/` and stateless JWT session hydration.
- **`frontend`** (`root: "frontend"`, `framework: "vite"`, `outputDirectory: "dist"`) — serves the React + Vite web app for `/(.*)`.

```bash
# Test both services together locally via Vercel CLI
npx vercel dev
```

1. Import **`vatsalpro/career-lab`** in [Vercel](https://vercel.com/new) (keep **Root Directory** as `./` so Vercel reads root `vercel.json` and detects both services).
2. *(Optional)* Add Environment Variables in Vercel Project Settings:
   - `JWT_SECRET` — any random string for signing session tokens
   - `GROQ_API_KEY` — free key from [console.groq.com](https://console.groq.com)
   - `GEMINI_API_KEY` — free key from [aistudio.google.com](https://aistudio.google.com)
3. Click **Deploy** — Vercel builds `frontend` and `backend` independently and routes `/api/*` → `backend` and `/*` → `frontend`.

---

## 10. Open-Source Attribution & Delta Changelist

Built in accordance with hackathon open-source reuse rules (MIT License preserved in [`LICENSE`](./LICENSE)):

### Reused & Adapted Foundations
1. **[Sapna677/Hackathon](https://github.com/Sapna677/Hackathon)** (*CareerReady AI*):
   - Reused lightweight Express controller/route structure, JSON-file storage concept, demo-login pattern, and chat drawer concept.
   - **Fixes applied while adapting**: Scrubbed personal email/hash from seed data, removed Electron packaging bloat, replaced unrelated quiz padding with CareerLab's 6 track-specific trials, and eliminated generic fallback URLs.
2. **[vikram-singh-7/Team_Definite_Winners](https://github.com/vikram-singh-7/Team_Definite_Winners)** (*CareerBridge AI*):
   - Ported Kahn's topological dependency resolution, skill synonym normalization, 4-state skill progress transitions (`not_started → learning → practicing → completed`), and What-If lever concepts from TypeScript/MongoDB into pure zero-DB JavaScript modules.
3. **[shivamdhaliya22/Skill2Hire-AI](https://github.com/shivamdhaliya22/Skill2Hire-AI)**:
   - Referenced role competency weighting ideas and interview question framing.

### Newly Engineered for CareerLab (Original Work)
- **6 Hands-On Career Trials (`trials.json` + `trialRunner.service.js`)** with isolated Node.js & Python child-process unit-test sandboxes, 3 progressive hints, post-trial energy telemetry, and Elo difficulty updates.
- **4-Factor Empirical Career Fit Engine (`fitMap.service.js`)** & animated Recharts Radar Fit Reveal (`FitRevealPage.jsx`).
- **Confidence-Weighted Skill Evidence Model (`skillModel.service.js`)** separating verified performance from self-reported claims.
- **Time-Budget Roadmap Fitter & Reality Check Engine (`timeFitRoadmap.service.js`)** + 1-click schedule re-planner.
- **Resilient 5-Tier Multi-Provider LLM Layer (`llmClient.js`)** supporting Groq (`gpt-oss-120b`/`20b`), Gemini (`3.5-flash-lite`/`3.8-flash`), OpenRouter, Ollama, Zod validation, `429` backoff, and SHA-256 caching.
- **Colorful Light Glass SaaS UI + Playful Animated Mascot "Lumi" (`CoachMascot.jsx`, `AmbientBackground.jsx`, `InterviewCopilot.jsx`)** & Vercel stateless serverless adapter (`api/index.js`).

---

## 11. Limitations, Fairness & Privacy

- **Early Diagnostic Signal**: Six 3-minute trials capture real problem-solving signal and intrinsic energy, not multi-month mastery. Fit scores are explicitly labelled *"Early Signal — Retake or Complete Projects to Refine"*.
- **Algorithmic Fairness**: Readiness, fit, and timelines depend **100% on demonstrated trial telemetry and study hours** — zero demographic, gender, age, or college-tier attributes are collected or used.
- **Privacy & Secret Safety**: No user resumes or personal PII are stored in the repository; API keys live strictly in gitignored `.env` environment variables.

---

## 12. Author & Organization

| Field | Details |
|---|---|
| **Author** | **Vatsal Kumar** |
| **Phone** | `+919611877514` |
| **Organization** | **M S Ramaiah Institute of Technology (MSRIT), Bangalore** |
| **GitHub** | [https://github.com/vatsalpro/career-lab](https://github.com/vatsalpro/career-lab) |
| **Live Deployment** | [https://career-lab-delta.vercel.app](https://career-lab-delta.vercel.app) |
