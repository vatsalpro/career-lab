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
    <div className="max-w-5xl mx-auto py-8 sm:py-10 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Top Header & Role Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            <Target className="w-3.5 h-3.5 text-blue-600" />
            <span>Stage 4: Skill Gap & Readiness Analysis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1.5">
            Target Job Gap Analysis
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparing verified trial performance against target industry competency benchmarks.
          </p>
        </div>

        {/* Role Selector */}
        <div className="w-full sm:w-auto">
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
            Comparing Against Role:
          </label>
          <select
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
            className="w-full sm:w-80 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 shadow-2xs outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
          <ReadinessRing score={analysis?.readinessScore || 65} size={140} strokeWidth={12} label="Readiness" />
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
              (analysis?.readinessScore || 0) >= 80
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : (analysis?.readinessScore || 0) >= 60
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              {analysis?.readinessLevel || 'Moderate Skill Gap'}
            </span>
            <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
              Estimated Time-to-Ready: <strong className="text-slate-800">{analysis?.estimatedTimeToReadiness}</strong>
            </p>
          </div>
        </div>

        {/* Radar Chart Card */}
        <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Competency Radar (Target Requirement vs Verified Mastery)
            </h3>
            <span className="text-[11px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
              Trial-Weighted Evidence
            </span>
          </div>
          <RadarGapChart skills={allSkills} />
        </div>
      </div>

      {/* Competency Classification Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Matched */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs border-b border-emerald-100 pb-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Verified Strengths ({analysis?.matchedSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.matchedSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">No verified skills yet. Complete trials to populate.</p>
            )}
            {analysis?.matchedSkills?.map(s => (
              <div key={s.name} className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-100 text-xs">
                <div className="font-bold text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[11px] text-emerald-700 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{s.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Weak */}
        <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-amber-700 font-bold text-xs border-b border-amber-100 pb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Needs Practice ({analysis?.weakSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.weakSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">No weak foundations detected.</p>
            )}
            {analysis?.weakSkills?.map(s => (
              <div key={s.name} className="p-3 rounded-xl bg-amber-50/40 border border-amber-100 text-xs">
                <div className="font-bold text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[11px] text-amber-700 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  {s.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Missing */}
        <div className="bg-white rounded-3xl p-5 border border-rose-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-rose-700 font-bold text-xs border-b border-rose-100 pb-2">
            <XCircle className="w-4 h-4 text-rose-600" />
            <span>Critical Gaps to Bridge ({analysis?.missingSkills?.length || 0})</span>
          </div>
          <div className="space-y-2">
            {analysis?.missingSkills?.length === 0 && (
              <p className="text-xs text-slate-400 italic">All required skills evidenced!</p>
            )}
            {analysis?.missingSkills?.map(s => (
              <div key={s.name} className="p-3 rounded-xl bg-rose-50/40 border border-rose-100 text-xs">
                <div className="font-bold text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-[11px] text-rose-700 font-mono font-bold">~{s.hoursToLearn}h</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{s.note}</p>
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
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.01]"
        >
          <span>Generate Time-Fitted Roadmap</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
