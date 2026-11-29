# CareerLab: "Try Before You Choose"
### AI-Powered Career Development & Diagnostic Readiness Platform

> 🎥 **Demonstration Video:** [Watch the 3-Minute Working MVP Walkthrough](https://youtu.be/placeholder-demo-video)

---

## 1. Problem & Innovation
Most career platforms rely entirely on **self-reported claims** and keyword-matched resumes. Students often guess what field suits them, pursue generic roadmaps, or over-estimate their mastery.

**CareerLab changes the paradigm to "Try before you choose":**
1. Students complete **6 hands-on diagnostic mini-trials** across three high-growth tracks: **AI/ML**, **Data Analytics**, and **Web Development** (1 algorithmic reasoning task + 1 isolated coding task per domain).
2. The platform captures **correctness, response velocity, hint independence, and intrinsic energy** ("Fun 😊", "Okay 😐", "Draining 😫").
3. From this verified telemetry, CareerLab synthesizes an objective **Career Fit Map**, identifies **specific misconceptions**, computes a **Readiness Score**, and builds a **prerequisite-ordered, time-fitted weekly roadmap** with Reality Check pacing warnings.

---

## 2. Hackathon Scoring Criteria Alignment

| Evaluation Criterion | Weight | How CareerLab Delivers |
|---|---|---|
| **Functionality** | 25% | Complete working 7-stage workflow: Onboarding → 6 Career Trials → Fit Reveal → Skill Gap Analysis → Time-Fitted Roadmap → Portfolio Projects → Progress Dashboard. Runs locally with 0 API keys. |
| **AI Integration** | 20% | Resilient multi-provider chain (Groq → Gemini Flash → OpenRouter → Ollama → Cached Fallbacks). Automated misconception diagnosis, fit explanations, what-if simulations, and an interview coach copilot. |
| **Problem Understanding** | 15% | Solves talent-career misalignment by shifting from self-reported claims to empirical performance evidence and intrinsic engagement signals. |
| **UI / UX** | 15% | Guided 7-stage stepper, animated Fit Reveal with celebratory effects, Recharts Radar chart, circular readiness ring, factor breakdown bars, and dark/light mode. |
| **Demo Recording** | 15% | Prominently linked at top of documentation. |
| **Innovation** | 10% | Hands-on diagnostic mini-trials, Elo difficulty adjustments, and time-budget mathematical fitting with Reality Check alerts. |

---

## 3. System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Client ["Frontend (React + Vite + Tailwind)"]
        UI_Step["Guided 7-Stage Stepper"]
        UI_Trials["6 Diagnostic Mini-Trials"]
        UI_Radar["Recharts Radar & Factor Bars"]
        UI_Roadmap["Milestone Checklist & Replan"]
        UI_WhatIf["What-If Interactive Simulator"]
        UI_Coach["Interview Prep Copilot"]
    end

    subgraph Server ["Backend (Node.js & Express)"]
        API_Auth["Demo Auth & Session Controller"]
        API_Trials["Trial Runner & Python Sandbox"]
        API_Model["Skill Evidence & Mastery Engine"]
        API_Fit["Fit Map Calculator (4 Weighted Factors)"]
        API_Gap["Skill Gap & Readiness Engine"]
        API_TimeFit["Topological Sequencer & Time Fitter"]
        API_LLM["Multi-Provider LLM Fallback Client"]
    end

    subgraph DataStore ["Local Persistence & Fallbacks"]
        DB_JSON["JSON Data Store (db.json)"]
        CURATED_DATA["Curated Roles, Skills Graph, Projects & Resources"]
        FALLBACK_JSON["Pre-written Fallback JSON Files"]
    end

    UI_Step --> Server
    UI_Trials --> API_Trials
    API_Trials --> API_Model
    API_Model --> API_Fit
    API_Fit --> API_Gap
    API_Gap --> API_TimeFit
    API_TimeFit --> UI_Roadmap
    UI_WhatIf --> API_Gap
    UI_Coach --> API_LLM
    API_LLM --> FALLBACK_JSON
    Server --> DB_JSON
    Server --> CURATED_DATA
```

---

## 4. Artificial Intelligence Models & Provider Chain

CareerLab uses an architecture designed so that the application **never crashes even if API keys are missing, exhausted, or rate-limited**:

```
[Groq (Llama-3.3-70b / Llama-3.1-8b)]
       ↓ (if key absent or 429 rate limit)
[Google Gemini 2.5 Flash]
       ↓ (if key absent or unavailable)
[OpenRouter :free Models]
       ↓ (if key absent)
[Local Ollama (localhost:11434)]
       ↓ (if offline)
[Pre-Written Verified Fallback JSON (data/fallbacks/)]
```

### Where AI is Used:
1. **Misconception Tagging (`misconception_review`):** Diagnoses conceptual root causes from student answers.
2. **Career Fit Explanation (`fit_explanation`):** Synthesizes multidimensional factor scores into clear career guidance.
3. **Skill Gap Contextualizer (`gap_explanation`):** Formulates targeted learning priorities for missing skills.
4. **What-If Impact Advisor (`simulation_explanation`):** Details strategic advantages of acquiring prospective skills.
5. **Interview Prep Copilot (`chat_response`):** Formulates technical coding and behavioral interview guidance.

> **Design Principle:** Code strictly computes scores, readiness percentages, Elo updates, topological sequencing, and time-budget fitting. The LLM produces qualitative pedagogical feedback.

---

## 5. Technology Stack

- **Backend:** Node.js, Express, Child Process isolated execution, Zod schema validation, JSON-file database.
- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Recharts (Radar, Area), Framer Motion, Canvas-Confetti.
- **Data & Ontology:** Curated role schemas (6 roles across AI/ML, Data, Web), canonical prerequisite dependency graph with alias normalizer, verified free documentation links.

---

## 6. Setup & Installation

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Optional: Python 3 (for trial sandbox execution; reasoning mode runs universally)

### Quick Start (One Command)
```bash
# Clone the repository
git clone <your-repo-url>
cd careerlab

# Install dependencies for both backend and frontend
npm run install:all

# Seed clean demo student data
npm run seed

# Run automated test suite
npm test

# Start both backend and frontend concurrently
npm run dev
```

The application will be accessible at:
- **Frontend UI:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

### Environment Configuration (Optional)
Copy `.env.example` to `.env`:
```bash
PORT=5000
JWT_SECRET=your_jwt_secret_key
GROQ_API_KEY=
GEMINI_API_KEY=
OPENROUTER_API_KEY=
OLLAMA_BASE_URL=http://localhost:11434
```
*Note: The platform is fully operational with ZERO API keys using verified fallback stores.*

### Deploy to Vercel
This repository is pre-configured for Vercel (`vercel.json` + serverless `api/index.js` + `/tmp` ephemeral storage & stateless JWT session hydration):
1. Push `careerlab` to a GitHub repository.
2. Import the repository into [Vercel](https://vercel.com/new) (keep Root Directory as `./` — `vercel.json` automatically builds `frontend/dist` and routes `/api/*` to `api/index.js`).
3. *(Optional)* Add `JWT_SECRET`, `GROQ_API_KEY`, or `GEMINI_API_KEY` in Vercel Environment Variables, or deploy immediately with zero keys.

---

## 7. Open-Source Attribution & Credits

In compliance with hackathon rules, this project builds upon and adapts selected logic patterns from open-source hackathon repositories:

1. **[Sapna677/Hackathon](https://github.com/Sapna677/Hackathon)** (CareerReady AI):
   - Adapted the lightweight Express backend architecture, JSON-file persistence approach, demo-login token pattern, and chat copilot interface.
   - *Improvements made:* Removed personal email credentials from database seeds; replaced the quiz generator with hands-on career trials; eliminated generic external link fallbacks; integrated verified curated resource stores.
2. **[Team_Definite_Winners](https://github.com/vikram-singh-7/Team_Definite_Winners)** (CareerBridge AI):
   - Ported prerequisite dependency resolution (Kahn's topological sort with priority weights), roadmap timeline adjustment, skill normalization alias patterns, and what-if readiness calculation into pure JavaScript functions with no MongoDB dependencies.
3. **[Skill2Hire-AI](https://github.com/shivamdhaliya22/Skill2Hire-AI)**:
   - Adapted role-based interview question prompts and competency structures.

---

## 8. Limitations & Methodological Transparency

- **Early Diagnostic Signal:** The 6 hands-on trials provide an empirical starting signal of student intuition and engagement. They do not claim to replace comprehensive multi-year certifications. Students are encouraged to complete portfolio projects to continuously refine their calibration.
- **Curated Catalog:** Skill dependencies and project specifications are curated around foundational industry standards (AI/ML, Data, Web).

---

## 9. Fairness & Privacy Commitments

- **Algorithmic Fairness:** Career fit, skill gap scores, and roadmap timelines are calculated strictly from demonstrated trial telemetry (accuracy, speed, independence, and energy rating). No personal demographic identifiers (gender, ethnicity, age, or college tier) are collected or used in evaluation.
- **Privacy First:** Only fictional demonstration data is included in default database seeds. No user resumes or personal contact details are stored or shared.
