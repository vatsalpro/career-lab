const fs = require('fs');
const { db } = require('../config/db');
const { resolveDataPath } = require('../config/dataPaths');
const { executeCodeSafely, updateEloRating, diagnoseMisconception } = require('../services/trialRunner.service');
const { computeStudentSkillModel } = require('../services/skillModel.service');
const { computeCareerFitMap } = require('../services/fitMap.service');

const TRIALS_FILE = resolveDataPath('trials.json');

function loadTrials() {
  try {
    if (fs.existsSync(TRIALS_FILE)) {
      return JSON.parse(fs.readFileSync(TRIALS_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Failed to load trials.json:', e);
  }
  return [];
}

function getTrackPriorityOrder(primaryTrack) {
  if (primaryTrack === 'Web') return ['Web', 'Data', 'AI/ML'];
  if (primaryTrack === 'Data') return ['Data', 'Web', 'AI/ML'];
  if (primaryTrack === 'AI/ML') return ['AI/ML', 'Data', 'Web'];
  return ['Web', 'Data', 'AI/ML'];
}

function sanitizeTrial(t, attemptMap) {
  const clone = { ...t };
  if (clone.options) {
    clone.options = clone.options.map(opt => ({ id: opt.id, text: opt.text }));
  }
  if (clone.mcqFallback && clone.mcqFallback.options) {
    clone.mcqFallback = {
      ...clone.mcqFallback,
      options: clone.mcqFallback.options.map(opt => ({ id: opt.id, text: opt.text }))
    };
  }
  if (clone.testCases) {
    // Expose sample inputs/calls safely without internal grading logic
    clone.sampleTests = clone.testCases.slice(0, 2).map(tc => ({
      call: tc.call,
      expected: tc.expected
    }));
  }
  delete clone.misconceptions;
  delete clone.testCases;

  const prev = attemptMap ? attemptMap.get(t.id) : null;
  clone.completedAttempt = prev ? {
    isCorrect: prev.isCorrect,
    energyRating: prev.energyRating,
    hintsUsed: prev.hintsUsed,
    timeSpentSec: prev.timeSpentSec
  } : null;

  return clone;
}

exports.getAllTrials = (req, res) => {
  const userId = req.user ? req.user.userId : 'demo_student_01';
  const profile = db.findOne('profiles', { userId }) || {};
  const attempts = db.find('trialAttempts', { userId }) || [];
  const attemptMap = new Map(attempts.map(a => [a.trialId, a]));

  const requestedTrack = req.query.preferredTrack || profile.preferredTrack || 'Explore';
  const firstTrack = (requestedTrack && requestedTrack !== 'Explore')
    ? requestedTrack
    : (profile.firstTrackOrder || 'AI/ML');

  const trackOrder = getTrackPriorityOrder(firstTrack);
  const trials = loadTrials();

  const sorted = [...trials].sort((a, b) => {
    const rankA = trackOrder.indexOf(a.careerTrack);
    const rankB = trackOrder.indexOf(b.careerTrack);
    if (rankA !== rankB) return rankA - rankB;
    return (a.trialNumber || 1) - (b.trialNumber || 1);
  });

  const sanitized = sorted.map(t => sanitizeTrial(t, attemptMap));

  return res.json({
    success: true,
    preferredTrack: requestedTrack,
    firstTrack,
    recommendedMode: (requestedTrack && requestedTrack !== 'Explore') ? 'focused' : 'explore',
    trials: sanitized
  });
};

exports.getTrialById = (req, res) => {
  const { id } = req.params;
  const trials = loadTrials();
  const trial = trials.find(t => t.id === id);
  if (!trial) {
    return res.status(404).json({ success: false, message: 'Trial not found' });
  }

  return res.json({ success: true, trial: sanitizeTrial(trial, null) });
};

exports.submitTrial = async (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const {
      trialId,
      answer,
      isMcqFallback,
      hintsUsed = 0,
      timeSpentSec = 45,
      energyRating = 'fun'
    } = req.body;

    const trials = loadTrials();
    const trial = trials.find(t => t.id === trialId);
    if (!trial) {
      return res.status(404).json({ success: false, message: 'Trial not found' });
    }

    let isCorrect = false;
    let testResults = [];
    let executionError = null;

    // 1. Grade the submission strictly in code
    if (trial.type === 'reasoning' || isMcqFallback) {
      const options = isMcqFallback ? trial.mcqFallback?.options : trial.options;
      const correctOption = (options || []).find(o => o.isCorrect);
      isCorrect = Boolean(correctOption && correctOption.id === answer);
    } else if (trial.type === 'coding') {
      const codeExec = await executeCodeSafely(trial.language || 'python', answer, trial.testCases, 3500);
      if (codeExec.needsFallback) {
        return res.json({
          success: false,
          needsFallback: true,
          error: codeExec.error,
          mcqFallback: trial.mcqFallback ? {
            question: trial.mcqFallback.question,
            options: trial.mcqFallback.options.map(o => ({ id: o.id, text: o.text }))
          } : null
        });
      }
      isCorrect = Boolean(codeExec.passed);
      testResults = codeExec.testResults || [];
      executionError = codeExec.error || null;
    }

    // 2. Elo Difficulty Rating Update
    const previousAttempts = db.find('trialAttempts', { userId }) || [];
    const lastAttempt = previousAttempts.length > 0 ? previousAttempts[previousAttempts.length - 1] : null;
    const currentElo = lastAttempt?.newElo || 1000;
    const newElo = updateEloRating(currentElo, trial.baseElo || 1000, isCorrect ? 1.0 : 0.0);

    // 3. Diagnose Misconception
    const diagnosis = await diagnoseMisconception(trial, answer, isCorrect, testResults, executionError);

    // 4. Upsert Attempt Record per (userId, trialId) so retakes update cleanly
    const attemptRecord = {
      userId,
      trialId: trial.id,
      trialTitle: trial.title,
      careerTrack: trial.careerTrack,
      careerTitle: trial.careerTitle,
      trialNumber: trial.trialNumber,
      targetSkill: trial.targetSkill,
      isCorrect,
      hintsUsed: Math.min(3, Math.max(0, Number(hintsUsed) || 0)),
      timeSpentSec: Math.max(1, Number(timeSpentSec) || 30),
      energyRating: ['fun', 'okay', 'draining'].includes(energyRating) ? energyRating : 'okay',
      testResults,
      executionError,
      previousElo: currentElo,
      newElo,
      misconceptionTag: diagnosis.misconceptionTag,
      explanation: diagnosis.explanation,
      updatedAt: new Date().toISOString()
    };

    db.upsert('trialAttempts', { userId, trialId: trial.id }, attemptRecord);

    // 5. Update Student Skill Model & Fit Map automatically
    computeStudentSkillModel(userId);
    const updatedFitMap = await computeCareerFitMap(userId);

    return res.json({
      success: true,
      isCorrect,
      testResults,
      executionError,
      hintsUsed: attemptRecord.hintsUsed,
      timeSpentSec: attemptRecord.timeSpentSec,
      energyRating: attemptRecord.energyRating,
      newElo,
      misconceptionTag: diagnosis.misconceptionTag,
      explanation: diagnosis.explanation,
      fitMap: updatedFitMap
    });
  } catch (err) {
    console.error('Trial submission error:', err);
    return res.status(500).json({
      success: false,
      message: 'Error processing trial submission: ' + err.message
    });
  }
};

exports.resetTrials = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    db.remove('trialAttempts', { userId });
    db.remove('fitMaps', { userId });
    computeStudentSkillModel(userId);
    return res.json({ success: true, message: 'Trial attempts reset for current session.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to reset trials' });
  }
};

exports.getFitMap = async (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const fitMap = await computeCareerFitMap(userId);
    return res.json({
      success: true,
      fitMap
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving fit map: ' + err.message });
  }
};

exports.getAttempts = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const attempts = db.find('trialAttempts', { userId }) || [];
    return res.json({
      success: true,
      attempts
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving attempts' });
  }
};
