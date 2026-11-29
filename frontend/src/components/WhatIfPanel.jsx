import React, { useState, useEffect, useMemo } from 'react';
import { Sliders, Sparkles, Plus, Check, Loader2, Calendar } from 'lucide-react';
import { api } from '../lib/api';

const ROLE_SKILL_SUGGESTIONS = {
  'frontend-developer': ['React', 'JavaScript', 'HTML & CSS', 'RESTful APIs', 'TypeScript', 'Tailwind CSS', 'Git'],
  'fullstack-developer': ['React', 'Node.js & Express', 'JavaScript', 'SQL', 'Docker', 'TypeScript', 'Git'],
  'data-analyst': ['SQL', 'Python', 'Data Visualization', 'Statistical Analysis', 'NumPy & Pandas', 'Git'],
  'data-scientist': ['Python', 'Statistical Analysis', 'Machine Learning', 'SQL', 'NumPy & Pandas'],
  'ai-ml-engineer': ['Machine Learning', 'NumPy & Pandas', 'Model Evaluation', 'Python', 'PyTorch', 'Docker'],
  'ai-app-developer': ['LLM Integration', 'RESTful APIs', 'Prompt Engineering', 'Python', 'Docker', 'Git']
};

export default function WhatIfPanel({ currentRoleId, missingSkills = [], weakSkills = [], baselineScore = 55 }) {
  const availableLevers = useMemo(() => {
    const gapNames = [
      ...missingSkills.map(s => s.name),
      ...weakSkills.map(s => s.name)
    ];
    const roleDefaults = ROLE_SKILL_SUGGESTIONS[currentRoleId] || ROLE_SKILL_SUGGESTIONS['frontend-developer'];
    return Array.from(new Set([...gapNames, ...roleDefaults])).slice(0, 8);
  }, [currentRoleId, missingSkills, weakSkills]);

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [hoursPerWeek, setHoursPerWeek] = useState(14);
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auto-select top missing skill when role changes
  useEffect(() => {
    const firstGap = missingSkills[0]?.name || weakSkills[0]?.name || availableLevers[0];
    setSelectedSkills(firstGap ? [firstGap] : []);
  }, [currentRoleId]);

  useEffect(() => {
    runSim();
  }, [selectedSkills, hoursPerWeek, currentRoleId]);

  const toggleSkill = (skill) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const runSim = async () => {
    setLoading(true);
    try {
      const res = await api.simulateWhatIf({
        targetRoleId: currentRoleId || 'frontend-developer',
        hypotheticalSkills: selectedSkills,
        simulatedHoursPerWeek: hoursPerWeek
      });
      if (res.success) {
        setSimulation(res.simulation);
      }
    } catch (e) {
      console.warn('Simulation error:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const scoreDelta = simulation ? simulation.scoreDelta : 0;
  const simulatedScore = simulation ? simulation.simulatedScore : baselineScore;

  return (
    <div className="bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 text-slate-900 rounded-2xl p-6 sm:p-8 border border-indigo-200/80 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-xs">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                What-If Readiness Simulator
              </h3>
              <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2.5 py-0.5 rounded-full">
                Live Calculation
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5">
              Toggle skills below or adjust weekly study hours to preview how fast you reach job readiness.
            </p>
          </div>
        </div>

        <div className="bg-white px-5 py-3 rounded-xl border border-indigo-100 shadow-2xs text-right shrink-0">
          <div className="flex items-baseline gap-1.5 justify-end">
            <span className="text-2xl font-extrabold text-emerald-600">+{scoreDelta}%</span>
            <span className="text-xs text-slate-500 font-semibold">Readiness Boost</span>
          </div>
          <span className="text-xs text-slate-600 font-medium block mt-0.5">
            Baseline {baselineScore}% → <strong className="text-slate-900 font-bold">{simulatedScore}% Projected</strong>
          </span>
        </div>
      </div>

      {/* Slider for Hours/Week */}
      <div className="space-y-2.5 bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-700 font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            Weekly Study Pace:
          </span>
          <span className="font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">
            {hoursPerWeek} hours / week
          </span>
        </div>
        <input
          type="range"
          min="4"
          max="35"
          step="1"
          value={hoursPerWeek}
          onChange={(e) => setHoursPerWeek(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
        />
        <div className="flex justify-between text-xs text-slate-500">
          <span>Light (4h/wk)</span>
          <span>Balanced (14h/wk)</span>
          <span>Intensive (35h/wk)</span>
        </div>
      </div>

      {/* Skill Levers Toggle */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
          Simulate Learning Additional Skills:
        </label>
        <div className="flex flex-wrap gap-2">
          {availableLevers.map(skill => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-2xs border border-indigo-600'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {active ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4 text-slate-400" />}
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Impact Explanation */}
      {simulation && (
        <div className="bg-white border border-indigo-100 rounded-xl p-4 sm:p-5 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-indigo-700 font-bold">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Projected Outcome for {simulation.roleTitle}:</span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            {simulation.explanation?.strategicAdvantage}
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Remaining Time-to-Ready after simulated skills: <strong className="text-slate-900 font-bold">{simulation.projectedWeeksReady}</strong></span>
            {loading && <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />}
          </div>
        </div>
      )}
    </div>
  );
}
