import React from 'react';
import { Check, Compass, Target, Trophy, Map, FolderGit2, LayoutDashboard, Cpu, Sparkles } from 'lucide-react';

export const STEPS = [
  { id: 0, title: 'Welcome', shortTitle: 'Home', icon: Sparkles },
  { id: 1, title: 'Profile', shortTitle: 'Onboard', icon: Compass },
  { id: 2, title: 'Career Trials', shortTitle: 'Trials', icon: Cpu },
  { id: 3, title: 'Fit Reveal', shortTitle: 'Fit Map', icon: Trophy },
  { id: 4, title: 'Skill Gap', shortTitle: 'Gaps', icon: Target },
  { id: 5, title: 'Roadmap', shortTitle: 'Roadmap', icon: Map },
  { id: 6, title: 'Projects', shortTitle: 'Projects', icon: FolderGit2 },
  { id: 7, title: 'Dashboard', shortTitle: 'Overview', icon: LayoutDashboard }
];

export default function Stepper({ currentStep, onSelectStep }) {
  return (
    <div className="w-full bg-white border-b border-slate-200/90 py-2.5 px-4 sticky top-14 z-30 shadow-2xs">
      <div className="max-w-6xl mx-auto flex items-center justify-between overflow-x-auto gap-2 no-scrollbar">
        {STEPS.map((step, idx) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const Icon = step.icon;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => onSelectStep(step.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-400 ring-offset-1'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isCurrent
                    ? 'bg-blue-700 text-white'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}>
                  {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : step.id}
                </span>
                <span className="hidden sm:inline">{step.title}</span>
                <span className="sm:hidden">{step.shortTitle}</span>
              </button>

              {idx < STEPS.length - 1 && (
                <div className={`hidden lg:block flex-1 h-0.5 mx-1 min-w-3 ${
                  isDone ? 'bg-emerald-400' : 'bg-slate-200'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
