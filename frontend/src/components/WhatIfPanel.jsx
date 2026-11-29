import React, { useState, useEffect } from 'react';
import { Sliders, Sparkles, Plus, Check, ArrowRight, Loader2 } from 'lucide-react';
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

export default function WhatIfPanel({ currentRoleId, baselineScore = 55, onApplyAlternative }) {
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
    <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-2xl p-6 border border-indigo-500/30 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              What-If Readiness Simulator
              <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-400/30">
                Code Computed
              </span>
            </h3>
            <p className="text-xs text-slate-400">Model the impact of prospective skills before committing study time.</p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-emerald-400">+{scoreDelta}%</span>
            <span className="text-xs text-slate-400 font-medium">boost</span>
          </div>
          <span className="text-[11px] text-slate-300">
            Projected: <strong className="text-white font-bold">{simulatedScore}% Readiness</strong>
          </span>
        </div>
      </div>

      {/* Slider for Hours/Week */}
      <div className="space-y-2 bg-white/5 rounded-xl p-3 border border-white/10">
        <div className="flex justify-between text-xs">
          <span className="text-slate-300 font-medium">Study Commitment Pacing:</span>
          <span className="font-bold text-indigo-300">{hoursPerWeek} hours / week</span>
        </div>
        <input
          type="range"
          min="4"
          max="35"
          step="1"
          value={hoursPerWeek}
          onChange={(e) => setHoursPerWeek(Number(e.target.value))}
          className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Relaxed (4h)</span>
          <span>Moderate (14h)</span>
          <span>Intensive (35h)</span>
        </div>
      </div>

      {/* Skill Levers */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 block">
          Toggle Prospective Competencies:
        </label>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_LEVERS.map(skill => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs border border-indigo-400'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Impact Explanation */}
      {simulation && (
        <div className="bg-indigo-900/30 border border-indigo-500/20 rounded-xl p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>AI Strategic Impact:</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            {simulation.explanation?.strategicAdvantage ||
             `Adding ${selectedSkills.join(', ')} elevates your score to ${simulatedScore}%, satisfying critical requirements for ${simulation.roleTitle}.`}
          </p>
          <div className="pt-1 flex items-center justify-between text-[11px] text-indigo-300 font-medium">
            <span>Projected Time-to-Ready: <strong>{simulation.projectedWeeksReady}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}
