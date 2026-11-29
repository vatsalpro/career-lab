import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Play
} from 'lucide-react';
import CoachMascot from '../components/CoachMascot';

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

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }
  })
};

export default function WelcomePage({ onStartWithTrack, onStartDemo, onOpenCoach }) {
  const [previewTrack, setPreviewTrack] = useState('Web');
  const activePreview = PREVIEW_TRACKS[previewTrack];

  return (
    <div>
      {/* Luminous Translucent Hero Section over Ambient Aurora */}
      <section className="relative bg-white/55 backdrop-blur-md border-b border-slate-200/80 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-blue-200/90 text-blue-700 text-xs font-bold shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Evidence-First AI Career Development Platform</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.06}
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.12]"
              >
                Don’t guess your tech career.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
                  Try the actual work first.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.12}
                className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl"
              >
                Self-reported resumes overestimate skills and ignore whether you actually enjoy the day-to-day work. Take short hands-on trials in{' '}
                <strong className="text-slate-900 font-semibold">Web Development</strong>,{' '}
                <strong className="text-slate-900 font-semibold">Data Analytics</strong>, or{' '}
                <strong className="text-slate-900 font-semibold">AI & Machine Learning</strong>{' '}
                to unlock a verified Fit Map, Gap Radar, and Time-Fitted Weekly Roadmap.
              </motion.p>

              {/* Primary CTAs */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.18}
                className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
              >
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onStartWithTrack('Explore')}
                  className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <span>Start Personalized Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onStartDemo}
                  className="inline-flex items-center justify-center gap-2 bg-white/95 hover:bg-white text-slate-800 font-bold text-sm sm:text-base px-6 py-3.5 rounded-xl border border-slate-200/90 shadow-2xs transition-all"
                >
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>Try Live Demo Student</span>
                </motion.button>
              </motion.div>

              {/* Direct Track Quick-Launchers */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.24}
                className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500"
              >
                <span className="font-semibold text-slate-700 mr-1">Jump straight into:</span>
                <motion.button
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onStartWithTrack('Web')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold transition-colors"
                >
                  Web Development →
                </motion.button>
                <motion.button
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onStartWithTrack('Data')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50/90 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-semibold transition-colors"
                >
                  Data Analytics →
                </motion.button>
                <motion.button
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onStartWithTrack('AI/ML')}
                  className="px-3 py-1.5 rounded-lg bg-blue-50/90 hover:bg-blue-100 text-blue-800 border border-blue-200 font-semibold transition-colors"
                >
                  AI & ML →
                </motion.button>
              </motion.div>

              {/* Welcoming Lumi Companion Greeting Strip */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.3}
                onClick={onOpenCoach}
                className="cursor-pointer group inline-flex items-center gap-3.5 bg-white/90 hover:bg-white backdrop-blur-md border border-indigo-200/80 rounded-2xl px-4 py-3 shadow-xs transition-all"
              >
                <CoachMascot size={40} />
                <div className="text-xs sm:text-sm">
                  <span className="font-bold text-slate-900">Meet Lumi, your friendly career guide! </span>
                  <span className="text-slate-600">Ask for mock interview questions or track advice anytime </span>
                  <span className="text-indigo-600 font-bold group-hover:underline">→ Chat now</span>
                </div>
              </motion.div>

              {/* Trust Strip */}
              <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-500 font-medium">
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
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-2xl shadow-indigo-950/8 overflow-hidden"
              >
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
                        className={`relative px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          previewTrack === tr
                            ? 'text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {previewTrack === tr && (
                          <motion.span
                            layoutId="heroPreviewTab"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="absolute inset-0 rounded-md bg-blue-600"
                          />
                        )}
                        <span className="relative z-10">{tr}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Window Body */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewTrack}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 space-y-4"
                  >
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
                    <div className="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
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
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${m.val}%` }}
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                              className={`${m.color} h-1.5 rounded-full`}
                            />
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
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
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
            {[
              {
                key: 'Web',
                title: 'Web Development',
                badge: 'JS Sandbox + Runtime',
                badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                iconWrapCls: 'bg-emerald-50 border-emerald-200 text-emerald-600',
                Icon: Globe,
                desc: 'Debug browser Event Loop microtasks and implement a real JavaScript URL query parser in our isolated Node.js sandbox.',
                skills: ['JavaScript', 'React', 'HTML & CSS', 'Node.js & Express', 'RESTful APIs'],
                cta: 'Start Web Development Path'
              },
              {
                key: 'Data',
                title: 'Data Analytics & Science',
                badge: 'SQL + Python Data',
                badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                iconWrapCls: 'bg-indigo-50 border-indigo-200 text-indigo-600',
                Icon: Database,
                desc: 'Uncover why a SQL LEFT JOIN lost non-buying customers and build an outlier-safe telemetry imputation pipeline.',
                skills: ['SQL', 'Python', 'NumPy & Pandas', 'Data Visualization', 'Statistics'],
                cta: 'Start Data Analytics Path'
              },
              {
                key: 'AI/ML',
                title: 'AI & Machine Learning',
                badge: 'ML + Embeddings',
                badgeCls: 'bg-blue-50 text-blue-700 border-blue-200',
                iconWrapCls: 'bg-blue-50 border-blue-200 text-blue-600',
                Icon: Cpu,
                desc: 'Diagnose training vs. validation loss curves and code a zero-safe cosine similarity engine for RAG retrieval.',
                skills: ['Python', 'Machine Learning', 'Model Evaluation', 'LLM Integration', 'RAG'],
                cta: 'Start AI & ML Path'
              }
            ].map((card, i) => {
              const Icon = card.Icon;
              return (
                <motion.div
                  key={card.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  whileHover={{ y: -6 }}
                  className="bg-white/90 backdrop-blur-md rounded-2xl p-7 border border-slate-200/90 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 hover:border-blue-300 transition-all flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${card.iconWrapCls}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${card.badgeCls}`}>
                        {card.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{card.title}</h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {card.skills.map(s => (
                        <span key={s} className="text-xs font-medium bg-slate-100/90 text-slate-700 px-2.5 py-1 rounded-md">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onStartWithTrack(card.key)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold transition-colors shadow-2xs"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Platform Architecture Bento Grid */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              How CareerLab Works
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Deterministic Scoring Meets Friendly AI Guidance
            </h2>
            <p className="text-sm text-slate-600">
              Plain code computes every score, prerequisite order, and weekly hour budget—while Lumi explains misconceptions and coaches your interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">1. Hands-On Trials</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real code & diagnostic tasks record correctness, speed, progressive hints used, and whether the work felt energizing or draining.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">2. Gap & What-If Engine</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trial-verified skills carry 3× the weight of self-reported claims. Toggle prospective skills to simulate instant readiness boosts.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">3. Time-Fitted Roadmap</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Topological Kahn ordering sequences prerequisites into your exact hrs/week budget—flagging unrealistic deadlines upfront.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              onClick={onOpenCoach}
              className="cursor-pointer bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-slate-200/90 hover:border-indigo-300 shadow-2xs space-y-3 transition-colors"
            >
              <CoachMascot size={38} />
              <h3 className="font-bold text-base text-slate-900">4. Projects & Lumi Guide</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Build portfolio projects matched to your missing skills and practice targeted technical + STAR questions with Lumi.
              </p>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
