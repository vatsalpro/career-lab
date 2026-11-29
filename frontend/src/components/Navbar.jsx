import React, { useState } from 'react';
import { MessageSquare, UserCheck, Flame, Check, Menu, X, Compass } from 'lucide-react';

const NAV_LINKS = [
  { id: 0, label: 'Home' },
  { id: 1, label: 'Onboard' },
  { id: 2, label: 'Trials Lab' },
  { id: 4, label: 'Skill Gaps' },
  { id: 5, label: 'Roadmap' },
  { id: 6, label: 'Projects' },
  { id: 7, label: 'Dashboard' }
];

export default function Navbar({
  currentStep,
  onSelectStep,
  onOpenCoach,
  onLoadDemoStudent,
  currentUser,
  activeTrack
}) {
  const [demoLoadedRecently, setDemoLoadedRecently] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleDemoClick = async () => {
    await onLoadDemoStudent();
    setDemoLoadedRecently(true);
    setTimeout(() => setDemoLoadedRecently(false), 2500);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onSelectStep(0)}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Flame className="w-4.5 h-4.5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">
                Career<span className="text-blue-600">Lab</span>
              </span>
            </div>
            <p className="hidden xl:block text-[11px] text-slate-500 font-medium -mt-1">
              Try before you choose
            </p>
          </div>
        </button>

        {/* Desktop Primary Website Navigation */}
        <nav className="hidden lg:flex items-center gap-0.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70">
          {NAV_LINKS.map(link => {
            const active = currentStep === link.id || (link.id === 4 && currentStep === 3);
            return (
              <button
                key={link.id}
                onClick={() => onSelectStep(link.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white text-blue-700 shadow-2xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeTrack && (
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
              <Compass className="w-3.5 h-3.5 text-blue-600" />
              <span>{activeTrack === 'Explore' ? 'Exploring All Tracks' : `${activeTrack} Track`}</span>
            </span>
          )}

          {/* Load Demo Student */}
          <button
            onClick={handleDemoClick}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              demoLoadedRecently
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-blue-50 hover:bg-blue-100/80 border-blue-200 text-blue-700'
            }`}
            title="Loads Arjun Mehta (B.Tech CS 2nd Year, AI + Problem Solving, Python + Maths, Goal: Not sure)"
          >
            {demoLoadedRecently ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span className="hidden sm:inline">
              {demoLoadedRecently ? 'Demo Active!' : 'Demo Student'}
            </span>
          </button>

          {/* AI Interview Coach */}
          <button
            onClick={onOpenCoach}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-2xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">AI Coach</span>
          </button>

          {/* Current Student Pill */}
          {currentUser && (
            <button
              onClick={() => onSelectStep(1)}
              className="hidden md:flex items-center gap-2 pl-2.5 border-l border-slate-200 text-xs hover:opacity-80 transition-opacity"
              title="Edit Student Profile"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-2xs">
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'S'}
              </div>
              <div className="text-left leading-tight">
                <div className="font-bold text-slate-800 truncate max-w-28">
                  {currentUser.name || 'Student'}
                </div>
                <div className="text-[10px] text-slate-500 truncate max-w-28">
                  {currentUser.role || 'Student Explorer'}
                </div>
              </div>
            </button>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-wrap gap-1.5">
          {NAV_LINKS.map(link => (
            <button
              key={link.id}
              onClick={() => {
                onSelectStep(link.id);
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                currentStep === link.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
