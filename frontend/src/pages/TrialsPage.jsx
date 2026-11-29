import React, { useState, useEffect } from 'react';
import {
  Clock,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Play,
  ArrowRight,
  Sparkles,
  Loader2,
  Terminal,
  RotateCcw,
  Smile,
  Meh,
  Frown,
  Code2,
  Check
} from 'lucide-react';
import { api } from '../lib/api';

export default function TrialsPage({ onCompleteAllTrials }) {
  const [trials, setTrials] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Trial interactive state
  const [selectedOption, setSelectedOption] = useState('');
  const [codeAnswer, setCodeAnswer] = useState('');
  const [isMcqMode, setIsMcqMode] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [energyRating, setEnergyRating] = useState('fun');

  // Submission & evaluation state
  const [submitting, setSubmitting] = useState(false);
  const [trialResult, setTrialResult] = useState(null);

  useEffect(() => {
    loadTrials();
  }, []);

  // Timer tick
  useEffect(() => {
    if (trialResult) return;
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [trialResult]);

  const loadTrials = async () => {
    setLoading(true);
    try {
      const res = await api.getTrials();
      if (res.success && res.trials) {
        setTrials(res.trials);
        if (res.trials.length > 0) {
          initTrialState(res.trials[0]);
        }
      }
    } catch (e) {
      console.error('Failed to load trials:', e);
    } finally {
      setLoading(false);
    }
  };

  const initTrialState = (trial) => {
    setSelectedOption('');
    setCodeAnswer(trial.starterCode || '');
    setIsMcqMode(trial.type === 'reasoning');
    setHintsRevealed(0);
    setTimeSpent(0);
    setEnergyRating('fun');
    setTrialResult(null);
  };

  const handleRevealHint = () => {
    if (hintsRevealed < 3) {
      setHintsRevealed(prev => prev + 1);
    }
  };

  const handleSubmit = async () => {
    const currentTrial = trials[currentIndex];
    if (!currentTrial || submitting) return;

    setSubmitting(true);
    try {
      const payload = {
        trialId: currentTrial.id,
        answer: isMcqMode ? selectedOption : codeAnswer,
        isMcqFallback: isMcqMode && currentTrial.type === 'coding',
        hintsUsed: hintsRevealed,
        timeSpentSec: timeSpent,
        energyRating
      };

      const res = await api.submitTrial(payload);
      if (res.needsFallback) {
        setIsMcqMode(true);
        setTrialResult({
          fallbackNotice: true,
          error: res.error
        });
      } else {
        setTrialResult(res);
      }
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < trials.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      initTrialState(trials[nextIdx]);
    } else {
      onCompleteAllTrials();
    }
  };

  if (loading) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading hands-on diagnostic trials...</p>
      </div>
    );
  }

  const currentTrial = trials[currentIndex];
  if (!currentTrial) return null;

  const isLast = currentIndex === trials.length - 1;
  const isCoding = currentTrial.type === 'coding' && !isMcqMode;

  // Validation check: cannot submit blank answer
  const canSubmit = isMcqMode
    ? Boolean(selectedOption)
    : Boolean(codeAnswer && codeAnswer.trim());

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 px-4 animate-in fade-in duration-300 space-y-6">
      {/* Top Progress & Telemetry Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
              {currentTrial.careerTitle}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Task {currentIndex + 1} of {trials.length}
            </span>
          </div>
          <h2 className="text-base font-bold text-slate-900">
            {currentTrial.title}
          </h2>
        </div>

        {/* Live Timer & Telemetry */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 text-xs font-mono font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>{Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            Difficulty Elo: <strong className="text-slate-900">{currentTrial.baseElo || 1000}</strong>
          </div>
        </div>
      </div>

      {/* Main Trial Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-6">
        {/* Scenario */}
        <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5 text-blue-600" />
            <span>Workplace Context & Scenario</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-mono whitespace-pre-wrap">
            {currentTrial.scenario}
          </p>
        </div>

        {/* Task Question / Instructions */}
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {currentTrial.question || currentTrial.instructions}
          </h3>
          {currentTrial.targetSkill && (
            <span className="text-[11px] text-slate-500 font-medium">
              Testing Core Competency: <strong className="text-blue-600 font-semibold">{currentTrial.targetSkill}</strong>
            </span>
          )}
        </div>

        {/* Reasoning / MCQ Options */}
        {!isCoding ? (
          <div className="space-y-2.5">
            {(isMcqMode && currentTrial.type === 'coding'
              ? currentTrial.mcqFallback?.options
              : currentTrial.options
            )?.map((opt) => {
              const selected = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(trialResult)}
                  onClick={() => setSelectedOption(opt.id)}
                  className={`w-full text-left p-4 rounded-2xl text-xs sm:text-sm font-medium border transition-all flex items-start gap-3.5 ${
                    selected
                      ? 'bg-blue-50/80 border-blue-600 text-blue-950 shadow-xs ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                    selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 border border-slate-300'
                  }`}>
                    {opt.id}
                  </span>
                  <span className="leading-relaxed pt-0.5">{opt.text}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Python Coding Sandbox */
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-blue-600" />
                Python Implementation:
              </span>
              <button
                type="button"
                onClick={() => setIsMcqMode(true)}
                className="text-blue-600 hover:underline text-[11px] font-semibold"
              >
                Switch to multiple choice option
              </button>
            </div>
            <textarea
              disabled={Boolean(trialResult)}
              rows={8}
              value={codeAnswer}
              onChange={(e) => setCodeAnswer(e.target.value)}
              className="w-full font-mono text-xs p-4 bg-slate-900 text-emerald-400 rounded-2xl border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none leading-relaxed"
            />
          </div>
        )}

        {/* 3 Progressive Hints Section */}
        <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>Diagnostic Hints ({hintsRevealed}/3 Unlocked)</span>
            </div>
            {hintsRevealed < 3 && !trialResult && (
              <button
                type="button"
                onClick={handleRevealHint}
                className="text-[11px] font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg transition-colors border border-amber-300/60 shadow-2xs"
              >
                Reveal Hint {hintsRevealed + 1}
              </button>
            )}
          </div>

          {hintsRevealed > 0 && (
            <div className="space-y-2 text-xs text-amber-950 leading-relaxed pt-1">
              {currentTrial.hints?.slice(0, hintsRevealed).map((hint, hIdx) => (
                <div key={hIdx} className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-amber-200/50">
                  <span className="font-bold text-[10px] bg-amber-200 text-amber-900 rounded px-1.5 py-0.2 mt-0.5 shrink-0">
                    H{hIdx + 1}
                  </span>
                  <span>{hint}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Energy & Enjoyment Rating */}
        {!trialResult && (
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">
              How did solving this type of problem feel to you?
            </span>
            <div className="flex items-center gap-2">
              {[
                { key: 'fun', label: 'Fun 😊', color: 'border-emerald-400 bg-emerald-50 text-emerald-800' },
                { key: 'okay', label: 'Okay 😐', color: 'border-blue-400 bg-blue-50 text-blue-800' },
                { key: 'draining', label: 'Draining 😫', color: 'border-rose-400 bg-rose-50 text-rose-800' }
              ].map(item => {
                const active = energyRating === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setEnergyRating(item.key)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs border ${
                      active
                        ? `${item.color} shadow-xs scale-105`
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Feedback Banner upon submission */}
        {trialResult && (
          <div className={`rounded-2xl p-4 sm:p-5 border space-y-3 animate-in fade-in duration-300 ${
            trialResult.isCorrect
              ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
              : 'bg-rose-50/90 border-rose-300 text-rose-950'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {trialResult.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span className="font-black text-sm">
                  {trialResult.isCorrect ? 'Correct! Aptitude Validated' : 'Diagnostic Complete: Gap Identified'}
                </span>
              </div>
              <span className="text-xs font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                Updated Elo: {trialResult.newElo || 1032}
              </span>
            </div>

            {/* Misconception Tag */}
            {trialResult.misconceptionTag && (
              <div className="text-xs bg-white p-3 rounded-xl border border-rose-200">
                <strong className="text-rose-700 font-bold">Diagnosed Misconception: </strong>
                <span className="text-slate-800">{trialResult.misconceptionTag}</span>
              </div>
            )}

            <p className="text-xs leading-relaxed text-slate-700">
              {trialResult.explanation}
            </p>

            {/* Test Results for coding */}
            {trialResult.testResults && trialResult.testResults.length > 0 && (
              <div className="text-[11px] font-mono space-y-1 pt-1 bg-white p-3 rounded-xl border border-slate-200">
                {trialResult.testResults.map((tr, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    {tr.passed ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    <span>Test Case #{idx + 1}: {tr.passed ? 'PASSED' : `FAILED (Expected ${tr.expected})`}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => initTrialState(currentTrial)}
            className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Attempt</span>
          </button>

          {!trialResult ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !canSubmit}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-2xl shadow-md shadow-blue-500/20 transition-all hover:scale-[1.01]"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
              <span>Validate Solution</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02]"
            >
              <span>{isLast ? 'Reveal Career Fit Map' : 'Next Trial'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
