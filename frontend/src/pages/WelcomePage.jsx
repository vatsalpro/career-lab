import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  UserCheck,
  Cpu,
  Database,
  Globe,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Terminal,
  Sliders,
  Map,
  MessageSquare,
  Play
} from 'lucide-react';

const PREVIEW_TRACKS = {
  Web: {
    badge: 'Web Development • JavaScript Sandbox',
    title: 'Full-Stack API: URL Query String Parser',
    role: 'Frontend / Full-Stack Web Developer',
    snippet: `// Trial #2 — Live Node.js VM Sandbox
function parseQueryParams(queryString) {
  const clean = queryString.replace(/^\\?/, '');
  return Object.fromEntries(
    clean.split('&').filter(s => s.includes('='))
      .map(s => s.split('='))
  );
}`,
    metrics: [
      { label: 'Diagnostic Accuracy', val: 92, color: 'bg-emerald-500' },
      { label: 'Execution Fluidity', val: 86, color: 'bg-blue-500' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 100, color: 'bg-amber-500' }
    ],
    roadmapPreview: 'HTML & CSS → JavaScript → React → Node.js & Express'
  },
  Data: {
    badge: 'Data Analytics • SQL & Python Pipeline',
    title: 'SQL Diagnostic: The Disappearing Customer Mystery',
    role: 'Data Analyst / Data Scientist',
    snippet: `-- Trial #1 — Spot the LEFT JOIN bug
SELECT u.user_id, u.name, o.amount
FROM users u
LEFT JOIN orders o
  ON u.user_id = o.user_id
  AND o.status = 'completed'; -- Preserves NULL buyers!`,
    metrics: [
      { label: 'Diagnostic Accuracy', val: 90, color: 'bg-emerald-500' },
      { label: 'Query Speed', val: 84, color: 'bg-indigo-500' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 95, color: 'bg-amber-500' }
    ],
    roadmapPreview: 'SQL → Python → NumPy & Pandas → Data Visualization'
  },
  'AI/ML': {
    badge: 'AI & Machine Learning • Model Diagnostics',
    title: 'Core Algorithm: Vector Cosine Similarity',
    role: 'AI / Machine Learning Engineer',
    snippet: `# Trial #2 — Isolated Python 3 Sandbox
def cosine_similarity(vec_a, vec_b):
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm = (sum(x**2 for x in vec_a)**0.5) * (sum(y**2 for y in vec_b)**0.5)
    return round(dot / norm, 4) if norm else 0.0`,
    metrics: [
      { label: 'Diagnostic Accuracy', val: 88, color: 'bg-emerald-500' },
      { label: 'Hint Independence', val: 90, color: 'bg-violet-500' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 92, color: 'bg-amber-500' }
    ],
    roadmapPreview: 'Python → NumPy & Pandas → Statistical Analysis → ML'
  }
};

