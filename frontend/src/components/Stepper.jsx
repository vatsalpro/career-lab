import React from 'react';
import { Check, Compass, Target, Sparkles, Map, FolderGit2, LayoutDashboard, Cpu } from 'lucide-react';

export const STEPS = [
  { id: 1, title: 'Profile', shortTitle: 'Onboard', icon: Compass },
  { id: 2, title: 'Career Trials', shortTitle: 'Trials', icon: Cpu },
  { id: 3, title: 'Fit Reveal', shortTitle: 'Fit Map', icon: Sparkles },
  { id: 4, title: 'Skill Gap', shortTitle: 'Gaps', icon: Target },
  { id: 5, title: 'Roadmap', shortTitle: 'Roadmap', icon: Map },
  { id: 6, title: 'Projects', shortTitle: 'Projects', icon: FolderGit2 },
  { id: 7, title: 'Dashboard', shortTitle: 'Overview', icon: LayoutDashboard }
];

export default function Stepper({ currentStep, onSelectStep }) {
  return (
    <div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3 px-4 sticky top-14 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto flex items-center justify-between overflow-x-auto gap-2 no-scrollbar">
        {STEPS.map((step, idx) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const Icon = step.icon;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => onSelectStep(step.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-400 ring-offset-1'
                    : isDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isCurrent
                    ? 'bg-blue-700 text-white'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}>
                  {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : step.id}
                </span>
                <span className="hidden sm:inline">{step.title}</span>
                <span className="sm:hidden">{step.shortTitle}</span>
              </button>

              {idx < STEPS.length - 1 && (
                <div className={`hidden md:block flex-1 h-0.5 mx-1 min-w-4 ${
                  isDone ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-800'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
