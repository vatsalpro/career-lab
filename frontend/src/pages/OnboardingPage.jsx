import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  UserCheck,
  Globe,
  Database,
  Cpu,
  Compass,
  CheckCircle2,
  Plus,
  Loader2,
  Clock
} from 'lucide-react';
import CoachMascot from '../components/CoachMascot';
import { api } from '../lib/api';

const TRACK_CARDS = [
  {
    id: 'Web',
    title: 'Web Development',
    subtitle: 'Frontend & Full-Stack',
    desc: 'Starts with JavaScript Event Loop & URL Query Parser trials.',
    icon: Globe,
    activeCls: 'border-emerald-500 bg-gradient-to-br from-emerald-50/95 via-white to-cyan-50/90 shadow-md shadow-emerald-500/10',
    idleCls: 'border-emerald-200/70 bg-gradient-to-br from-emerald-50/40 to-white hover:border-emerald-300',
    iconActiveCls: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white',
    subCls: 'text-emerald-700',
    defaultRole: 'frontend-developer',
    firstTrials: ['JS Event Loop & Microtasks', 'URL Query String Parser (JS)']
  },
  {
    id: 'Data',
    title: 'Data Analytics & Science',
    subtitle: 'SQL, Python & Statistics',
    desc: 'Starts with SQL LEFT JOIN Diagnostic & Data Imputation trials.',
    icon: Database,
    activeCls: 'border-indigo-500 bg-gradient-to-br from-indigo-50/95 via-white to-purple-50/90 shadow-md shadow-indigo-500/10',
    idleCls: 'border-indigo-200/70 bg-gradient-to-br from-indigo-50/40 to-white hover:border-indigo-300',
    iconActiveCls: 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white',
    subCls: 'text-indigo-700',
    defaultRole: 'data-analyst',
    firstTrials: ['SQL Disappearing Customer Mystery', 'Clean & Impute Telemetry (Python)']
  },
  {
    id: 'AI/ML',
    title: 'AI & Machine Learning',
    subtitle: 'ML Pipelines & LLMs',
    desc: 'Starts with Overfitting Curve Diagnostic & Cosine Similarity trials.',
    icon: Cpu,
    activeCls: 'border-fuchsia-500 bg-gradient-to-br from-sky-50/95 via-white to-fuchsia-50/90 shadow-md shadow-fuchsia-500/10',
    idleCls: 'border-sky-200/70 bg-gradient-to-br from-sky-50/40 to-white hover:border-sky-300',
    iconActiveCls: 'bg-gradient-to-br from-blue-600 to-fuchsia-600 text-white',
    subCls: 'text-fuchsia-700',
    defaultRole: 'ai-ml-engineer',
    firstTrials: ['Model Overfitting Diagnostic', 'Cosine Similarity Metric (Python)']
  },
  {
    id: 'Explore',
    title: 'Not Sure — Compare All 3',
    subtitle: 'Try Before You Choose',
    desc: 'Take all 6 mini-trials across Web, Data, and AI/ML to discover your best fit.',
    icon: Compass,
    activeCls: 'border-amber-500 bg-gradient-to-br from-amber-50/95 via-white to-pink-50/85 shadow-md shadow-amber-500/10',
    idleCls: 'border-amber-200/70 bg-gradient-to-br from-amber-50/40 to-white hover:border-amber-300',
    iconActiveCls: 'bg-gradient-to-br from-amber-500 to-rose-500 text-white',
    subCls: 'text-amber-700',
    defaultRole: 'frontend-developer',
    firstTrials: ['All 6 Mini-Trials (Web, Data & AI/ML)']
  }
];

const ROLE_OPTIONS_BY_TRACK = {
  Web: [
    { id: 'frontend-developer', title: 'Frontend Web Developer' },
    { id: 'fullstack-developer', title: 'Full-Stack Web Developer' }
  ],
  Data: [
    { id: 'data-analyst', title: 'Data Analyst' },
    { id: 'data-scientist', title: 'Data Scientist' }
  ],
  'AI/ML': [
    { id: 'ai-ml-engineer', title: 'AI / Machine Learning Engineer' },
    { id: 'ai-app-developer', title: 'AI & LLM Application Developer' }
  ],
  Explore: [
    { id: 'frontend-developer', title: 'Undecided — Recommend after Career Trials' },
    { id: 'fullstack-developer', title: 'Full-Stack Web Developer' },
    { id: 'data-analyst', title: 'Data Analyst' },
    { id: 'ai-ml-engineer', title: 'AI / Machine Learning Engineer' }
  ]
};

const SKILL_BANK = [
  'HTML & CSS',
  'JavaScript',
  'React',
  'Node.js & Express',
  'RESTful APIs',
  'SQL',
  'Python',
  'Basic Mathematics',
  'NumPy & Pandas',
  'Machine Learning',
  'Git',
  'Docker'
];

