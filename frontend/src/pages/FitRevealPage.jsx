import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, ArrowRight, RefreshCw, AlertCircle, BarChart3, Loader2, Play } from 'lucide-react';
import FitFactorBars from '../components/FitFactorBars';
import { api } from '../lib/api';

const TRACK_TITLES = {
  Web: 'Web Development',
  Data: 'Data Analytics & Science',
  'AI/ML': 'AI & Machine Learning'
};

export default function FitRevealPage({ onProceedToGap, onTryTrack }) {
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
        if (res.fitMap.totalAttemptsCount > 0) {
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {
            // ignore
          }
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
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Synthesizing trial telemetry into your Fit Map...</p>
      </div>
    );
  }

  const topTrack = fitMap?.topTrack || 'Web';
  const topScore = fitMap?.topFitScore || 0;
  const hasAttempts = (fitMap?.totalAttemptsCount || 0) > 0;
  const recommendedRoleId = fitMap?.recommendedRoleId || 'frontend-developer';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in duration-500 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Step 3 of 7 • Multi-Factor Career Fit Map
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
            Your Evidence-Based Career Fit
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Computed deterministically from Accuracy (40%), Speed (20%), Hint Independence (20%), and Intrinsic Enjoyment (20%).
          </p>
        </div>

        <button
          onClick={() => onTryTrack(topTrack)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs shrink-0"
        >
          <RefreshCw className="w-4 h-4 text-blue-600" />
          <span>Retake or Add Trials</span>
        </button>
      </div>

      {/* Hero Recommendation Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg shadow-blue-600/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full border border-white/25">
            <Trophy className="w-3.5 h-3.5" />
            <span>{hasAttempts ? 'Highest Validated Affinity' : 'Selected Focus Track'}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight flex flex-wrap items-center gap-3">
            <span>{TRACK_TITLES[topTrack] || topTrack}</span>
            {hasAttempts && (
              <span className="text-sm font-bold bg-white text-blue-700 px-3.5 py-1 rounded-full">
                {topScore}% Fit Score
              </span>
            )}
          </h2>
          <p className="text-sm sm:text-base text-blue-50 leading-relaxed">
            {fitMap?.explanation?.summary}
          </p>
          {fitMap?.explanation?.keyAdvice && (
            <p className="text-xs sm:text-sm text-blue-100/90 pt-1">
              <strong>Next Step Advice:</strong> {fitMap.explanation.keyAdvice}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 w-full sm:w-auto">
          {hasAttempts ? (
            <button
              onClick={() => onProceedToGap(recommendedRoleId, topTrack)}
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-md transition-transform hover:-translate-y-0.5"
            >
              <span>Analyze {TRACK_TITLES[topTrack] || topTrack} Gaps</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => onTryTrack(topTrack)}
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-md"
            >
              <Play className="w-4 h-4 fill-blue-700" />
              <span>Take {TRACK_TITLES[topTrack]} Trials Now</span>
            </button>
          )}
        </div>
      </div>

      {/* Early Signal Transparency Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Early Signal Calibration: </strong>
          <span>{fitMap?.disclaimer}</span>
        </div>
      </div>

      {/* 3 Career Track Breakdown Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <span>Track-by-Track Telemetry Comparison</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fitMap?.trackResults?.map(tr => {
            const isTop = tr.track === topTrack && tr.hasCompletedTrials;
            return (
              <div
                key={tr.track}
                className={`bg-white rounded-2xl p-6 border flex flex-col justify-between space-y-6 transition-all ${
                  isTop
                    ? 'border-blue-600 ring-2 ring-blue-500/15 shadow-sm'
                    : 'border-slate-200/90 shadow-2xs'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between border-b border-slate-100 pb-3.5">
                    <div>
                      <h4 className="font-bold text-base text-slate-900">
                        {TRACK_TITLES[tr.track] || tr.track}
                      </h4>
                      <span className="text-xs text-slate-500 font-medium">
                        {tr.hasCompletedTrials
                          ? `${tr.trialsCount} trial${tr.trialsCount > 1 ? 's' : ''} completed`
                          : 'Not attempted yet'}
                      </span>
                    </div>
                    {tr.hasCompletedTrials ? (
                      <div className="text-2xl font-extrabold text-blue-600">
                        {tr.compositeFitScore}%
                      </div>
                    ) : (
                      <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
                        Untested
                      </span>
                    )}
                  </div>

                  {tr.hasCompletedTrials ? (
                    <FitFactorBars factors={tr.factorBreakdown} />
                  ) : (
                    <div className="bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200 text-xs text-slate-600 space-y-2">
                      <p className="leading-relaxed">
                        You haven’t taken the 2 hands-on <strong>{TRACK_TITLES[tr.track]}</strong> mini-trials yet. Take them anytime to compare your fit side-by-side!
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  {tr.hasCompletedTrials ? (
                    <button
                      onClick={() => onProceedToGap(tr.recommendedRoleId, tr.track)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>Analyze {tr.track} Skill Gaps</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onTryTrack(tr.track)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Try 2 {tr.track} Trials</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
