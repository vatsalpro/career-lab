import React from 'react';
import { Flame, ShieldCheck, CheckCircle2, Globe, Database, Cpu } from 'lucide-react';

export default function Footer({ onLaunchTrack, onSelectStep }) {
  return (
    <footer className="bg-white/75 backdrop-blur-xl border-t border-indigo-100/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
                <Flame className="w-4 h-4 fill-white" />
              </div>
              <span className="font-display font-extrabold text-lg text-slate-900">
                Career<span className="text-blue-600">Lab</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              An evidence-first career readiness platform built for students. Try short hands-on engineering tasks across Web, Data, and AI/ML before committing months to a roadmap.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Zero demographic or college-tier bias
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Deterministic code-computed scoring
              </span>
            </div>
          </div>

          {/* Career Tracks */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Try Career Tracks
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button
                  onClick={() => onLaunchTrack('Web')}
                  className="hover:text-blue-600 flex items-center gap-2 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Web Development Trials</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onLaunchTrack('Data')}
                  className="hover:text-blue-600 flex items-center gap-2 transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Data Analytics & SQL Trials</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onLaunchTrack('AI/ML')}
                  className="hover:text-blue-600 flex items-center gap-2 transition-colors"
                >
                  <Cpu className="w-3.5 h-3.5 text-blue-600" />
                  <span>AI & Machine Learning Trials</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Platform Modules
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button onClick={() => onSelectStep(3)} className="hover:text-blue-600 transition-colors">
                  4-Factor Career Fit Map
                </button>
              </li>
              <li>
                <button onClick={() => onSelectStep(4)} className="hover:text-blue-600 transition-colors">
                  Skill Gap & What-If Simulator
                </button>
              </li>
              <li>
                <button onClick={() => onSelectStep(5)} className="hover:text-blue-600 transition-colors">
                  Time-Fitted Weekly Roadmap
                </button>
              </li>
              <li>
                <button onClick={() => onSelectStep(7)} className="hover:text-blue-600 transition-colors">
                  Live Readiness Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>CareerLab • AI-Powered Career Development Platform</span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Sandbox & Fallback LLM Chain Online
          </span>
        </div>
      </div>
    </footer>
  );
}
