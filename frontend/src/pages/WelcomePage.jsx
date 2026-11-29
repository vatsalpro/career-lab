import React from 'react';
import {
  Sparkles,
  ArrowRight,
  UserCheck,
  Cpu,
  Database,
  Globe,
  CheckCircle2,
  Trophy,
  Target,
  BarChart3,
  Clock,
  ShieldCheck,
  Zap,
  Smile,
  Compass
} from 'lucide-react';

export default function WelcomePage({ onStartCustom, onStartDemo }) {
  return (
    <div className="max-w-6xl mx-auto py-8 sm:py-12 px-4 space-y-16 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>Hackathon Edition • Career Readiness MVP</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
          Try Before You Choose: <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
            Real Hands-On Career Trials
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
          Stop guessing your career from buzzwords or self-reported checkboxes. Experience short hands-on diagnostic tasks across <strong className="text-slate-900 font-semibold">AI/ML</strong>, <strong className="text-slate-900 font-semibold">Data Analytics</strong>, and <strong className="text-slate-900 font-semibold">Web Development</strong> to discover where you genuinely excel and what energizes you.
        </p>

        {/* Primary CTA Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <button
            onClick={onStartDemo}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-7 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <UserCheck className="w-4 h-4" />
            <span>Launch Demo Student (Arjun Mehta)</span>
          </button>

          <button
            onClick={onStartCustom}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm px-6 py-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-slate-400 transition-all"
          >
            <span>Create Custom Profile</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Trust Badges */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 6 Real Mini-Tasks
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-600" /> ~6 Minutes Total
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600" /> Runs 100% with Zero API Keys
          </span>
        </div>
      </div>

      {/* 3 Career Tracks Cards */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Explore The 3 High-Growth Career Tracks
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Two diagnostic mini-tasks each: 1 reasoning & edge-case diagnostic + 1 code implementation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* AI/ML Track */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-4 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Track 01
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">AI & Machine Learning</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Diagnose model overfitting curves, evaluate loss dynamics, and implement vector embedding cosine similarity metrics for RAG pipelines.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Roles: ML Engineer, AI App Dev</span>
              <span className="font-semibold text-blue-600">2 Trials</span>
            </div>
          </div>

          {/* Data Track */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-4 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                Track 02
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">Data Analytics & Science</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Spot relational SQL LEFT JOIN predicate traps, clean and impute missing telemetry data, and extract statistical distributions.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Roles: Data Analyst, Data Scientist</span>
              <span className="font-semibold text-indigo-600">2 Trials</span>
            </div>
          </div>

          {/* Web Track */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-4 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                Track 03
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">Modern Web Development</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Predict single-threaded JavaScript microtask execution orders, parse URL query parameters, and handle API architectural constraints.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Roles: Frontend, Full-Stack Dev</span>
              <span className="font-semibold text-emerald-600">2 Trials</span>
            </div>
          </div>
        </div>
      </div>

      {/* The Differentiator: Comparison Section */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-10 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">The Core Differentiator</span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Traditional Portals vs. CareerLab
          </h2>
          <p className="text-xs text-slate-500">Why empirical evidence changes everything for student success</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* The Old Way */}
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="font-bold text-sm text-slate-700 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
              <span>Traditional Career Portals</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold shrink-0">✕</span>
                <span>Self-reported skills: Students guess their proficiency (Beginner, Intermediate, Advanced) with zero proof.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold shrink-0">✕</span>
                <span>Generic link lists: Sends users to random tutorials with no time fitting or prerequisite verification.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold shrink-0">✕</span>
                <span>Ignores intrinsic energy: Never asks if writing SQL queries or debugging models actually feels energizing or draining.</span>
              </li>
            </ul>
          </div>

          {/* The CareerLab Way */}
          <div className="p-6 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-3">
            <div className="font-bold text-sm text-blue-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span>CareerLab Empirical Model</span>
            </div>
            <ul className="space-y-2 text-xs text-blue-950">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Verified Evidence:</strong> Hands-on mini-trials carry 3x more weight than claims, capturing real correctness and speed.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Energy & Sentiment:</strong> Records Fun, Okay, or Draining to ensure students pick careers they will stick with.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span><strong>Time-Fitted Reality Check:</strong> Fits roadmaps into your actual weekly hours and warns when a target is mathematically unrealistic.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Guided 7-Stage Workflow Preview */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            How Your Assessment Unfolds
          </h2>
          <p className="text-xs text-slate-500">7 guided steps from initial diagnosis to personalized readiness</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
          {[
            { step: '01', title: 'Profile', desc: 'Background & Goals' },
            { step: '02', title: 'Trials', desc: '6 Hands-On Tasks' },
            { step: '03', title: 'Fit Reveal', desc: '4-Factor Synthesis' },
            { step: '04', title: 'Skill Gap', desc: 'Radar & What-If' },
            { step: '05', title: 'Roadmap', desc: 'Time-Fitted Plan' },
            { step: '06', title: 'Projects', desc: 'Portfolio Proof' },
            { step: '07', title: 'Dashboard', desc: 'Live Progress' }
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
              <span className="text-[10px] font-black text-blue-600 font-mono bg-blue-50 px-2 py-0.5 rounded-full">
                {item.step}
              </span>
              <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
              <p className="text-[10px] text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">Ready to test your real career fit?</h3>
          <p className="text-xs text-blue-100 max-w-md">
            Start with the pre-filled demo student or create your own profile in 30 seconds.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onStartDemo}
            className="flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-md transition-all hover:scale-105"
          >
            <span>Run Arjun's Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
