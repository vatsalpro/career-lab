import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  UserCheck,
  Sparkles,
  Globe,
  Database,
  Cpu,
  Compass,
  CheckCircle2,
  Plus,
  Loader2,
  Clock
} from 'lucide-react';
import { api } from '../lib/api';

const TRACK_CARDS = [
  {
    id: 'Web',
    title: 'Web Development',
    subtitle: 'Frontend & Full-Stack',
    desc: 'Starts with JavaScript Event Loop & URL Query Parser trials.',
    icon: Globe,
    accent: 'emerald',
    defaultRole: 'frontend-developer',
    firstTrials: ['JS Event Loop & Microtasks', 'URL Query String Parser (JS)']
  },
  {
    id: 'Data',
    title: 'Data Analytics & Science',
    subtitle: 'SQL, Python & Statistics',
    desc: 'Starts with SQL LEFT JOIN Diagnostic & Data Imputation trials.',
    icon: Database,
    accent: 'indigo',
    defaultRole: 'data-analyst',
    firstTrials: ['SQL Disappearing Customer Mystery', 'Clean & Impute Telemetry (Python)']
  },
  {
    id: 'AI/ML',
    title: 'AI & Machine Learning',
    subtitle: 'ML Pipelines & LLMs',
    desc: 'Starts with Overfitting Curve Diagnostic & Cosine Similarity trials.',
    icon: Cpu,
    accent: 'blue',
    defaultRole: 'ai-ml-engineer',
    firstTrials: ['Model Overfitting Diagnostic', 'Cosine Similarity Metric (Python)']
  },
  {
    id: 'Explore',
    title: 'Not Sure — Compare All 3',
    subtitle: 'Try Before You Choose',
    desc: 'Take all 6 mini-trials across Web, Data, and AI/ML to discover your best fit.',
    icon: Compass,
    accent: 'violet',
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300">
      {/* Top Page Title + Quick Scenario Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 1 of 7 • Student Profile & Track Selection
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            Configure Your CareerLab Workspace
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Pick a specific track (like Web Development or Data) to jump straight into its trials, or select Compare All 3 if you’re undecided.
          </p>
        </div>

        {/* Instant Test Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Quick Fill:</span>
          <button
            type="button"
            onClick={() => applyPreset('web')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
          >
            Web Dev Student
          </button>
          <button
            type="button"
            onClick={() => applyPreset('data')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 transition-colors"
          >
            Data Student
          </button>
          <button
            type="button"
            onClick={() => applyPreset('demo')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 transition-colors"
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
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">1. Which career path do you want to evaluate?</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Your selection determines which hands-on trials run first and sets your initial role benchmark.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {TRACK_CARDS.map(card => {
                const Icon = card.icon;
                const selected = preferredTrack === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSelectTrack(card.id)}
                    className={`text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3.5 ${
                      selected
                        ? 'border-blue-600 bg-blue-50/50 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <span>{card.title}</span>
                      </div>
                      <div className="text-xs font-semibold text-blue-600">{card.subtitle}</div>
                      <p className="text-xs text-slate-500 leading-relaxed pt-1">{card.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Target Role Dropdown */}
            <div className="pt-2">
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Target Job Role Benchmark
              </label>
              <select
                value={targetRoleId}
                onChange={(e) => setTargetRoleId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {roleChoices.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card 2: Student Details & Self-Reported Skills */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">2. Your Background & Existing Skills</h2>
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Current Year
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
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
                      className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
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
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Weekly Time Commitment */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">3. Roadmap Time Budget</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Used to fit your personalized weekly roadmap and run our mathematical Reality Check.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-700">Hours Available / Week</span>
                  <span className="font-bold text-blue-600">{hoursPerWeek} hrs/wk</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="35"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-700">Target Horizon</span>
                  <span className="font-bold text-blue-600">{targetWeeks} weeks</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={targetWeeks}
                  onChange={(e) => setTargetWeeks(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Live Summary Sidebar (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Session Configuration
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Ready
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-slate-500">Student</div>
                <div className="font-bold text-slate-900">
                  {name.trim() || 'Student Explorer'} • {degree} ({year})
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">Selected Track</div>
                <div className="font-bold text-blue-700">{activeCard.title}</div>
              </div>

              <div>
                <div className="text-xs text-slate-500 mb-1">First Hands-On Trials Queued</div>
                <ul className="space-y-1.5">
                  {activeCard.firstTrials.map(tr => (
                    <li key={tr} className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Total Study Budget:
                </span>
                <strong className="text-slate-900 font-bold">{hoursPerWeek * targetWeeks} hours ({targetWeeks} wks)</strong>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md shadow-blue-600/20 transition-all"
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
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
