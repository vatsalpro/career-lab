import React, { useState } from 'react';
import { Sparkles, MessageSquare, UserCheck, Flame, Check } from 'lucide-react';

export default function Navbar({
  onOpenCoach,
  onLoadDemoStudent,
  onGoHome,
  currentUser
}) {
  const [demoLoadedRecently, setDemoLoadedRecently] = useState(false);

  const handleDemoClick = async () => {
    await onLoadDemoStudent();
    setDemoLoadedRecently(true);
    setTimeout(() => setDemoLoadedRecently(false), 2500);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 transition-colors shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand Clickable to Home / Welcome */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Flame className="w-4 h-4 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-base tracking-tight text-slate-900">
                Career<span className="text-blue-600">Lab</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded border border-blue-200">
                Hackathon MVP
              </span>
            </div>
            <p className="hidden md:block text-[10px] text-slate-500 font-medium -mt-0.5">
              Try before you choose • Hands-on Trials
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Load Demo Student */}
          <button
            onClick={handleDemoClick}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              demoLoadedRecently
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-blue-50/80 hover:bg-blue-100 border-blue-200 text-blue-700 shadow-2xs'
            }`}
            title="Pre-fills: B.Tech CS 2nd year, AI/ML, Python + Maths, Goal: Not sure"
          >
            {demoLoadedRecently ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span className="hidden sm:inline">
              {demoLoadedRecently ? 'Demo Student Loaded!' : 'Load Demo Student'}
            </span>
            <span className="sm:hidden">Demo</span>
          </button>

          {/* AI Interview Coach */}
          <button
            onClick={onOpenCoach}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition-colors border border-slate-200"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden md:inline">Interview Coach</span>
          </button>

          {/* Current User Badge */}
          {currentUser && (
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 text-xs">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                {currentUser.name ? currentUser.name[0] : 'A'}
              </div>
              <span className="font-semibold text-slate-700 truncate max-w-28">
                {currentUser.name || 'Arjun Mehta'}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