export default function OnboardingPage({ initialTrack = 'Explore', currentProfile, onComplete, onLoadDemoPreset }) {
  const [name, setName] = useState(currentProfile?.name || '');
  const [degree, setDegree] = useState(currentProfile?.degree || 'B.Tech');
  const [year, setYear] = useState(currentProfile?.year || '2nd Year');
  const [branch, setBranch] = useState(currentProfile?.branch || 'Computer Science');
  const [preferredTrack, setPreferredTrack] = useState(initialTrack || currentProfile?.preferredTrack || 'Web');
  const [targetRoleId, setTargetRoleId] = useState(
    currentProfile?.targetRoleId || TRACK_CARDS.find(t => t.id === (initialTrack || 'Web'))?.defaultRole || 'frontend-developer'
  );
  const [selfSkills, setSelfSkills] = useState(
    currentProfile?.selfReportedSkills?.map(s => (typeof s === 'string' ? s : s.name)) || ['HTML & CSS', 'JavaScript']
  );
  const [customSkill, setCustomSkill] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(currentProfile?.hoursPerWeek || 12);
  const [targetWeeks, setTargetWeeks] = useState(currentProfile?.targetWeeks || 8);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialTrack && TRACK_CARDS.some(t => t.id === initialTrack)) {
      handleSelectTrack(initialTrack);
    }
  }, [initialTrack]);

  const handleSelectTrack = (trackId) => {
    setPreferredTrack(trackId);
    const rolesForTrack = ROLE_OPTIONS_BY_TRACK[trackId] || ROLE_OPTIONS_BY_TRACK.Web;
    setTargetRoleId(rolesForTrack[0].id);
  };

  const applyPreset = (presetType) => {
    if (presetType === 'demo') {
      setName('Arjun Mehta');
      setDegree('B.Tech CS');
      setYear('2nd Year');
      setBranch('Computer Science');
      setPreferredTrack('Explore');
      setTargetRoleId('ai-ml-engineer');
      setSelfSkills(['Python', 'Basic Mathematics']);
      setHoursPerWeek(12);
      setTargetWeeks(8);
      if (onLoadDemoPreset) onLoadDemoPreset();
    } else if (presetType === 'web') {
      setName('Riya Kapoor');
      setDegree('B.Tech IT');
      setYear('3rd Year');
      setBranch('Information Technology');
      setPreferredTrack('Web');
      setTargetRoleId('fullstack-developer');
      setSelfSkills(['HTML & CSS', 'JavaScript', 'Git']);
      setHoursPerWeek(14);
      setTargetWeeks(8);
    } else if (presetType === 'data') {
      setName('Kabir Nair');
      setDegree('B.Sc');
      setYear('3rd Year');
      setBranch('Data Science & Statistics');
      setPreferredTrack('Data');
      setTargetRoleId('data-analyst');
      setSelfSkills(['SQL', 'Basic Mathematics']);
      setHoursPerWeek(10);
      setTargetWeeks(8);
    }
  };

  const toggleSkill = (skill) => {
    setSelfSkills(prev => (prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]));
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !selfSkills.includes(trimmed)) {
      setSelfSkills(prev => [...prev, trimmed]);
      setCustomSkill('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const selectedRoleObj = (ROLE_OPTIONS_BY_TRACK[preferredTrack] || []).find(r => r.id === targetRoleId);
      const interestsMap = {
        Web: ['Web Development', 'Frontend & APIs'],
        Data: ['Data Analytics & Science', 'SQL & Insights'],
        'AI/ML': ['AI & Machine Learning', 'Problem Solving'],
        Explore: ['AI & Machine Learning', 'Problem Solving', 'Web Development', 'Data Analytics']
      };

      const res = await api.saveProfile({
        name: name.trim() || 'Student Explorer',
        degree,
        year,
        branch,
        interests: interestsMap[preferredTrack] || ['Problem Solving'],
        selfReportedSkills: selfSkills.map(s => ({ name: s, level: 'Intermediate', confidence: 0.5 })),
        preferredTrack,
        targetRoleId,
        careerGoal: preferredTrack === 'Explore' ? 'Not sure' : (selectedRoleObj?.title || preferredTrack),
        hoursPerWeek: Number(hoursPerWeek) || 12,
        targetWeeks: Number(targetWeeks) || 8,
        resetSession: true
      });

      onComplete(res);
    } catch (err) {
      console.error('Failed to save profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const activeCard = TRACK_CARDS.find(t => t.id === preferredTrack) || TRACK_CARDS[0];
  const roleChoices = ROLE_OPTIONS_BY_TRACK[preferredTrack] || ROLE_OPTIONS_BY_TRACK.Web;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Page Title + Quick Scenario Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100/85 px-3 py-1 rounded-full">
            Step 1 of 7 • Student Profile & Track Selection
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
            Configure Your CareerLab Workspace
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Pick a specific track (like Web Development or Data) to jump straight into its trials, or select Compare All 3 if you’re undecided.
          </p>
        </div>

        {/* Instant Test Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1">Quick Fill:</span>
          <button
            type="button"
            onClick={() => applyPreset('web')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-100/90 hover:bg-emerald-200/80 text-emerald-900 border border-emerald-300 transition-colors"
          >
            Web Dev Student
          </button>
          <button
            type="button"
            onClick={() => applyPreset('data')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-100/90 hover:bg-indigo-200/80 text-indigo-900 border border-indigo-300 transition-colors"
          >
            Data Student
          </button>
          <button
            type="button"
            onClick={() => applyPreset('demo')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100/90 hover:bg-amber-200/80 text-amber-950 border border-amber-300 transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Demo Student (Undecided)</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Form (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Career Track Selection */}
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-md shadow-indigo-950/5 p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">1. Which career world do you want to evaluate?</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Your selection determines which hands-on trials run first and sets your initial role benchmark.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {TRACK_CARDS.map(card => {
                const Icon = card.icon;
                const selected = preferredTrack === card.id;
                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleSelectTrack(card.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                      selected ? card.activeCls : card.idleCls
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      selected ? card.iconActiveCls : 'bg-white text-slate-600 border border-slate-200'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-extrabold text-sm text-slate-900">
                        {card.title}
                      </div>
                      <div className={`text-xs font-bold ${card.subCls}`}>{card.subtitle}</div>
                      <p className="text-xs text-slate-600 leading-relaxed pt-1">{card.desc}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Target Role Dropdown */}
            <div className="pt-2">
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Target Job Role Benchmark
              </label>
              <select
                value={targetRoleId}
                onChange={(e) => setTargetRoleId(e.target.value)}
                className="w-full bg-indigo-50/50 border border-indigo-200/80 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {roleChoices.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card 2: Student Details & Self-Reported Skills */}
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-md shadow-indigo-950/5 p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">2. Your Background & Existing Skills</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Self-reported skills carry a 0.3× baseline weight; hands-on trial evidence carries 1.0× verified weight.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Riya Kapoor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Degree & Branch
                </label>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Current Year
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year / Final</option>
                  <option>Recent Graduate</option>
                </select>
              </div>
            </div>

            {/* Skill Chips */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Skills You Have Already Touched ({selfSkills.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...SKILL_BANK, ...selfSkills])).map(skill => {
                  const active = selfSkills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Skill */}
              <div className="flex items-center gap-2 pt-2 max-w-sm">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSkill();
                    }
                  }}
                  placeholder="Add another skill (e.g., TypeScript)..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 focus:bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSkill}
                  className="px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Weekly Time Commitment */}
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-md shadow-indigo-950/5 p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">3. Roadmap Time Budget</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Used to fit your personalized weekly roadmap and run our mathematical Reality Check.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2 bg-sky-50/60 p-4 rounded-2xl border border-sky-200/70">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">Hours Available / Week</span>
                  <span className="font-extrabold text-blue-700">{hoursPerWeek} hrs/wk</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="35"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-indigo-600 h-2 bg-sky-200 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2 bg-fuchsia-50/50 p-4 rounded-2xl border border-fuchsia-200/70">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-700">Target Horizon</span>
                  <span className="font-extrabold text-fuchsia-700">{targetWeeks} weeks</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={targetWeeks}
                  onChange={(e) => setTargetWeeks(Number(e.target.value))}
                  className="w-full accent-fuchsia-600 h-2 bg-fuchsia-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Colorful Live Summary Sidebar (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white/92 backdrop-blur-xl rounded-3xl border border-indigo-200/80 shadow-xl shadow-indigo-950/8 overflow-hidden">
            {/* Colorful Banner with Lumi */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 p-5 text-white flex items-center gap-3.5">
              <CoachMascot size={42} mood="happy" interactive={false} />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                  Workspace Preview
                </div>
                <div className="font-display font-extrabold text-base">
                  Ready to Launch! ✨
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-3.5 text-sm">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Student</div>
                  <div className="font-extrabold text-slate-900">
                    {name.trim() || 'Student Explorer'} • {degree} ({year})
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-500">Selected World</div>
                  <div className="font-extrabold text-indigo-700">{activeCard.title}</div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1.5">First Hands-On Trials Queued</div>
                  <ul className="space-y-1.5">
                    {activeCard.firstTrials.map(tr => (
                      <li key={tr} className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-indigo-50/60 px-3 py-2 rounded-xl border border-indigo-100">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{tr}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    Total Study Budget:
                  </span>
                  <strong className="text-slate-900 font-extrabold">{hoursPerWeek * targetWeeks} hours ({targetWeeks} wks)</strong>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 hover:from-blue-700 hover:to-fuchsia-700 disabled:opacity-50 text-white font-extrabold text-sm px-6 py-4 rounded-2xl shadow-lg shadow-indigo-600/25 transition-all"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>
                      {preferredTrack === 'Explore'
                        ? 'Start 3-Track Discovery Trials'
                        : `Start ${activeCard.title} Trials`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
