import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Calendar,
  Loader2
} from 'lucide-react';
import { api } from '../lib/api';

export default function RoadmapPage({
  roleId = 'frontend-developer',
  defaultHoursPerWeek = 12,
  defaultTargetWeeks = 8,
  onProceedToProjects
}) {
  const [roadmap, setRoadmap] = useState(null);
  const [hoursPerWeek, setHoursPerWeek] = useState(defaultHoursPerWeek);
  const [targetWeeks, setTargetWeeks] = useState(defaultTargetWeeks);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadOrCreateRoadmap();
  }, [roleId]);

  const loadOrCreateRoadmap = async () => {
    setLoading(true);
    try {
      const [gapRes, latestRes] = await Promise.all([
        api.analyzeGap({ roleId }),
        api.getLatestRoadmap()
      ]);

      const analysis = gapRes.analysis || {};
      const existing = latestRes.roadmap;

      if (existing && existing.targetRole === analysis.roleTitle) {
        setRoadmap(existing);
        setHoursPerWeek(existing.hoursPerWeek || defaultHoursPerWeek);
        setTargetWeeks(existing.targetWeeks || defaultTargetWeeks);
      } else {
        await generateNewRoadmap(defaultHoursPerWeek, defaultTargetWeeks, analysis);
      }
    } catch (e) {
      console.error('Roadmap load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const generateNewRoadmap = async (hpw, tw, preloadedAnalysis = null) => {
    setGenerating(true);
    try {
      let analysis = preloadedAnalysis;
      if (!analysis) {
        const gapRes = await api.analyzeGap({ roleId });
        analysis = gapRes.analysis || {};
      }

      const res = await api.generateRoadmap({
        targetRole: analysis.roleTitle || 'Frontend Web Developer',
        careerTrack: analysis.careerTrack || 'Web',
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

  const handleReplanOrRegenerate = async (hpw, tw) => {
    if (roadmap && roadmap.completedTasksCount > 0) {
      setGenerating(true);
      try {
        const res = await api.replanRoadmap({
          roadmapId: roadmap.id,
          newHoursPerWeek: hpw,
          newTargetWeeks: tw
        });
        if (res.success && res.roadmap) {
          setRoadmap(res.roadmap);
        }
      } catch (e) {
        console.error('Replan error:', e);
      } finally {
        setGenerating(false);
      }
    } else {
      await generateNewRoadmap(hpw, tw);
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

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Sequencing prerequisite skills and fitting weekly hours...</p>
      </div>
    );
  }

  const isRealistic = roadmap?.isRealistic !== false;
  const realityCheck = roadmap?.realityCheck || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 5 of 7 • Prerequisite-Ordered Time-Fitted Roadmap
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            {roadmap?.targetRole || 'Career'} Study Plan
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Ordered via Kahn’s prerequisite graph, fitted to your weekly budget, and linked strictly to verified official docs & courses.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 shadow-2xs flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completion</div>
            <div className="text-2xl font-extrabold text-blue-600">
              {roadmap?.progressPercentage || 0}%
            </div>
          </div>
          <div className="text-xs text-slate-500 border-l border-slate-200 pl-4">
            <strong className="text-slate-900 block">{roadmap?.completedTasksCount || 0} / {roadmap?.totalTasksCount || 0}</strong>
            <span>milestones checked</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Pacing & Reality Check Sidebar (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Time-Budget Controls</span>
              </h3>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                {roadmap?.timeToReadyRange || '4 - 6 Weeks'}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700 font-semibold">Hours / Week</span>
                  <span className="font-bold text-blue-600">{hoursPerWeek} hrs/wk</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="35"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700 font-semibold">Target Weeks</span>
                  <span className="font-bold text-blue-600">{targetWeeks} weeks</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={targetWeeks}
                  onChange={(e) => setTargetWeeks(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
              </div>

              <button
                onClick={() => handleReplanOrRegenerate(hoursPerWeek, targetWeeks)}
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 text-sm font-bold text-white bg-slate-900 hover:bg-blue-600 px-4 py-2.5 rounded-xl transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                <span>{roadmap?.completedTasksCount > 0 ? 'Re-plan Remaining Tasks' : 'Update Time Fit'}</span>
              </button>
            </div>

            {/* Reality Check Box */}
            <div className={`rounded-xl p-4 border space-y-2.5 text-xs sm:text-sm ${
              isRealistic
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/90 border-amber-300 text-amber-950'
            }`}>
              <div className="flex items-start gap-2.5">
                {isRealistic ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <strong className="font-bold block">
                    {isRealistic ? 'Realistic Schedule Confirmed' : 'Reality Check Warning'}
                  </strong>
                  <p className="mt-1 leading-relaxed text-slate-700 text-xs">
                    {realityCheck.message}
                  </p>
                </div>
              </div>

              {!isRealistic && realityCheck.realisticAlternative && (
                <button
                  onClick={() => {
                    const alt = realityCheck.realisticAlternative;
                    const recWeeks = alt.recommendedWeeks || 10;
                    setTargetWeeks(recWeeks);
                    handleReplanOrRegenerate(hoursPerWeek, recWeeks);
                  }}
                  className="w-full text-xs font-bold text-amber-950 bg-amber-200 hover:bg-amber-300 px-3 py-2 rounded-lg transition-colors"
                >
                  Use Realistic {realityCheck.realisticAlternative.recommendedWeeks}-Week Plan
                </button>
              )}
            </div>
          </div>

          {/* Prerequisite Sequence Card */}
          {roadmap?.sequencedSkills && roadmap.sequencedSkills.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Prerequisite Order
              </h4>
              <div className="space-y-2">
                {roadmap.sequencedSkills.map((s, idx) => (
                  <div key={s.skillName} className="flex items-center justify-between text-xs sm:text-sm bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70">
                    <span className="font-semibold text-slate-800">
                      {idx + 1}. {s.skillName}
                    </span>
                    <span className="text-xs font-mono text-slate-500">~{s.hoursToLearn}h</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Weekly Milestones Checklist (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {(!roadmap?.weeks || roadmap.weeks.length === 0) ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">All Required Competencies Verified!</h3>
              <p className="text-sm text-slate-600">
                You have already demonstrated strong readiness for {roadmap?.targetRole}. Proceed directly to portfolio projects and interview prep!
              </p>
            </div>
          ) : (
            roadmap.weeks.map(week => (
              <div
                key={week.weekNumber}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
                      W{week.weekNumber}
                    </span>
                    <div>
                      <h4 className="font-bold text-base text-slate-900">{week.title}</h4>
                      <span className="text-xs text-slate-500 font-medium">
                        Focus: {week.focusSkills?.join(', ')} • ~{week.estimatedHours} hrs scheduled
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {week.tasks?.map(task => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        task.completed
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-slate-50/70 border-slate-200 hover:border-blue-400 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="pt-0.5">
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <h5 className={`text-sm font-bold ${
                            task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}>
                            {task.title}
                            <span className="ml-2 text-xs font-mono font-normal text-slate-500">({task.hours}h)</span>
                          </h5>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{task.description}</p>
                        </div>
                      </div>

                      {task.resource && (
                        <div className="shrink-0 flex items-center gap-2 pl-8 sm:pl-0" onClick={(e) => e.stopPropagation()}>
                          {task.resource.docsUrl && (
                            <a
                              href={task.resource.docsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:bg-blue-50 bg-white border border-slate-200 px-3 py-1.5 rounded-lg"
                            >
                              <span>Official Docs</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {task.resource.courseUrl && (
                            <a
                              href={task.resource.courseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 bg-white border border-slate-200 px-3 py-1.5 rounded-lg"
                            >
                              <span>Free Course</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={onProceedToProjects}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl shadow-md shadow-blue-600/20 transition-all"
            >
              <span>Explore Gap-Matched Portfolio Projects</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
