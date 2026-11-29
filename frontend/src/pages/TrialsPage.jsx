import React, { useState, useEffect } from 'react';
import {
  Clock,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Play,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Loader2,
  RefreshCw,
  Terminal,
  Zap,
  Smile,
  Meh,
  Frown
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
        <p className="text-xs text-slate-500 font-medium">Loading CareerLab diagnostic trials...</p>
      </div>
    );
  }

  const currentTrial = trials[currentIndex];
  if (!currentTrial) return null;

  const isLast = currentIndex === trials.length - 1;
  const isCoding = currentTrial.type === 'coding' && !isMcqMode;

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 animate-in fade-in duration-300 space-y-6">
      {/* Stepper Progress Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {currentTrial.careerTitle}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Trial {currentIndex + 1} of {trials.length}
            </span>
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1">
            {currentTrial.title}
          </h2>
        </div>

        {/* Live Timer & Difficulty */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>{Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="text-[11px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            Elo: {currentTrial.baseElo || 1000}
          </div>
        </div>
      </div>

      {/* Main Trial Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        {/* Scenario */}
        <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800/80 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5 text-blue-600" />
            <span>Real-World Workplace Scenario</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono whitespace-pre-wrap">
            {currentTrial.scenario}
          </p>
        </div>

        {/* Instructions / Question */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            {currentTrial.question || currentTrial.instructions}
          </h3>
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
                  disabled={Boolean(trialResult)}
                  onClick={() => setSelectedOption(opt.id)}
                  className={`w-full text-left p-3.5 rounded-2xl text-xs font-medium border transition-all flex items-start gap-3 ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-900 dark:text-blue-100 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${
                    selected ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {opt.id}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Coding Sandbox Area */
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Python Implementation:
              </span>
              <button
                onClick={() => setIsMcqMode(true)}
                className="text-blue-600 dark:text-blue-400 hover:underline text-[11px]"
              >
                Switch to multiple choice option
              </button>
            </div>
            <textarea
              disabled={Boolean(trialResult)}
              rows={8}
              value={codeAnswer}
              onChange={(e) => setCodeAnswer(e.target.value)}
              className="w-full font-mono text-xs p-3.5 bg-slate-950 text-emerald-400 rounded-2xl border border-slate-800 focus:ring-2 focus:ring-blue-500 outline-none leading-relaxed"
            />
          </div>
        )}

        {/* 3 Progressive Hints Drawer */}
        <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>Diagnostic Hints ({hintsRevealed}/3 Revealed)</span>
            </div>
            {hintsRevealed < 3 && !trialResult && (
              <button
                onClick={handleRevealHint}
                className="text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/40 hover:bg-amber-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                Reveal Hint {hintsRevealed + 1}
              </button>
            )}
          </div>

          {hintsRevealed > 0 && (
            <div className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200/90 leading-relaxed">
              {currentTrial.hints?.slice(0, hintsRevealed).map((hint, hIdx) => (
                <div key={hIdx} className="flex items-start gap-2">
                  <span className="font-bold text-[10px] bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 rounded px-1.5 py-0.2 mt-0.5">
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
          <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              How does working on this type of task feel to you?
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { key: 'fun', label: 'Fun', icon: Smile, color: 'text-emerald-500' },
                { key: 'okay', label: 'Okay', icon: Meh, color: 'text-blue-500' },
                { key: 'draining', label: 'Draining', icon: Frown, color: 'text-rose-500' }
              ].map(item => {
                const active = energyRating === item.key;
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setEnergyRating(item.key)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-semibold transition-all ${
                      active
                        ? 'bg-white dark:bg-slate-900 shadow-sm border border-slate-300 dark:border-slate-600 scale-105'
                        : 'text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Submission Result / Feedback Banner */}
        {trialResult && (
          <div className={`rounded-2xl p-4 border space-y-3 animate-in fade-in duration-300 ${
            trialResult.isCorrect
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {trialResult.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                )}
                <span className="font-bold text-sm">
                  {trialResult.isCorrect ? 'Correct! Aptitude Validated' : 'Diagnostic Complete: Gap Tagged'}
                </span>
              </div>
              <span className="text-xs font-mono font-bold">
                Updated Elo: {trialResult.newElo || 1032}
              </span>
            </div>

            {/* Misconception Tag */}
            {trialResult.misconceptionTag && (
              <div className="text-xs bg-white/70 dark:bg-black/30 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900">
                <strong className="text-rose-700 dark:text-rose-300">Diagnosed Misconception: </strong>
                <span>{trialResult.misconceptionTag}</span>
              </div>
            )}

            <p className="text-xs leading-relaxed opacity-90">
              {trialResult.explanation}
            </p>

            {/* Test Cases Results for coding */}
            {trialResult.testResults && trialResult.testResults.length > 0 && (
              <div className="text-[11px] font-mono space-y-1 pt-1">
                {trialResult.testResults.map((tr, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    {tr.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                    <span>Test Case #{idx + 1}: {tr.passed ? 'PASSED' : `FAILED (Expected ${tr.expected})`}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Primary Action Button */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          {!trialResult ? (
            <button
              onClick={handleSubmit}
              disabled={submitting || (!selectedOption && !codeAnswer.trim())}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-sm px-6 py-2.5 rounded-2xl shadow-md transition-all"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
              <span>Validate Solution</span>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-6 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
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
