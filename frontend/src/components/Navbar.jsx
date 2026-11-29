import React from 'react';
import { Sparkles, Sun, Moon, MessageSquare, UserCheck, Flame } from 'lucide-react';
import { api, setCurrentUser, setToken } from '../lib/api';

export default function Navbar({
  darkMode,
  onToggleDarkMode,
  onOpenCoach,
  onLoadDemoStudent,
  currentUser
}) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Flame className="w-4 h-4 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-base tracking-tight text-slate-900 dark:text-white">
                Career<span className="text-blue-600">Lab</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                MVP
              </span>
            </div>
            <p className="hidden md:block text-[10px] text-slate-500 dark:text-slate-400 font-medium -mt-0.5">
              Try before you choose — Hands-on Career Trials
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Load Demo Student */}
          <button
            onClick={onLoadDemoStudent}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800/80 rounded-xl text-xs font-bold text-blue-700 dark:text-blue-300 hover:shadow-xs transition-all"
            title="Pre-fills: B.Tech CS 2nd year, AI/ML, Python + Maths, Goal: Not sure"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline">Load Demo Student</span>
            <span className="sm:hidden">Demo</span>
          </button>

          {/* AI Interview Coach */}
          <button
            onClick={onOpenCoach}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors border border-slate-200 dark:border-slate-700"
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden md:inline">Interview Coach</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Dark/Light Mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Current User Badge */}
          {currentUser && (
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 text-xs">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                {currentUser.name ? currentUser.name[0] : 'S'}
              </div>
              <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-28">
                {currentUser.name || 'Demo Student'}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
