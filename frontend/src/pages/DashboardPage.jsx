import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  RefreshCw,
  MessageSquare,
  Smile,
  Meh,
  Frown,
  Loader2,
  ArrowRight,
  CheckCircle2,
  XCircle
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
import CoachMascot from '../components/CoachMascot';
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
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Aggregating live readiness metrics...</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const profile = data?.profile || {};
  const recentAttempts = data?.recentAttempts || [];

  const chartPoints = (data?.chartData?.labels || []).map((lbl, idx) => ({
    stage: lbl,
    readiness: data?.chartData?.readinessScores?.[idx] ?? 0
  }));

  const energy = stats.energyStats || { fun: 0, okay: 0, draining: 0 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 7 of 7 • Live Readiness & Progress Dashboard
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            {profile.name ? `${profile.name}’s` : 'Student'} Career Command Center
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Target Role: <strong className="text-slate-900">{stats.targetRoleTitle || 'Software Engineer'}</strong> • Top Fit Track: <strong className="text-blue-700">{stats.topCareerTrack || 'Web'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onRetakeTrials}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-colors shadow-2xs"
          >
            <RefreshCw className="w-4 h-4 text-blue-600" />
            <span>Retake or Add Trials</span>
          </button>
          <button
            onClick={onOpenCoach}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 bg-gradient-to-r from-indigo-50 via-white to-violet-50 hover:from-indigo-100 hover:to-violet-100 border border-indigo-200 pl-2 pr-4 py-1.5 rounded-full transition-all shadow-2xs"
          >
            <CoachMascot size={26} interactive={false} />
            <span>Practice Interview with Lumi</span>
          </button>
        </div>
      </div>

      {/* Top 4 Colorful Light Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-sky-50/95 via-white/90 to-indigo-100/70 backdrop-blur-md rounded-3xl p-6 border border-sky-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">Readiness Score</span>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">
              {stats.readinessScore ?? 0}%
            </div>
            <span className="text-xs text-indigo-700 font-bold">{stats.readinessLevel}</span>
          </div>
          <ReadinessRing score={stats.readinessScore ?? 0} size={64} strokeWidth={7} label="" />
        </div>

        <div className="bg-gradient-to-br from-violet-50/95 via-white/90 to-fuchsia-100/70 backdrop-blur-md rounded-3xl p-6 border border-violet-200/90 shadow-sm space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">Trials Passed</span>
          <div className="text-3xl font-extrabold text-violet-700">
            {stats.passedTrialsCount ?? 0} / {stats.totalTrialsTaken ?? 0}
          </div>
          <span className="text-xs text-slate-600 font-medium">
            Diagnostic Accuracy: <strong className="text-slate-900">{stats.trialAccuracy || '0%'}</strong>
          </span>
        </div>

        <div className="bg-gradient-to-br from-emerald-50/95 via-white/90 to-teal-100/70 backdrop-blur-md rounded-3xl p-6 border border-emerald-200/90 shadow-sm space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Roadmap Progress</span>
          <div className="text-3xl font-extrabold text-emerald-700">
            {stats.roadmapProgressPercentage ?? 0}%
          </div>
          <span className="text-xs text-slate-600 font-medium">
            {stats.completedTasksCount ?? 0} of {stats.totalTasksCount ?? 0} tasks checked
          </span>
        </div>

        <div className="bg-gradient-to-br from-amber-50/95 via-white/90 to-orange-100/70 backdrop-blur-md rounded-3xl p-6 border border-amber-200/90 shadow-sm space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">Time to Ready</span>
          <div className="text-2xl font-extrabold text-slate-900 pt-1">
            {stats.estimatedTimeToJobReadiness || '4 - 8 Weeks'}
          </div>
          <span className="text-xs text-slate-600 font-medium">
            Gap reduction: <strong className="text-emerald-700">{stats.skillGapReduction || '0%'}</strong>
          </span>
        </div>
      </div>

      {/* Main Grid: Trajectory Chart + Energy & Recent Attempts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trajectory Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-blue-600" />
                <span>Readiness Progression Curve</span>
              </h3>
              <p className="text-xs text-slate-500">From self-reported baseline to trial-verified & capstone readiness</p>
            </div>
          </div>

          <div className="w-full h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartPoints} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                  formatter={(val) => [`${val}%`, 'Readiness Score']}
                />
                <Area
                  type="monotone"
                  dataKey="readiness"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#readinessGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Energy Distribution + Recent Trial Log (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Energy Distribution */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Intrinsic Energy Log</h4>
              <p className="text-xs text-slate-500">How solving hands-on tasks actually felt to you</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <Smile className="w-5 h-5 text-emerald-600 mx-auto" />
                <div className="text-2xl font-extrabold text-emerald-800 mt-1">{energy.fun}</div>
                <span className="text-xs font-bold text-emerald-700">Energizing</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                <Meh className="w-5 h-5 text-blue-600 mx-auto" />
                <div className="text-2xl font-extrabold text-blue-800 mt-1">{energy.okay}</div>
                <span className="text-xs font-bold text-blue-700">Okay</span>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                <Frown className="w-5 h-5 text-rose-600 mx-auto" />
                <div className="text-2xl font-extrabold text-rose-800 mt-1">{energy.draining}</div>
                <span className="text-xs font-bold text-rose-700">Draining</span>
              </div>
            </div>
          </div>

          {/* Recent Trial Telemetry */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-slate-900">Completed Trial Evidence</h4>
              <button
                onClick={() => onNavigateStep(2)}
                className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Open Trials Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                No trials completed in this session yet. Take a 2-minute trial to populate verified skill evidence!
              </p>
            ) : (
              <div className="space-y-2">
                {recentAttempts.map(att => (
                  <div key={att.trialId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      {att.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                      <div className="truncate">
                        <div className="font-bold text-slate-900 truncate">{att.trialTitle}</div>
                        <div className="text-slate-500">
                          {att.careerTrack} • {att.timeSpentSec}s • {att.hintsUsed} hints
                        </div>
                      </div>
                    </div>
                    <span className="font-semibold capitalize px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 shrink-0 ml-2">
                      {att.energyRating}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
