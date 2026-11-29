# CareerLab

**Try before you choose.** CareerLab is a career exploration and readiness platform that helps learners compare AI/ML, data analytics, and web development through short practical trials. It turns trial performance and learner feedback into a career fit map, a skill gap analysis, and a time-aware learning roadmap.

## What it does

CareerLab guides a learner through a seven-stage workflow:

1. **Onboarding** — create a demo session and share career interests, current skills, and available study time.
2. **Career trials** — complete six short reasoning and coding trials across AI/ML, data, and web tracks.
3. **Fit map** — compare tracks using trial correctness, response time, hint use, and the learner's energy rating.
4. **Skill gap analysis** — identify skills to build for a selected role and calculate a readiness estimate.
5. **Learning roadmap** — order learning tasks around skill prerequisites and the learner's weekly time budget.
6. **Portfolio projects** — explore projects and learning resources related to target skills.
7. **Progress and coaching** — track roadmap progress, explore what-if skill scenarios, and ask the interview copilot questions.

Scores and task ordering are calculated in application code. Language models provide explanatory and coaching text; they do not grade trial answers.

## Architecture

```mermaid
flowchart LR
    Learner([Learner]) --> Web
    subgraph Browser[React client]
        Web[React 19 and Vite]
        Pages[Onboarding, trials, fit map, gaps, roadmap, projects, dashboard]
        Charts[Readiness and fit visualizations]
        Local[Browser session and profile storage]
        Web --> Pages
        Pages --> Charts
        Web <--> Local
    end
    subgraph App[Express application]
        Routes[REST routes and controllers]
        Auth[JWT demo authentication]
        Trial[Trial runner and answer grading]
        Skills[Skill evidence and fit map]
        Gap[Gap analysis and what-if simulation]
        Roadmap[Prerequisite ordering and time fitting]
        LLM[LLM client, validation, and cache]
        Routes --> Auth
        Routes --> Trial
        Trial --> Skills
        Routes --> Skills
        Routes --> Gap
        Routes --> Roadmap
        Routes --> LLM
    end
    Pages <-->|JSON over /api| Routes
    subgraph Data[Project data]
        Catalog[Roles, trials, skills, projects, resources]
        DB[JSON-backed user and progress data]
        Fallback[Curated response fallbacks]
    end
    Trial --> Catalog
    Skills --> Catalog
    Gap --> Catalog
    Roadmap --> Catalog
    Auth <--> DB
    Trial <--> DB
    Gap <--> DB
    Roadmap <--> DB
    LLM --> Providers[Groq, Gemini, OpenRouter, optional Ollama]
    LLM --> Fallback
```

### Request and data flow

The Vite development server serves the React app on port `5173` and proxies `/api` requests to Express on port `5000`. The Express API exposes authentication, profile, roles, trials, gap analysis, roadmaps, progress, and coaching routes. The trial runner executes supported JavaScript or Python exercises with time limits and test cases. Deterministic services calculate trial results, fit signals, skill gaps, and roadmap ordering. Data catalogs live in `data/`; application records are stored in the JSON database configured by `backend/config/db.js`.

For generated coaching and explanatory text, the LLM client checks its response cache and then tries configured providers in order: Groq, Gemini, OpenRouter, and optional local Ollama. If no provider returns a valid response, it uses the task-specific JSON in `data/fallbacks/`. API keys are optional.

## Technology

- **Frontend:** React 19, Vite, Tailwind CSS 4, Recharts, Framer Motion, Lucide, and Canvas Confetti.
- **Backend:** Node.js, Express, JWT, bcryptjs, and Zod.
- **Persistence:** JSON files for the demo application data; browser local storage for client session/profile details.
- **Optional language model providers:** Groq, Google Gemini, OpenRouter, and Ollama.
- **Deployment:** Vercel configuration is included in `vercel.json` with a serverless API entry at `api/index.js`.

## Requirements

- Node.js 18 or later and npm.
- Python 3 is optional and is needed only to run Python coding trials. JavaScript trials use Node.js.

## Run locally

From the repository root:

```bash
npm run install:all
npm run seed
npm run dev
```

Open the frontend at [http://localhost:5173](http://localhost:5173). The API runs at [http://localhost:5000](http://localhost:5000), with its health endpoint at [http://localhost:5000/api/health](http://localhost:5000/api/health).

To start only one part of the app, use `npm run dev:frontend` or `npm run dev:backend`. To run the backend without watch mode, use `npm start`.

## Configuration

Create a `.env` file in the repository root if you want to configure the server or enable hosted model providers. All model keys are optional; curated fallbacks keep the explanatory features available without them.

```dotenv
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
GROQ_API_KEY=
GEMINI_API_KEY=
OPENROUTER_API_KEY=
OLLAMA_ENABLED=false
OLLAMA_MODEL=llama3
OLLAMA_BASE_URL=http://localhost:11434
```

Keep real credentials out of source control. Ollama is attempted only when `OLLAMA_ENABLED` or `OLLAMA_MODEL` is set.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install root, backend, and frontend dependencies |
| `npm run seed` | Seed the demo application data |
| `npm run dev` | Run backend and frontend together |
| `npm start` | Start the backend server |
| `npm test` | Run the Node.js backend test suite |
| `npm run build` | Build the frontend for production |

## API overview

All application endpoints are under `/api`.

| Area | Base path | Examples |
| --- | --- | --- |
| Health | `/api/health` | Service status |
| Authentication | `/api/auth` | Demo login, current user |
| Profile and roles | `/api/profile`, `/api/jd` | Save profile, browse roles and projects |
| Trials | `/api/trials` | List and submit trials, retrieve fit map and attempts |
| Skills and what-if | `/api/gap` | Analyze gaps, retrieve analysis, simulate a skill addition |
| Roadmap | `/api/roadmap` | Generate, update, and replan a roadmap |
| Progress | `/api/progress` | Dashboard progress summary |
| Coaching | `/api/chat` | Interview and career coaching conversation |

## Deploy to Vercel

The repository includes a Vercel build configuration. Import the repository into Vercel with the project root as the root directory. Set `JWT_SECRET` and any desired provider API keys in the Vercel project environment. The JSON-backed demo data and serverless filesystem are intended for demonstration; serverless local file writes are ephemeral, so use a persistent database before relying on it for production user data.

## Project layout

```text
careerlab/
├── api/                 # Vercel serverless API entry
├── backend/
│   ├── config/           # Data store configuration
│   ├── controllers/      # Request handlers
│   ├── llm/              # Provider chain, cache, and fallback logic
│   ├── middleware/       # Authentication middleware
│   ├── routes/           # Express API routes
│   ├── scripts/          # Demo data seeding
│   ├── services/         # Trial, fit, gap, roadmap, and chat logic
│   └── tests/            # Backend tests
├── data/                 # Curated catalogs and LLM fallback responses
├── frontend/src/         # React pages, components, and API client
├── package.json          # Root scripts
└── vercel.json           # Deployment configuration
```

## Scope and limitations

Career fit results are an early signal based on a small set of practical trials and learner feedback, not a certification or a definitive career assessment. The role catalog, skill dependencies, projects, and resources are curated and currently focus on AI/ML, data analytics, and web development. Learners should treat generated roadmaps as starting points and adjust them as they gain experience.
