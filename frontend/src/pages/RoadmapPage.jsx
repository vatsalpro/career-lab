import React, { useState, useEffect } from 'react';
import {
  Map,
  CheckCircle2,
  Circle,
  ExternalLink,
  Clock,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Sparkles,
  BookOpen,
  Calendar,
  Loader2
} from 'lucide-react';
import { api } from '../lib/api';

export default function RoadmapPage({ roleId = 'ai-ml-engineer', onProceedToProjects }) {
  const [roadmap, setRoadmap] = useState(null);
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const [targetWeeks, setTargetWeeks] = useState(8);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadRoadmap();
  }, [roleId]);

  const loadRoadmap = async () => {
    setLoading(true);
    try {
      const res = await api.getLatestRoadmap();
      if (res.success && res.roadmap) {
        setRoadmap(res.roadmap);
        setHoursPerWeek(res.roadmap.hoursPerWeek || 12);
        setTargetWeeks(res.roadmap.targetWeeks || 8);
      } else {
        await generateNewRoadmap(12, 8);
      }
    } catch (e) {
      console.error('Roadmap load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const generateNewRoadmap = async (hpw, tw) => {
    setGenerating(true);
    try {
      const gapRes = await api.getLatestAnalysis();
      const analysis = gapRes.analysis || {};

      const res = await api.generateRoadmap({
        targetRole: analysis.roleTitle || 'AI / Machine Learning Engineer',
        careerTrack: analysis.careerTrack || 'AI/ML',
        missingSkills: analysis.missingSkills || [],
        weakSkills: analysis.weakSkills || [],
        hoursPerWeek: hpw || hoursPerWeek,
        targetWeeks: tw || targetWeeks,
        analysisId: analysis.id
      });

      if (res.success && res.roadmap) {
        setRoadmap(res.roadmap);
      }
    } catch (e) {
      console.error('Failed to generate roadmap:', e);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!roadmap) return;
    try {
      const res = await api.toggleTask({
        roadmapId: roadmap.id,
        taskId
      });
      if (res.success && res.roadmap) {
        setRoadmap(res.roadmap);
      }
    } catch (e) {
      console.error('Toggle error:', e);
    }
  };

  const handleReplan = async (newHpw, newTw) => {
    if (!roadmap) return;
    setGenerating(true);
    try {
      const res = await api.replanRoadmap({
        roadmapId: roadmap.id,
        newHoursPerWeek: newHpw || hoursPerWeek,
        newTargetWeeks: newTw || targetWeeks
      });
      if (res.success && res.roadmap) {
        setRoadmap(res.roadmap);
      }
    } catch (e) {
      console.error('Replan error:', e);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Constructing topological prerequisite sequence...</p>
      </div>
    );
  }

  const isRealistic = roadmap?.isRealistic !== false;
  const realityCheck = roadmap?.realityCheck || {};

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800">
            <Map className="w-3.5 h-3.5" />
            <span>Stage 5: Personalized Time-Fitted Roadmap</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            {roadmap?.targetRole || 'Software Engineer'} Learning Pathway
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Prerequisite-ordered timeline fitted to your study budget.
          </p>
        </div>

        {/* Progress % */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm text-right shrink-0">
          <div className="text-xs font-bold text-slate-500">Roadmap Progress</div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {roadmap?.progressPercentage || 0}%
          </div>
          <div className="text-[10px] text-slate-400">
            {roadmap?.completedTasksCount || 0} of {roadmap?.totalTasksCount || 0} tasks finished
          </div>
        </div>
      </div>

      {/* Time Budget Interactive Pacing Control */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Time Budget & Commitment Pacing</span>
            </h3>
            <p className="text-xs text-slate-500">
              Estimated Time-to-Ready: <strong className="text-blue-600 dark:text-blue-400">{roadmap?.timeToReadyRange || '6 - 9 Weeks'}</strong> (~{roadmap?.totalRequiredHours || 80} total hours)
            </p>
          </div>

          <button
            onClick={() => generateNewRoadmap(hoursPerWeek, targetWeeks)}
            disabled={generating}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>Re-compute Schedule</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Study Commitment:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">{hoursPerWeek} hrs/week</span>
            </div>
            <input
              type="range"
              min="4"
              max="35"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Target Timeline:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">{targetWeeks} weeks</span>
            </div>
            <input
              type="range"
              min="2"
              max="20"
              value={targetWeeks}
              onChange={(e) => setTargetWeeks(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
            />
          </div>
        </div>

        {/* Reality Check Alert Banner */}
        <div className={`rounded-2xl p-4 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
          isRealistic
            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
        }`}>
          <div className="flex items-start gap-2.5">
            {isRealistic ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <strong className="font-bold block">
                {isRealistic ? 'Realistic Pacing Confirmed:' : 'Pacing Reality Check:'}
              </strong>
              <p className="mt-0.5 opacity-90 leading-relaxed">
                {realityCheck.message ||
                 (isRealistic
                   ? `Your ${targetWeeks}-week schedule is realistic and aligns with required hours.`
                   : 'Selected timeline is too compressed for the total hours required.')}
              </p>
            </div>
          </div>

          {!isRealistic && realityCheck.realisticAlternative && (
            <button
              onClick={() => {
                const alt = realityCheck.realisticAlternative;
                setHoursPerWeek(alt.recommendedHoursPerWeek || 16);
                setTargetWeeks(alt.recommendedWeeks || 10);
                generateNewRoadmap(alt.recommendedHoursPerWeek, alt.recommendedWeeks);
              }}
              className="shrink-0 text-xs font-bold text-amber-900 dark:text-amber-100 bg-amber-200 dark:bg-amber-900 hover:bg-amber-300 px-3.5 py-2 rounded-xl transition-colors"
            >
              Apply Realistic Pacing
            </button>
          )}
        </div>
      </div>

      {/* Prerequisite Flow Order Badges */}
      {roadmap?.sequencedSkills && roadmap.sequencedSkills.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Topological Prerequisite Learning Order (Kahn's Sequence)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {roadmap.sequencedSkills.map((s, idx) => (
              <React.Fragment key={s.skillName}>
                <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 shadow-2xs flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-[10px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span>{s.skillName}</span>
                </span>
                {idx < roadmap.sequencedSkills.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Milestones & Tasks Checklist */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Weekly Milestone Plan
        </h3>

        <div className="space-y-4">
          {roadmap?.weeks?.map(week => (
            <div
              key={week.weekNumber}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                    W{week.weekNumber}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{week.title}</h4>
                    <span className="text-[11px] text-slate-500">
                      Focus: {week.focusSkills?.join(', ')} • ~{week.estimatedHours} study hours
                    </span>
                  </div>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-2.5">
                {week.tasks?.map(task => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTask(task.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      task.completed
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 opacity-80'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5">
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100 dark:fill-emerald-950" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <h5 className={`text-xs font-bold ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white'
                        }`}>
                          {task.title}
                        </h5>
                        <p className="text-[11px] text-slate-500 mt-0.5">{task.description}</p>
                      </div>
                    </div>

                    {/* Curated Resource Link */}
                    {task.resource && (
                      <div className="shrink-0 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {task.resource.docsUrl && (
                          <a
                            href={task.resource.docsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg"
                          >
                            <span>Docs</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {task.resource.courseUrl && (
                          <a
                            href={task.resource.courseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg"
                          >
                            <span>Course</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onProceedToProjects}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
        >
          <span>View Matched Portfolio Projects</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