export default function WelcomePage({ onStartWithTrack, onStartDemo }) {
  const [previewTrack, setPreviewTrack] = useState('Web');
  const activePreview = PREVIEW_TRACKS[previewTrack];

  return (
    <div className="animate-in fade-in duration-500">
      {/* Full-Width SaaS Hero Section */}
      <section className="relative bg-white border-b border-slate-200/90 overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate opacity-45 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>AI-Powered Career Development Platform</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Don’t guess your tech career.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
                  Try the actual work first.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Self-reported resumes overestimate skills and ignore whether you actually enjoy the day-to-day work. Take short hands-on trials in{' '}
                <strong className="text-slate-900 font-semibold">Web Development</strong>,{' '}
                <strong className="text-slate-900 font-semibold">Data Analytics</strong>, or{' '}
                <strong className="text-slate-900 font-semibold">AI & Machine Learning</strong>{' '}
                to unlock a verified Fit Map, Gap Radar, and Time-Fitted Weekly Roadmap.
              </p>

              {/* Primary CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  onClick={() => onStartWithTrack('Explore')}
                  className="inline-flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                >
                  <span>Start Personalized Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onStartDemo}
                  className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold text-sm sm:text-base px-6 py-3.5 rounded-xl border border-slate-200 transition-all"
                >
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>Try Live Demo Student</span>
                </button>
              </div>

              {/* Direct Track Quick-Launchers */}
              <div className="pt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700 mr-1">Or start directly in:</span>
                <button
                  onClick={() => onStartWithTrack('Web')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold transition-colors"
                >
                  Web Development →
                </button>
                <button
                  onClick={() => onStartWithTrack('Data')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-semibold transition-colors"
                >
                  Data Analytics →
                </button>
                <button
                  onClick={() => onStartWithTrack('AI/ML')}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-semibold transition-colors"
                >
                  AI & ML →
                </button>
              </div>

              {/* Trust Strip */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Live JS & Python Sandboxes
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Time-Budget Reality Checks
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Zero-Key Resilient AI
                </span>
              </div>
            </div>

            {/* Right Interactive Product Preview Window */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden">
                {/* Window Chrome + Interactive Track Switcher */}
                <div className="bg-slate-900 px-4 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="ml-2 text-[11px] font-mono text-slate-400">careerlab.studio</span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
                    {['Web', 'Data', 'AI/ML'].map(tr => (
                      <button
                        key={tr}
                        onClick={() => setPreviewTrack(tr)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                          previewTrack === tr
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Window Body */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                      {activePreview.badge}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Interactive Preview</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">{activePreview.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Target Role: {activePreview.role}</p>
                  </div>

                  {/* Code Snippet */}
                  <pre className="bg-slate-950 text-emerald-400 p-3.5 rounded-xl text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800">
                    {activePreview.snippet}
                  </pre>

                  {/* Live Fit Telemetry Bars */}
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Sample Evidence Signal</span>
                      <span className="text-blue-600">Verified via Trial</span>
                    </div>
                    {activePreview.metrics.map(m => (
                      <div key={m.label} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-600">
                          <span>{m.label}</span>
                          <span className="font-bold text-slate-900">{m.val}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`${m.color} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${m.val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-500 truncate pr-2">
                      Path: <strong className="text-slate-700">{activePreview.roadmapPreview}</strong>
                    </span>
                    <button
                      onClick={() => onStartWithTrack(previewTrack)}
                      className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <Play className="w-3.5 h-3.5 fill-blue-600" />
                      <span>Try {previewTrack}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* 3 Career Tracks Section */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Choose One Track or Compare All Three
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Hands-On Diagnostic Career Tracks
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Already know you want Web Development or Data? Start directly in that track. Undecided? Compare all three side-by-side.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Web Card */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <Globe className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
                    JS Sandbox + Runtime
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Web Development</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Debug browser Event Loop microtasks and implement a real JavaScript URL query parser in our isolated Node.js sandbox.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['JavaScript', 'React', 'HTML & CSS', 'Node.js & Express', 'RESTful APIs'].map(s => (
                    <span key={s} className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onStartWithTrack('Web')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold transition-colors"
              >
                <span>Start Web Development Path</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Data Card */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                    <Database className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-200">
                    SQL + Python Data
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Data Analytics & Science</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Uncover why a SQL LEFT JOIN lost non-buying customers and build an outlier-safe telemetry imputation pipeline.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['SQL', 'Python', 'NumPy & Pandas', 'Data Visualization', 'Statistics'].map(s => (
                    <span key={s} className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onStartWithTrack('Data')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold transition-colors"
              >
                <span>Start Data Analytics Path</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* AI/ML Card */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full border border-blue-200">
                    ML + Embeddings
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">AI & Machine Learning</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Diagnose training vs. validation loss curves and code a zero-safe cosine similarity engine for RAG retrieval.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Python', 'Machine Learning', 'Model Evaluation', 'LLM Integration', 'RAG'].map(s => (
                    <span key={s} className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onStartWithTrack('AI/ML')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold transition-colors"
              >
                <span>Start AI & ML Path</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Platform Architecture Bento Grid */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              How CareerLab Works
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Deterministic Scoring Meets Grounded AI Coaching
            </h2>
            <p className="text-sm text-slate-600">
              Plain code computes every score, prerequisite order, and weekly hour budget—while AI explains your misconceptions and coaches your interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">1. Hands-On Trials</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real code & diagnostic tasks record correctness, speed, progressive hints used, and whether the work felt energizing or draining.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">2. Gap & What-If Engine</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trial-verified skills carry 3× the weight of self-reported claims. Toggle prospective skills to simulate instant readiness boosts.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">3. Time-Fitted Roadmap</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Topological Kahn ordering sequences prerequisites into your exact hrs/week budget—flagging unrealistic deadlines upfront.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">4. Projects & AI Coach</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Build portfolio projects matched to your missing skills and practice targeted technical + STAR questions with the AI Coach.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
