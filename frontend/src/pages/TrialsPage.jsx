import React, { useState, useEffect } from 'react';
import {
  Clock,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Play,
  ArrowRight,
  Loader2,
  Terminal,
  RotateCcw,
  Code2,
  Check,
  Globe,
  Database,
  Cpu,
  AlertCircle,
  Trophy
} from 'lucide-react';
import { api } from '../lib/api';

const TRACK_ICONS = {
  Web: Globe,
  Data: Database,
  'AI/ML': Cpu
};

const TRACK_LABELS = {
  Web: 'Web Development',
  Data: 'Data Analytics',
  'AI/ML': 'AI & Machine Learning'
};

export default function TrialsPage({ preferredTrack = 'Explore', onCompleteAllTrials }) {
  const [allTrials, setAllTrials] = useState([]);
  const [scopeMode, setScopeMode] = useState(
    preferredTrack && preferredTrack !== 'Explore' ? 'focused' : 'all'
  );
  const [activeTrackFilter, setActiveTrackFilter] = useState(
    preferredTrack && preferredTrack !== 'Explore' ? preferredTrack : 'Web'
  );
  const [currentTrialId, setCurrentTrialId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive attempt state
  const [selectedOption, setSelectedOption] = useState('');
  const [codeAnswer, setCodeAnswer] = useState('');
  const [isMcqMode, setIsMcqMode] = useState(false);
  const [fallbackBanner, setFallbackBanner] = useState('');
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [energyRating, setEnergyRating] = useState('fun');

  // Evaluation state
  const [submitting, setSubmitting] = useState(false);
  const [trialResult, setTrialResult] = useState(null);
  const [completedMap, setCompletedMap] = useState({});

  useEffect(() => {
    loadTrials();
  }, [preferredTrack]);

  useEffect(() => {
    if (trialResult) return;
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [trialResult, currentTrialId]);

  const loadTrials = async () => {
    setLoading(true);
    try {
      const res = await api.getTrials(preferredTrack);
      if (res.success && res.trials && res.trials.length > 0) {
        const isFocused = preferredTrack && preferredTrack !== 'Explore';
        const priority = preferredTrack === 'Data'
          ? ['Data', 'Web', 'AI/ML']
          : preferredTrack === 'AI/ML'
          ? ['AI/ML', 'Data', 'Web']
          : ['Web', 'Data', 'AI/ML'];
        const sortedTrials = [...res.trials].sort((a, b) => {
          const rA = priority.indexOf(a.careerTrack);
          const rB = priority.indexOf(b.careerTrack);
          if (rA !== rB) return rA - rB;
          return (a.trialNumber || 1) - (b.trialNumber || 1);
        });
        setAllTrials(sortedTrials);

        const initialCompleted = {};
        sortedTrials.forEach(t => {
          if (t.completedAttempt) {
            initialCompleted[t.id] = t.completedAttempt;
          }
        });
        setCompletedMap(initialCompleted);

        setScopeMode(isFocused ? 'focused' : 'all');
        const initialTrack = isFocused ? preferredTrack : sortedTrials[0].careerTrack;
        setActiveTrackFilter(initialTrack);

        const firstTrial = sortedTrials.find(t => t.careerTrack === initialTrack) || sortedTrials[0];
        selectTrial(firstTrial);
      }
    } catch (e) {
      console.error('Failed to load trials:', e);
    } finally {
      setLoading(false);
    }
  };

  const selectTrial = (trial) => {
    if (!trial) return;
    setCurrentTrialId(trial.id);
    setActiveTrackFilter(trial.careerTrack);
    setSelectedOption('');
    setCodeAnswer(trial.starterCode || '');
    setIsMcqMode(trial.type === 'reasoning');
    setFallbackBanner('');
    setHintsRevealed(0);
    setTimeSpent(0);
    setEnergyRating('fun');
    setTrialResult(null);
  };

  const visibleTrials = scopeMode === 'focused'
    ? allTrials.filter(t => t.careerTrack === activeTrackFilter)
    : allTrials;

  const currentTrial = allTrials.find(t => t.id === currentTrialId) || visibleTrials[0] || allTrials[0];

  const handleTrackSwitch = (trackKey) => {
    setActiveTrackFilter(trackKey);
    const firstInTrack = allTrials.find(t => t.careerTrack === trackKey);
    if (firstInTrack) {
      selectTrial(firstInTrack);
    }
  };

  const handleRevealHint = () => {
    if (hintsRevealed < 3) {
      setHintsRevealed(prev => prev + 1);
    }
  };

  const handleSubmit = async () => {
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
        // Switch cleanly to MCQ fallback WITHOUT locking the UI!
        setIsMcqMode(true);
        setSelectedOption('');
        setFallbackBanner(res.error || 'Switched to diagnostic multiple-choice mode.');
        setTrialResult(null);
      } else {
        setFallbackBanner('');
        setTrialResult(res);
        setCompletedMap(prev => ({
          ...prev,
          [currentTrial.id]: {
            isCorrect: res.isCorrect,
            energyRating
          }
        }));
      }
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    const idxInScope = visibleTrials.findIndex(t => t.id === currentTrial?.id);
    if (idxInScope !== -1 && idxInScope < visibleTrials.length - 1) {
      selectTrial(visibleTrials[idxInScope + 1]);
    } else {
      onCompleteAllTrials();
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 font-medium">Preparing CareerLab diagnostic workspace...</p>
      </div>
    );
  }

  if (!currentTrial) return null;

  const idxInScope = visibleTrials.findIndex(t => t.id === currentTrial.id);
  const isLastInScope = idxInScope === visibleTrials.length - 1;
  const isCoding = currentTrial.type === 'coding' && !isMcqMode;
  const codingLang = (currentTrial.language || 'python').toLowerCase();
  const totalCompletedCount = Object.keys(completedMap).length;

  const canSubmit = isMcqMode
    ? Boolean(selectedOption)
    : Boolean(codeAnswer && codeAnswer.trim());

  // Unique ordered tracks from backend response
  const orderedTracks = Array.from(new Set(allTrials.map(t => t.careerTrack)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300 space-y-6">
      {/* Studio Top Bar: Track Tabs + Scope Switcher + Finish Action */}
      <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white/90 shadow-md shadow-indigo-950/5 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Track Selector Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {orderedTracks.map(trackKey => {
              const Icon = TRACK_ICONS[trackKey] || Cpu;
              const trackTrials = allTrials.filter(t => t.careerTrack === trackKey);
              const doneInTrack = trackTrials.filter(t => completedMap[t.id]).length;
              const isActiveTrack = currentTrial.careerTrack === trackKey;
              const activeGrad =
                trackKey === 'Web'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20'
                  : trackKey === 'Data'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                  : 'bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white border-indigo-600 shadow-sm shadow-fuchsia-600/20';

              return (
                <button
                  key={trackKey}
                  type="button"
                  onClick={() => handleTrackSwitch(trackKey)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                    isActiveTrack
                      ? activeGrad
                      : 'bg-white/90 hover:bg-indigo-50/70 text-slate-700 border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{TRACK_LABELS[trackKey] || trackKey}</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono ${
                    isActiveTrack
                      ? 'bg-black/20 text-white'
                      : doneInTrack === trackTrials.length && doneInTrack > 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {doneInTrack}/{trackTrials.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Mode Toggle + Early Finish */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setScopeMode('focused')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  scopeMode === 'focused'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Focused Track (2)
              </button>
              <button
                type="button"
                onClick={() => setScopeMode('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  scopeMode === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Compare All 3 (6)
              </button>
            </div>

            {totalCompletedCount > 0 && (
              <button
                type="button"
                onClick={onCompleteAllTrials}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>View Fit Map ({totalCompletedCount} done)</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-bar: Individual Trial Pills in Current Scope + Timer */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {visibleTrials.map((tr, idx) => {
              const isCurrent = tr.id === currentTrial.id;
              const done = completedMap[tr.id];
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => selectTrial(tr)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : done
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {done ? (
                    done.isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    )
                  ) : null}
                  <span>
                    {idx + 1}. {tr.careerTrack}: {tr.type === 'coding' ? 'Code Lab' : 'Diagnostic'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>{Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}</span>
            </div>
            <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
              Base Elo: <strong className="text-slate-900">{currentTrial.baseElo || 1000}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split-Pane Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Scenario, Specification & Progressive Hints (5 cols) */}
        <div className="lg:col-span-5 bg-white/88 backdrop-blur-xl rounded-3xl border border-white/90 shadow-md shadow-indigo-950/5 p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-100 to-fuchsia-100 text-indigo-800 border border-indigo-200">
                {currentTrial.careerTitle}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                • Skill: <strong className="text-slate-900">{currentTrial.targetSkill}</strong>
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {currentTrial.title}
            </h1>
          </div>

          {/* Workplace Scenario */}
          <div className="bg-gradient-to-br from-indigo-50/75 via-sky-50/55 to-white rounded-2xl p-4 border border-indigo-200/70 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 uppercase tracking-wider">
              <Terminal className="w-3.5 h-3.5 text-indigo-600" />
              <span>Workplace Scenario</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-mono whitespace-pre-wrap">
              {currentTrial.scenario}
            </p>
          </div>

          {/* Task Prompt */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Objective
            </h3>
            <p className="text-sm font-semibold text-slate-900 leading-relaxed">
              {isMcqMode && currentTrial.type === 'coding'
                ? currentTrial.mcqFallback?.question
                : (currentTrial.question || currentTrial.instructions)}
            </p>
          </div>

          {/* Sample Tests Preview for Coding */}
          {isCoding && currentTrial.sampleTests && currentTrial.sampleTests.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sample Test Cases
              </h4>
              <div className="bg-slate-900 text-slate-200 rounded-xl p-3.5 font-mono text-xs space-y-1.5">
                {currentTrial.sampleTests.map((st, idx) => (
                  <div key={idx} className="truncate">
                    <span className="text-blue-400">{st.call}</span>
                    <span className="text-slate-500"> → </span>
                    <span className="text-emerald-400">{st.expected}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3 Progressive Hints */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>Progressive Hints ({hintsRevealed}/3)</span>
              </div>
              {hintsRevealed < 3 && !trialResult && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg border border-amber-300/70 transition-colors"
                >
                  Unlock Hint {hintsRevealed + 1}
                </button>
              )}
            </div>

            {hintsRevealed === 0 ? (
              <p className="text-xs text-amber-800/80">
                Solving with 0 hints maximizes your Hint Independence factor score. Unlock a nudge anytime if stuck.
              </p>
            ) : (
              <div className="space-y-2 text-xs text-amber-950 leading-relaxed">
                {currentTrial.hints?.slice(0, hintsRevealed).map((hint, hIdx) => (
                  <div key={hIdx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-amber-200/70">
                    <span className="font-bold text-[10px] bg-amber-200 text-amber-900 rounded px-1.5 py-0.5 shrink-0">
                      H{hIdx + 1}
                    </span>
                    <span>{hint}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Interactive Workspace, Sentiment & Evaluation Output (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-5">
          {fallbackBanner && (
            <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>{fallbackBanner} Select the best option below and click Validate Solution.</span>
            </div>
          )}

          {!isCoding ? (
            /* Diagnostic Multiple-Choice Workspace */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select Your Diagnostic Answer
                </span>
                {currentTrial.type === 'coding' && (
                  <button
                    type="button"
                    disabled={Boolean(trialResult)}
                    onClick={() => {
                      setIsMcqMode(false);
                      setFallbackBanner('');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Switch back to Code Editor
                  </button>
                )}
              </div>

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
                      className={`w-full text-left p-4 rounded-xl text-sm font-medium border-2 transition-all flex items-start gap-3.5 ${
                        selected
                          ? 'bg-blue-50/70 border-blue-600 text-slate-900 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                        selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {opt.id}
                      </span>
                      <span className="leading-relaxed">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Isolated Code Sandbox Editor */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {codingLang === 'javascript'
                      ? 'solution.js • Isolated Node.js VM Sandbox'
                      : 'solution.py • Isolated Python 3 Sandbox'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={Boolean(trialResult)}
                  onClick={() => setIsMcqMode(true)}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Prefer Multiple-Choice Mode?
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>{codingLang === 'javascript' ? 'JavaScript (ES2023)' : 'Python 3 (Isolated -I)'}</span>
                  <span>Timeout: 3.0s • Network/FS Blocked</span>
                </div>
                <textarea
                  disabled={Boolean(trialResult)}
                  rows={11}
                  spellCheck={false}
                  value={codeAnswer}
                  onChange={(e) => setCodeAnswer(e.target.value)}
                  className="w-full font-mono text-xs sm:text-sm p-4 bg-slate-950 text-emerald-300 focus:outline-none leading-relaxed resize-y"
                />
              </div>
            </div>
          )}

          {/* Intrinsic Energy & Sentiment Selector */}
          {!trialResult && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-800">How does this kind of work feel?</div>
                <div className="text-xs text-slate-500">Accounts for 20% of your Career Fit Map</div>
              </div>
              <div className="flex items-center gap-2">
                {[
                  { key: 'fun', label: 'Energizing 😊', activeCls: 'border-emerald-500 bg-emerald-50 text-emerald-900' },
                  { key: 'okay', label: 'Okay 😐', activeCls: 'border-blue-500 bg-blue-50 text-blue-900' },
                  { key: 'draining', label: 'Draining 😫', activeCls: 'border-rose-500 bg-rose-50 text-rose-900' }
                ].map(item => {
                  const active = energyRating === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setEnergyRating(item.key)}
                      className={`px-3.5 py-2 rounded-xl font-bold transition-all text-xs border-2 ${
                        active
                          ? item.activeCls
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

          {/* Evaluation Result Console */}
          {trialResult && (
            <div className={`rounded-xl p-5 border space-y-3 animate-in fade-in duration-300 ${
              trialResult.isCorrect
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                : 'bg-rose-50/80 border-rose-300 text-rose-950'
            }`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {trialResult.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span className="font-bold text-base">
                    {trialResult.isCorrect ? 'Passed! Competency Verified' : 'Diagnostic Recorded: Misconception Tagged'}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold bg-white px-2.5 py-1 rounded-md border border-slate-200 text-slate-800">
                  Adaptive Elo: {trialResult.newElo}
                </span>
              </div>

              {trialResult.misconceptionTag && (
                <div className="text-xs sm:text-sm bg-white p-3.5 rounded-lg border border-rose-200">
                  <strong className="text-rose-700 font-bold">Diagnosed Gap: </strong>
                  <span className="text-slate-800">{trialResult.misconceptionTag}</span>
                </div>
              )}

              <p className="text-sm leading-relaxed text-slate-700">
                {trialResult.explanation}
              </p>

              {trialResult.testResults && trialResult.testResults.length > 0 && (
                <div className="text-xs font-mono space-y-1.5 bg-slate-950 text-slate-200 p-3.5 rounded-lg">
                  {trialResult.testResults.map((tr, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      {tr.passed ? (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className={tr.passed ? 'text-emerald-300' : 'text-rose-300'}>
                          Test #{idx + 1}: {tr.passed ? 'PASSED' : 'FAILED'}
                        </span>
                        {!tr.passed && (
                          <span className="text-slate-400 ml-2">
                            (Expected {tr.expected}, got {tr.error || tr.actual})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => selectTrial(currentTrial)}
              className="text-xs sm:text-sm text-slate-500 hover:text-slate-900 font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Task</span>
            </button>

            {!trialResult ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !canSubmit}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
                <span>{isCoding ? 'Run Sandbox Tests & Validate' : 'Validate Answer'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                {scopeMode === 'focused' && isLastInScope && totalCompletedCount < allTrials.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setScopeMode('all');
                      const nextUntried = allTrials.find(t => !completedMap[t.id] && t.id !== currentTrial.id);
                      if (nextUntried) selectTrial(nextUntried);
                    }}
                    className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm transition-colors"
                  >
                    Try Other Tracks Too
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md shadow-blue-600/20 transition-all"
                >
                  <span>
                    {isLastInScope
                      ? `Reveal ${scopeMode === 'focused' ? TRACK_LABELS[currentTrial.careerTrack] : 'Career'} Fit Map`
                      : 'Next Trial'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
