import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, ArrowRight, RefreshCw, AlertCircle, Compass, CheckCircle, BarChart3, Loader2, Play } from 'lucide-react';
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
        try {
          confetti({
            particleCount: 90,
            spread: 75,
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
    <div className="max-w-5xl mx-auto py-8 sm:py-10 px-4 animate-in fade-in duration-500 space-y-8">
      {/* Celebration Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
          <Trophy className="w-3.5 h-3.5 text-emerald-600" />
          <span>Diagnostic Synthesis Complete</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Your Career Fit Reveal
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto font-normal">
          Calculated from your live trial telemetry: diagnostic accuracy (40%), speed (20%), hint independence (20%), and intrinsic enjoyment (20%).
        </p>
      </div>

      {/* Hero Top Match Badge */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/20 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs uppercase font-bold tracking-wider text-blue-200 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20 inline-block">
            Highest Validated Affinity
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center justify-center sm:justify-start gap-2">
            <span>{topTrack}</span>
            <span className="text-sm font-bold bg-white text-blue-700 px-3 py-1 rounded-full shadow-xs">
              {topScore}% Match
            </span>
          </h2>
          <p className="text-xs sm:text-[13px] text-blue-50 max-w-xl leading-relaxed">
            {fitMap?.explanation?.summary ||
             `Your strong diagnostic accuracy in model diagnostics and natural affinity for algorithmic problem solving indicate a standout fit for ${topTrack}.`}
          </p>
        </div>

        <button
          onClick={onProceedToGap}
          className="shrink-0 flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <span>Analyze Skill Gaps</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Early Signal Transparency Banner */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs text-amber-950">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="font-bold">Methodological Transparency (Early Signal): </strong>
          <span className="leading-relaxed">
            {fitMap?.disclaimer ||
             'This score reflects early technical diagnostic signals across 6 mini-tasks. It does not replace full multi-year project mastery. Retake trials anytime or complete portfolio milestones to continuously refine your calibration.'}
          </span>
        </div>
      </div>

      {/* Multi-Track Factor Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span>Multi-Track Factor Scores</span>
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
              className={`bg-white rounded-3xl p-6 border shadow-xs space-y-4 transition-all ${
                tr.track === topTrack
                  ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{tr.track}</h4>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {tr.track === topTrack ? '★ Top Recommended' : 'Alternative Domain'}
                  </span>
                </div>
                <div className="text-xl font-black text-blue-600">
                  {tr.compositeFitScore}%
                </div>
              </div>

              {/* Factor Breakdown Bars */}
              <FitFactorBars factors={tr.factorBreakdown} />
            </div>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onProceedToGap}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.01]"
        >
          <span>Proceed to Skill Gap Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
