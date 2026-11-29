import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, Flame, Check, Menu, X, Compass } from 'lucide-react';
import CoachMascot from './CoachMascot';

const NAV_LINKS = [
  { id: 0, label: 'Home' },
  { id: 1, label: 'Onboard' },
  { id: 2, label: 'Trials Lab' },
  { id: 4, label: 'Skill Gaps' },
  { id: 5, label: 'Roadmap' },
  { id: 6, label: 'Projects' },
  { id: 7, label: 'Dashboard' }
];

const TRACK_BADGE_STYLES = {
  Web: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  Data: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  'AI/ML': 'bg-sky-50 border-sky-200 text-sky-800',
  Explore: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-800'
};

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

  const trackBadgeCls = TRACK_BADGE_STYLES[activeTrack] || TRACK_BADGE_STYLES.Web;

  return (
    <header className="sticky top-0 z-40 bg-white/78 backdrop-blur-xl border-b border-white/80 shadow-xs">
      {/* Sleek Multi-Color Aurora Accent Hairline */}
      <div className="h-[2.5px] w-full bg-gradient-to-r from-sky-400 via-indigo-500 via-fuchsia-500 to-emerald-400" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectStep(0)}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
            <Flame className="w-4.5 h-4.5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">
                Career<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-fuchsia-600">Lab</span>
              </span>
            </div>
            <p className="hidden xl:block text-[11px] text-slate-500 font-medium -mt-1">
              Try before you choose
            </p>
          </div>
        </motion.button>

        {/* Desktop Primary Navigation with Colorful Sliding Pill */}
        <nav className="hidden lg:flex items-center gap-0.5 bg-indigo-50/65 p-1 rounded-xl border border-indigo-100/90">
          {NAV_LINKS.map(link => {
            const active = currentStep === link.id || (link.id === 4 && currentStep === 3);
            return (
              <button
                key={link.id}
                onClick={() => onSelectStep(link.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-slate-600 hover:text-indigo-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topNavActivePill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-lg shadow-xs"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeTrack && (
            <span className={`hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${trackBadgeCls}`}>
              <Compass className="w-3.5 h-3.5" />
              <span>{activeTrack === 'Explore' ? 'All Tracks' : `${activeTrack} Track`}</span>
            </span>
          )}

          {/* Load Demo Student */}
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDemoClick}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              demoLoadedRecently
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border-amber-200/90 text-amber-900 shadow-2xs'
            }`}
            title="Loads Arjun Mehta (B.Tech CS 2nd Year, AI + Problem Solving, Python + Maths, Goal: Not sure)"
          >
            {demoLoadedRecently ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span className="hidden sm:inline">
              {demoLoadedRecently ? 'Demo Active!' : 'Demo Student'}
            </span>
          </motion.button>

          {/* Friendly Animated Lumi Companion Button */}
          <motion.button
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenCoach}
            className="flex items-center gap-2 pl-1.5 pr-3.5 py-1 bg-gradient-to-r from-indigo-50 via-fuchsia-50 to-sky-50 hover:from-indigo-100 hover:to-sky-100 text-slate-900 rounded-full text-xs font-extrabold border border-indigo-200 shadow-2xs transition-all"
            title="Chat with Lumi — Your Friendly Career & Interview Guide"
          >
            <CoachMascot size={28} />
            <span className="hidden sm:inline text-indigo-950">Ask Lumi</span>
          </motion.button>

          {/* Current Student Pill */}
          {currentUser && (
            <button
              onClick={() => onSelectStep(1)}
              className="hidden md:flex items-center gap-2 pl-2.5 border-l border-slate-200/80 text-xs hover:opacity-85 transition-opacity"
              title="Edit Student Profile"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 via-violet-500 to-pink-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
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
            className="lg:hidden p-2 rounded-xl border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-slate-200 bg-white/95 px-4 py-3 flex flex-wrap gap-1.5"
          >
            {NAV_LINKS.map(link => (
              <button
                key={link.id}
                onClick={() => {
                  onSelectStep(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  currentStep === link.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
