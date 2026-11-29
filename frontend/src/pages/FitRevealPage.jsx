import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, ArrowRight, RefreshCw, AlertCircle, Compass, CheckCircle, BarChart3, Loader2 } from 'lucide-react';
import FitFactorBars from '../components/FitFactorBars';
import { api } from '../lib/api';

export default function FitRevealPage({ onProceedToGap, onRetakeTrials }) {
  const [fitMap, setFitMap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFit();
  }, []);

  const loadFit = async () => {
    setLoading(true);
    try {
      const res = await api.getFitMap();
      if (res.success && res.fitMap) {
        setFitMap(res.fitMap);
        // Trigger celebratory confetti on fit reveal!
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          // ignore if canvas not supported
        }
      }
    } catch (e) {
      console.error('Failed to load fit map:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Synthesizing trial telemetry into Fit Map...</p>
      </div>
    );
  }

  const topTrack = fitMap?.topTrack || 'AI/ML';
  const topScore = fitMap?.topFitScore || 85;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-500 space-y-8">
      {/* Celebration Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-300 dark:border-emerald-800">
          <Trophy className="w-3.5 h-3.5" />
          <span>Diagnostic Evaluation Complete</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Your Career Fit Reveal
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Calculated directly from your problem-solving accuracy, speed, hint independence, and intrinsic enjoyment during hands-on trials.
        </p>
      </div>

      {/* Hero Top Match Badge */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-2xl shadow-blue-500/25 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs uppercase font-bold tracking-wider text-blue-200">
            Highest Demonstrated Affinity
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center justify-center sm:justify-start gap-2">
            <span>{topTrack}</span>
            <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full border border-white/30">
              {topScore}% Match
            </span>
          </h2>
          <p className="text-xs text-blue-100/90 max-w-lg leading-relaxed">
            {fitMap?.explanation?.summary ||
             `Your problem solving speed and accurate conceptual diagnostics highlight a powerful natural fit for ${topTrack}.`}
          </p>
        </div>

        <button
          onClick={onProceedToGap}
          className="shrink-0 flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-black text-sm px-6 py-3.5 rounded-2xl shadow-lg transition-transform hover:scale-105"
        >
          <span>Analyze Skill Gaps</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Early Signal Disclaimer Banner */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="font-bold">Early Signal Transparency: </strong>
          <span>
            {fitMap?.disclaimer ||
             'This evaluation is derived from 6 short diagnostic mini-trials. It represents an early signal of technical intuition. You can retake trials anytime or complete portfolio projects to continuously refine your calibration.'}
          </span>
        </div>
      </div>

      {/* 3 Career Tracks Factor Breakdown Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span>Multi-Track Factor Breakdown</span>
          </h3>
          <button
            onClick={onRetakeTrials}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Trials</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fitMap?.trackResults?.map(tr => (
            <div
              key={tr.track}
              className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border shadow-md space-y-4 ${
                tr.track === topTrack
                  ? 'border-blue-500 dark:border-blue-600 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{tr.track}</h4>
                  <span className="text-[10px] text-slate-500">
                    {tr.track === topTrack ? 'Top Recommended Domain' : 'Alternative Track'}
                  </span>
                </div>
                <div className="text-xl font-black text-blue-600 dark:text-blue-400">
                  {tr.compositeFitScore}%
                </div>
              </div>

              {/* Factor Bars */}
              <FitFactorBars factors={tr.factorBreakdown} />
            </div>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onProceedToGap}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
        >
          <span>Proceed to Skill Gap Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
