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
  Play,
  Zap
} from 'lucide-react';
import CoachMascot from '../components/CoachMascot';

const PREVIEW_TRACKS = {
  Web: {
    badge: 'Web Development • JavaScript Sandbox',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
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
      { label: 'Diagnostic Accuracy', val: 92, color: 'bg-gradient-to-r from-emerald-400 to-teal-500' },
      { label: 'Execution Fluidity', val: 86, color: 'bg-gradient-to-r from-sky-400 to-blue-600' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 100, color: 'bg-gradient-to-r from-amber-400 to-orange-500' }
    ],
    roadmapPreview: 'HTML & CSS → JavaScript → React → Node.js & Express'
  },
  Data: {
    badge: 'Data Analytics • SQL & Python Pipeline',
    badgeCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    title: 'SQL Diagnostic: The Disappearing Customer Mystery',
    role: 'Data Analyst / Data Scientist',
    snippet: `-- Trial #1 — Spot the LEFT JOIN bug
SELECT u.user_id, u.name, o.amount
FROM users u
LEFT JOIN orders o
  ON u.user_id = o.user_id
  AND o.status = 'completed'; -- Preserves NULL buyers!`,
    metrics: [
      { label: 'Diagnostic Accuracy', val: 90, color: 'bg-gradient-to-r from-emerald-400 to-teal-500' },
      { label: 'Query Speed', val: 84, color: 'bg-gradient-to-r from-indigo-400 to-violet-600' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 95, color: 'bg-gradient-to-r from-amber-400 to-orange-500' }
    ],
    roadmapPreview: 'SQL → Python → NumPy & Pandas → Data Visualization'
  },
  'AI/ML': {
    badge: 'AI & Machine Learning • Model Diagnostics',
    badgeCls: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    title: 'Core Algorithm: Vector Cosine Similarity',
    role: 'AI / Machine Learning Engineer',
    snippet: `# Trial #2 — Isolated Python 3 Sandbox
def cosine_similarity(vec_a, vec_b):
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm = (sum(x**2 for x in vec_a)**0.5) * (sum(y**2 for y in vec_b)**0.5)
    return round(dot / norm, 4) if norm else 0.0`,
    metrics: [
      { label: 'Diagnostic Accuracy', val: 88, color: 'bg-gradient-to-r from-sky-400 to-blue-600' },
      { label: 'Hint Independence', val: 90, color: 'bg-gradient-to-r from-violet-400 to-fuchsia-600' },
      { label: 'Intrinsic Energy (Fun 😊)', val: 92, color: 'bg-gradient-to-r from-amber-400 to-orange-500' }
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
      {/* Open, Airy Hero Section Letting the Colorful Animated Aurora Shine Through */}
      <section className="relative overflow-hidden border-b border-indigo-100/80">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/12 via-fuchsia-500/12 to-sky-500/12 backdrop-blur-md border border-indigo-300/60 text-indigo-900 text-xs font-extrabold shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-600" />
                <span>Interactive Career Discovery • Try Before You Choose</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.06}
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.12]"
              >
                Don’t guess your tech career.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-violet-600 to-pink-600">
                  Experience the real work first.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.12}
                className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl"
              >
                Self-reported resumes overestimate skills and ignore what genuinely excites you. Test-drive bite-sized real engineering tasks across{' '}
                <span className="font-bold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded-md">Web Dev</span>,{' '}
                <span className="font-bold text-indigo-700 bg-indigo-100/70 px-1.5 py-0.5 rounded-md">Data Analytics</span>, and{' '}
                <span className="font-bold text-fuchsia-700 bg-fuchsia-100/70 px-1.5 py-0.5 rounded-md">AI & ML</span>{' '}
                to unlock your verified Fit Map & Time-Fitted Roadmap.
              </motion.p>

              {/* Colorful Floating Stat Pills */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.15}
                className="flex flex-wrap items-center gap-2.5"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/85 text-amber-900 border border-amber-300/70 text-xs font-bold">
                  <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                  6 Bite-Sized Labs
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/85 text-emerald-900 border border-emerald-300/70 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  JS & Python Sandboxes
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-100/85 text-fuchsia-900 border border-fuchsia-300/70 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 text-fuchsia-600" />
                  Reality-Checked Roadmaps
                </span>
              </motion.div>

              {/* Primary CTAs */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.2}
                className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
              >
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onStartWithTrack('Explore')}
                  className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 hover:from-blue-700 hover:to-fuchsia-700 text-white font-extrabold text-sm sm:text-base px-7 py-4 rounded-2xl shadow-xl shadow-indigo-600/25 transition-all"
                >
                  <span>Start Personalized Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onStartDemo}
                  className="inline-flex items-center justify-center gap-2 bg-white/90 hover:bg-white backdrop-blur-md text-slate-900 font-bold text-sm sm:text-base px-6 py-4 rounded-2xl border border-indigo-200/90 shadow-sm transition-all"
                >
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  <span>Try Live Demo Student</span>
                </motion.button>
              </motion.div>

              {/* Welcoming Colorful Lumi Companion Banner */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.26}
                whileHover={{ scale: 1.01, y: -2 }}
                onClick={onOpenCoach}
                className="cursor-pointer group inline-flex items-center gap-3.5 bg-gradient-to-r from-white/95 via-indigo-50/90 to-pink-50/90 backdrop-blur-md border border-indigo-200/90 rounded-2xl px-4 py-3 shadow-sm transition-all"
              >
                <CoachMascot size={42} />
                <div className="text-xs sm:text-sm">
                  <span className="font-extrabold text-slate-900">Say hi to Lumi! </span>
                  <span className="text-slate-600">Your playful career buddy for mock interviews & instant guidance </span>
                  <span className="text-indigo-600 font-extrabold group-hover:underline">→ Open chat</span>
                </div>
              </motion.div>
            </div>

            {/* Right Interactive Product Preview Window with Colorful Gradient Border */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="p-[2.5px] rounded-3xl bg-gradient-to-br from-sky-400 via-indigo-500 via-fuchsia-500 to-emerald-400 shadow-2xl shadow-indigo-600/15"
              >
                <div className="bg-white/95 backdrop-blur-xl rounded-[22px] overflow-hidden">
                  {/* Window Chrome + Interactive Track Switcher */}
                  <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-4 py-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="ml-2 text-[11px] font-mono text-indigo-200/80">careerlab.studio</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg">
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
                              className="absolute inset-0 rounded-md bg-gradient-to-r from-blue-500 to-fuchsia-500"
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
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${activePreview.badgeCls}`}>
                          {activePreview.badge}
                        </span>
                        <span className="text-xs text-indigo-600 font-bold">Live Preview</span>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">{activePreview.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Target Role: {activePreview.role}</p>
                      </div>

                      {/* Code Snippet */}
                      <pre className="bg-slate-950 text-emerald-300 p-3.5 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800 shadow-inner">
                        {activePreview.snippet}
                      </pre>

                      {/* Colorful Telemetry Bars */}
                      <div className="bg-gradient-to-br from-indigo-50/70 via-white to-pink-50/60 rounded-2xl p-3.5 border border-indigo-100 space-y-2.5">
                        <div className="flex justify-between text-xs font-bold text-slate-800">
                          <span>Sample Evidence Signal</span>
                          <span className="text-indigo-600">4-Factor Fit</span>
                        </div>
                        {activePreview.metrics.map(m => (
                          <div key={m.label} className="space-y-1">
                            <div className="flex justify-between text-[11px] text-slate-600 font-medium">
                              <span>{m.label}</span>
                              <span className="font-extrabold text-slate-900">{m.val}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${m.val}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className={`${m.color} h-full rounded-full`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-500 truncate pr-2">
                          Path: <strong className="text-slate-800">{activePreview.roadmapPreview}</strong>
                        </span>
                        <button
                          onClick={() => onStartWithTrack(previewTrack)}
                          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 hover:text-fuchsia-600 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Launch {previewTrack}</span>
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* 3 Colorful Career Worlds Section */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100/80 px-3 py-1 rounded-full">
                Pick One World or Compare All Three
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Explore Three Interactive Career Worlds
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Know you want Web Dev or Data? Jump straight in. Still exploring? Take all 6 bite-sized trials to see where you shine.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                key: 'Web',
                title: 'Web Development',
                badge: 'JS Sandbox + Runtime',
                cardGrad: 'bg-gradient-to-br from-emerald-50/95 via-white/92 to-cyan-100/75 border-emerald-200/90 hover:border-emerald-400',
                badgeCls: 'bg-emerald-100/90 text-emerald-800 border-emerald-300/70',
                iconWrapCls: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
                pillCls: 'bg-white/90 text-emerald-900 border border-emerald-200/80',
                btnCls: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/20',
                Icon: Globe,
                desc: 'Debug browser Event Loop microtasks and build a real JavaScript URL query parser inside our isolated Node.js sandbox.',
                skills: ['JavaScript', 'React', 'HTML & CSS', 'Node.js & Express', 'RESTful APIs'],
                cta: 'Start Web Development Path'
              },
              {
                key: 'Data',
                title: 'Data Analytics & Science',
                badge: 'SQL + Python Data',
                cardGrad: 'bg-gradient-to-br from-indigo-50/95 via-white/92 to-purple-100/75 border-indigo-200/90 hover:border-indigo-400',
                badgeCls: 'bg-indigo-100/90 text-indigo-800 border-indigo-300/70',
                iconWrapCls: 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25',
                pillCls: 'bg-white/90 text-indigo-900 border border-indigo-200/80',
                btnCls: 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-indigo-600/20',
                Icon: Database,
                desc: 'Uncover why a SQL LEFT JOIN lost non-buying customers and code an outlier-safe telemetry cleaning pipeline.',
                skills: ['SQL', 'Python', 'NumPy & Pandas', 'Data Visualization', 'Statistics'],
                cta: 'Start Data Analytics Path'
              },
              {
                key: 'AI/ML',
                title: 'AI & Machine Learning',
                badge: 'ML + Embeddings',
                cardGrad: 'bg-gradient-to-br from-sky-50/95 via-white/92 to-pink-100/70 border-sky-200/90 hover:border-fuchsia-400',
                badgeCls: 'bg-fuchsia-100/85 text-fuchsia-800 border-fuchsia-300/70',
                iconWrapCls: 'bg-gradient-to-br from-blue-600 via-indigo-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-500/25',
                pillCls: 'bg-white/90 text-indigo-950 border border-sky-200/80',
                btnCls: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 hover:from-blue-700 hover:to-fuchsia-700 shadow-indigo-600/20',
                Icon: Cpu,
                desc: 'Diagnose training vs. validation loss curves and implement a zero-safe cosine similarity engine for RAG search.',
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
                  whileHover={{ y: -7 }}
                  className={`${card.cardGrad} backdrop-blur-md rounded-3xl p-7 border shadow-md hover:shadow-xl transition-all flex flex-col justify-between space-y-6`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.iconWrapCls}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${card.badgeCls}`}>
                        {card.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900">{card.title}</h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {card.skills.map(s => (
                        <span key={s} className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${card.pillCls}`}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onStartWithTrack(card.key)}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-white text-sm font-extrabold shadow-md transition-all ${card.btnCls}`}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Colorful Pastel Bento Grid */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-fuchsia-700 bg-fuchsia-100/80 px-3 py-1 rounded-full">
              How CareerLab Works
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Honest Code Scoring + Friendly AI Guidance
            </h2>
            <p className="text-sm text-slate-600">
              Deterministic algorithms compute every score, skill gap, and weekly study plan—while Lumi explains misconceptions and coaches your interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-sky-50/95 via-white/90 to-blue-100/65 backdrop-blur-md rounded-3xl p-6 border border-sky-200/90 shadow-xs space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sm flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">1. Hands-On Trials</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real code & diagnostic tasks record correctness, speed, progressive hints used, and whether the work felt energizing or draining.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-violet-50/95 via-white/90 to-fuchsia-100/65 backdrop-blur-md rounded-3xl p-6 border border-violet-200/90 shadow-xs space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">2. Gap & What-If Engine</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trial-verified skills carry 3× the weight of self-reported claims. Toggle prospective skills to simulate instant readiness boosts.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-emerald-50/95 via-white/90 to-teal-100/65 backdrop-blur-md rounded-3xl p-6 border border-emerald-200/90 shadow-xs space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">3. Time-Fitted Roadmap</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Topological Kahn ordering sequences prerequisites into your exact hrs/week budget—flagging unrealistic deadlines upfront.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              onClick={onOpenCoach}
              className="cursor-pointer bg-gradient-to-br from-amber-50/95 via-white/90 to-rose-100/65 backdrop-blur-md rounded-3xl p-6 border border-amber-200/90 hover:border-rose-300 shadow-xs space-y-3 transition-colors"
            >
              <CoachMascot size={42} />
              <h3 className="font-extrabold text-base text-slate-900">4. Projects & Lumi Guide</h3>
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
