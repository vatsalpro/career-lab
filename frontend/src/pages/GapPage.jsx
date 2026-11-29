import React, { useState, useEffect } from 'react';
import { Target, CheckCircle2, AlertTriangle, XCircle, ArrowRight, Loader2 } from 'lucide-react';
import ReadinessRing from '../components/ReadinessRing';
import RadarGapChart from '../components/RadarGapChart';
import WhatIfPanel from '../components/WhatIfPanel';
import { api } from '../lib/api';

export default function GapPage({ initialRoleId = 'frontend-developer', onRoleChange, onProceedToRoadmap }) {
  const [analysis, setAnalysis] = useState(null);
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(initialRoleId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialRoleId && initialRoleId !== selectedRoleId) {
      setSelectedRoleId(initialRoleId);
    }
  }, [initialRoleId]);

  useEffect(() => {
    loadData(selectedRoleId);
  }, [selectedRoleId]);

  const loadData = async (roleToAnalyze) => {
    setLoading(true);
    try {
      const [rolesRes, gapRes] = await Promise.all([
        api.getRoles(),
        api.analyzeGap({ roleId: roleToAnalyze })
      ]);

      if (rolesRes.success && rolesRes.roles) {
        setRoles(rolesRes.roles);
      }
      if (gapRes.success && gapRes.analysis) {
        setAnalysis(gapRes.analysis);
        if (onRoleChange) {
          onRoleChange(gapRes.analysis.roleId, gapRes.analysis);
        }
      }
    } catch (e) {
      console.error('Failed to load gap analysis:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !analysis) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Evaluating skill evidence against role requirements...</p>
      </div>
    );
  }

  const allSkills = [
    ...(analysis?.matchedSkills || []),
    ...(analysis?.weakSkills || []),
    ...(analysis?.missingSkills || [])
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300 space-y-8">
      {/* Top Header & Role Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 4 of 7 • Evidence-Weighted Skill Gap Analysis
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            {analysis?.roleTitle || 'Target Role'} Readiness
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Comparing your trial-verified mastery and self-reported baseline against industry competency weights.
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            Benchmark Target Role
          </label>
          <select
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
            className="w-full sm:w-80 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 shadow-2xs outline-none focus:ring-2 focus:ring-blue-500"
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Readiness Score Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-7 border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center text-center space-y-4">
          <ReadinessRing score={analysis?.readinessScore ?? 0} size={156} strokeWidth={12} label="Readiness" />
          <div className="space-y-1.5">
            <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${
              (analysis?.readinessScore || 0) >= 80
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : (analysis?.readinessScore || 0) >= 60
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              {analysis?.readinessLevel || 'Foundation Required'}
            </span>
            <p className="text-sm text-slate-600 pt-1">
              Estimated Time-to-Ready: <strong className="text-slate-900">{analysis?.estimatedTimeToReadiness}</strong>
            </p>
          </div>
        </div>

        {/* Competency Radar */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Competency Coverage Radar
              </h3>
              <p className="text-xs text-slate-500">Target benchmark (85%) vs. your current weighted mastery</p>
            </div>
            <span className="text-xs text-blue-700 font-bold bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              {analysis?.careerTrack} Track
            </span>
          </div>
          <RadarGapChart skills={allSkills} />
        </div>
      </div>

      {/* 3-Column Skill Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Matched */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm border-b border-slate-100 pb-3">
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
            <span>Verified Strengths ({analysis?.matchedSkills?.length || 0})</span>
          </div>
          <div className="space-y-2.5">
            {analysis?.matchedSkills?.length === 0 && (
              <p className="text-sm text-slate-500">Complete trials in {analysis?.careerTrack} to verify core strengths.</p>
            )}
            {analysis?.matchedSkills?.map(s => (
              <div key={s.name} className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70">
                <div className="font-bold text-sm text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-xs text-emerald-700 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Weak */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-amber-700 font-bold text-sm border-b border-slate-100 pb-3">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-600" />
            <span>Partial / Needs Practice ({analysis?.weakSkills?.length || 0})</span>
          </div>
          <div className="space-y-2.5">
            {analysis?.weakSkills?.length === 0 && (
              <p className="text-sm text-slate-500">No partial-confidence skills flagged.</p>
            )}
            {analysis?.weakSkills?.map(s => (
              <div key={s.name} className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70">
                <div className="font-bold text-sm text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-xs text-amber-700 font-mono font-bold">{s.mastery}%</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Missing */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-rose-700 font-bold text-sm border-b border-slate-100 pb-3">
            <XCircle className="w-4.5 h-4.5 text-rose-600" />
            <span>Missing Core Skills ({analysis?.missingSkills?.length || 0})</span>
          </div>
          <div className="space-y-2.5">
            {analysis?.missingSkills?.length === 0 && (
              <p className="text-sm text-slate-500">All required skills have baseline or verified evidence!</p>
            )}
            {analysis?.missingSkills?.map(s => (
              <div key={s.name} className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/70">
                <div className="font-bold text-sm text-slate-900 flex items-center justify-between">
                  <span>{s.name}</span>
                  <span className="text-xs text-rose-700 font-mono font-bold">~{s.hoursToLearn}h</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role-Aware What-If Readiness Simulator */}
      <WhatIfPanel
        currentRoleId={selectedRoleId}
        missingSkills={analysis?.missingSkills || []}
        weakSkills={analysis?.weakSkills || []}
        baselineScore={analysis?.readinessScore ?? 45}
      />

      {/* Primary Action */}
      <div className="flex justify-end pt-2">
        <button
          onClick={() => onProceedToRoadmap(selectedRoleId)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl shadow-md shadow-blue-600/20 transition-all"
        >
          <span>Build Time-Fitted Roadmap for {analysis?.roleTitle}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
