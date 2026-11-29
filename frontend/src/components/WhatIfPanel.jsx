import React, { useState, useEffect } from 'react';
import { Sliders, Sparkles, Plus, Check, Loader2, TrendingUp, Calendar } from 'lucide-react';
import { api } from '../lib/api';

const AVAILABLE_LEVERS = [
  'Docker',
  'PyTorch',
  'TypeScript',
  'SQL',
  'Machine Learning',
  'LLM Integration',
  'Tailwind CSS'
];

export default function WhatIfPanel({ currentRoleId, baselineScore = 55 }) {
  const [selectedSkills, setSelectedSkills] = useState(['Docker']);
  const [hoursPerWeek, setHoursPerWeek] = useState(14);
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);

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
        targetRoleId: currentRoleId || 'ai-ml-engineer',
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
    <div className="bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 text-slate-900 rounded-3xl p-6 sm:p-7 border border-indigo-200/90 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-sm shadow-indigo-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                What-If Readiness Simulator
              </h3>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                Algorithmic Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Model the readiness impact of prospective competencies before spending study hours.</p>
          </div>
        </div>

        <div className="bg-white px-4 py-2.5 rounded-2xl border border-indigo-100 shadow-2xs text-right shrink-0">
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-emerald-600">+{scoreDelta}%</span>
            <span className="text-xs text-slate-500 font-medium">Readiness Boost</span>
          </div>
          <span className="text-[11px] text-slate-600 font-semibold block">
            Projected Score: <strong className="text-slate-900 font-bold">{simulatedScore}%</strong>
          </span>
        </div>
      </div>

      {/* Slider for Hours/Week */}
      <div className="space-y-2 bg-white rounded-2xl p-4 border border-indigo-100/80 shadow-2xs">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-700 font-semibold flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            Study Commitment:
          </span>
          <span className="font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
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
        <div className="flex justify-between text-[10px] text-slate-400 font-medium">
          <span>Relaxed (4h)</span>
          <span>Moderate Pacing (14h)</span>
          <span>Intensive Bootcamp (35h)</span>
        </div>
      </div>

      {/* Skill Levers Toggle */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
          Toggle Prospective Competencies:
        </label>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_LEVERS.map(skill => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs border border-indigo-600'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Impact Explanation */}
      {simulation && (
        <div className="bg-white border border-indigo-100 rounded-2xl p-4 space-y-2 text-xs shadow-2xs">
          <div className="flex items-center gap-1.5 text-indigo-700 font-bold">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>AI Strategic Impact Analysis:</span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            {simulation.explanation?.strategicAdvantage ||
             `Acquiring ${selectedSkills.join(', ')} directly satisfies high-impact job criteria for ${simulation.roleTitle}, unlocking competitive readiness.`}
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Projected Time-to-Ready: <strong className="text-slate-900 font-bold">{simulation.projectedWeeksReady}</strong></span>
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />}
          </div>
        </div>
      )}
    </div>
  );
}
