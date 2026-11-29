import React from 'react';
import { motion } from 'framer-motion';
import { Check, Compass, Target, Trophy, Map, FolderGit2, LayoutDashboard, Cpu } from 'lucide-react';

export const WORKFLOW_STEPS = [
  { id: 1, title: '1. Profile & Track', shortTitle: 'Profile', icon: Compass },
  { id: 2, title: '2. Career Trials', shortTitle: 'Trials', icon: Cpu },
  { id: 3, title: '3. Fit Reveal', shortTitle: 'Fit Map', icon: Trophy },
  { id: 4, title: '4. Skill Gaps', shortTitle: 'Gaps', icon: Target },
  { id: 5, title: '5. Time Roadmap', shortTitle: 'Roadmap', icon: Map },
  { id: 6, title: '6. Projects', shortTitle: 'Projects', icon: FolderGit2 },
  { id: 7, title: '7. Dashboard', shortTitle: 'Dashboard', icon: LayoutDashboard }
];

export default function Stepper({ currentStep, onSelectStep }) {
  if (currentStep === 0) return null;

  return (
    <div className="relative z-20 w-full bg-white/70 backdrop-blur-md border-b border-slate-200/75 py-2 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-1.5 no-scrollbar">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => onSelectStep(step.id)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isCurrent
                    ? 'text-white'
                    : isDone
                    ? 'bg-emerald-50/80 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100/70'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                {isCurrent && (
                  <motion.span
                    layoutId="workflowStepPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 shadow-xs"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {isDone && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />}
                  <span className="hidden sm:inline">{step.title}</span>
                  <span className="sm:hidden">{step.shortTitle}</span>
                </span>
              </button>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className={`hidden xl:block flex-1 h-px min-w-3 transition-colors duration-300 ${
                  isDone ? 'bg-emerald-300' : 'bg-slate-200'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
