import React, { useState, useEffect } from 'react';
import { Target, CheckCircle2, AlertTriangle, XCircle, ArrowRight, Sparkles, Loader2, BookOpen } from 'lucide-react';
import ReadinessRing from '../components/ReadinessRing';
import RadarGapChart from '../components/RadarGapChart';
import WhatIfPanel from '../components/WhatIfPanel';
import { api } from '../lib/api';

export default function GapPage({ onProceedToRoadmap }) {
  const [analysis, setAnalysis] = useState(null);
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('ai-ml-engineer');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedRoleId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesRes, gapRes] = await Promise.all([
        api.getRoles(),
        api.analyzeGap({ roleId: selectedRoleId })
      ]);

      if (rolesRes.success && rolesRes.roles) {
        setRoles(rolesRes.roles);
      }
      if (gapRes.success && gapRes.analysis) {
        setAnalysis(gapRes.analysis);
      }
    } catch (e) {
      console.error('Failed to load gap analysis:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !analysis) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Computing competency gap vs target role...</p>
      </div>
    );
  }

  const allSkills = [
    ...(analysis?.matchedSkills || []),
    ...(analysis?.weakSkills || []),
    ...(analysis?.missingSkills || [])
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Top Header & Role Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
            <Target className="w-3.5 h-3.5" />
            <span>Stage 4: Skill Gap & Readiness Analysis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Target Job Gap Analysis
          </h1>
        </div>

        {/* Role Selector */}
        <div className="w-full sm:w-auto">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Comparing Against Role:
          </label>
          <select
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
            className="w-full sm:w-72 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            {roles.map(r => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.careerTrack})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Readiness Gauge & Radar Chart Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Readiness Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md flex flex-col items-center justify-center text-center space-y-3">
          <ReadinessRing score={analysis?.readinessScore || 65} size={140} strokeWidth={12} label="Readiness" />
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
              (analysis?.readinessScore || 0) >= 80
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : (analysis?.readinessScore || 0) >= 60
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}>
              {analysis?.readinessLevel || 'Moderate Skill Gap'}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Estimated Time to Job-Ready: <strong>{analysis?.estimatedTimeToReadiness}</strong>
            </p>
          </div>
        </div>

        {/* Radar Chart Card */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Competency Radar (Target vs Evidence)
            </h3>
            <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
              Trial-Weighted Model
            </span>
          </div>
          <RadarGapChart skills={allSkills} />
        </div>
      </div>

      {/* Competency Classification Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Matched */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-emerald-200 dark:border-emerald-900/60 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>Verified Strengths ({analysis?.matchedSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.matchedSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">No verified skills yet. Complete trials to populate.</p>
            )}
            {analysis?.matchedSkills?.map(s => (
              <div key={s.name} className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[10px] text-emerald-600 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{s.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Weak */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-amber-200 dark:border-amber-900/60 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
            <AlertTriangle className="w-4 h-4" />
            <span>Needs Practice ({analysis?.weakSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.weakSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">No weak foundations detected.</p>
            )}
            {analysis?.weakSkills?.map(s => (
              <div key={s.name} className="p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[10px] text-amber-600 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {s.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Missing */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-rose-200 dark:border-rose-900/60 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs">
            <XCircle className="w-4 h-4" />
            <span>Critical Gaps to Bridge ({analysis?.missingSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.missingSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">All required skills evidenced!</p>
            )}
            {analysis?.missingSkills?.map(s => (
              <div key={s.name} className="p-2.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[10px] text-rose-600 font-mono font-bold">~{s.hoursToLearn}h</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Embedded What-If Simulator Panel */}
      <WhatIfPanel
        currentRoleId={selectedRoleId}
        baselineScore={analysis?.readinessScore || 55}
      />

      {/* Primary Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={() => onProceedToRoadmap(selectedRoleId)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
        >
          <span>Generate Time-Fitted Roadmap</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
