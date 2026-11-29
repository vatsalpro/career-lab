import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Award,
  Clock,
  RefreshCw,
  MessageSquare,
  CheckCircle2,
  Smile,
  Meh,
  Frown,
  Loader2,
  ArrowRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import ReadinessRing from '../components/ReadinessRing';
import { api } from '../lib/api';

export default function DashboardPage({ onRetakeTrials, onOpenCoach, onNavigateStep }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const res = await api.getProgress();
      if (res.success) {
        setData(res);
      }
    } catch (e) {
      console.error('Progress load error:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Aggregating real-time progress metrics...</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const chartPoints = (data?.chartData?.labels || []).map((lbl, idx) => ({
    stage: lbl,
    readiness: data?.chartData?.readinessScores?.[idx] || 50,
    accuracy: data?.chartData?.trialAccuracySeries?.[idx] || 70
  }));

  const energy = stats.energyStats || { fun: 4, okay: 2, draining: 0 };
  const totalEnergy = (energy.fun + energy.okay + energy.draining) || 1;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Stage 7: Live Career Readiness Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Performance & Progress Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Continuously tracking trial evidence, milestone task execution, and verified readiness.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRetakeTrials}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 px-3.5 py-2 rounded-xl transition-colors shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Trials</span>
          </button>
          <button
            onClick={onOpenCoach}
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded-xl transition-colors shadow-md shadow-blue-500/20"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Interview Coach</span>
          </button>
        </div>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Readiness Score */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Readiness</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.readinessScore || 70}%
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">{stats.readinessLevel}</span>
          </div>
          <ReadinessRing score={stats.readinessScore || 70} size={56} strokeWidth={6} label="" />
        </div>

        {/* Gap Reduction */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Gap Reduction</span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {stats.skillGapReduction || '45%'}
          </div>
          <span className="text-[10px] text-slate-500">From completed milestones</span>
        </div>

        {/* Trial Diagnostic Accuracy */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Trial Accuracy</span>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {stats.trialAccuracy || '83%'}
          </div>
          <span className="text-[10px] text-slate-500">
            {stats.passedTrialsCount || 5} of {stats.totalTrialsTaken || 6} validated
          </span>
        </div>

        {/* Roadmap Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Roadmap Tasks</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.roadmapProgressPercentage || 0}%
          </div>
          <span className="text-[10px] text-slate-500">
            {stats.completedTasksCount || 0}/{stats.totalTasksCount || 0} completed
          </span>
        </div>
      </div>

      {/* Readiness Growth Timeline Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>Readiness Trajectory</span>
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            Evidence-Based Evolution
          </span>
        </div>

        <div className="w-full h-64 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
              <XAxis dataKey="stage" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                formatter={(val, name) => [`${val}%`, name === 'readiness' ? 'Readiness Score' : 'Accuracy']}
              />
              <Area
                type="monotone"
                dataKey="readiness"
                stroke="#3b82f6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#readinessGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Energy & Enjoyment Breakdown Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Intrinsic Energy & Engagement
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            How working on different career trial tasks felt:
          </p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <Smile className="w-5 h-5 text-emerald-600 mx-auto" />
              <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 mt-1">{energy.fun}</div>
              <span className="text-[10px] font-semibold text-emerald-600">Energizing</span>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <Meh className="w-5 h-5 text-blue-600 mx-auto" />
              <div className="text-lg font-black text-blue-700 dark:text-blue-300 mt-1">{energy.okay}</div>
              <span className="text-[10px] font-semibold text-blue-600">Manageable</span>
            </div>
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
              <Frown className="w-5 h-5 text-rose-600 mx-auto" />
              <div className="text-lg font-black text-rose-700 dark:text-rose-300 mt-1">{energy.draining}</div>
              <span className="text-[10px] font-semibold text-rose-600">Draining</span>
            </div>
          </div>
        </div>

        {/* Quick Stage Shortcuts */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Quick Actions
          </h4>
          <div className="space-y-2">
            <button
              onClick={() => onNavigateStep(3)}
              className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>View Fit Reveal Details & Factor Scores</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
            </button>
            <button
              onClick={() => onNavigateStep(4)}
              className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>Open What-If Simulator & Skill Gaps</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
            </button>
            <button
              onClick={() => onNavigateStep(5)}
              className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span>Toggle Weekly Roadmap Tasks</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
