const fs = require('fs');
const path = require('path');
const { db } = require('../config/db');
const { executePythonSafely, updateEloRating, diagnoseMisconception } = require('../services/trialRunner.service');
const { computeStudentSkillModel } = require('../services/skillModel.service');
const { computeCareerFitMap } = require('../services/fitMap.service');

const TRIALS_FILE = path.join(__dirname, '..', '..', 'data', 'trials.json');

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

exports.getAllTrials = (req, res) => {
  const trials = loadTrials();
  // Strip sensitive answer keys from public listing
  const sanitized = trials.map(t => {
    const clone = { ...t };
    if (clone.options) {
      clone.options = clone.options.map(opt => ({ id: opt.id, text: opt.text }));
    }
    delete clone.misconceptions;
    delete clone.testCases;
    return clone;
  });

  return res.json({
    success: true,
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

  const sanitized = { ...trial };
  if (sanitized.options) {
    sanitized.options = sanitized.options.map(opt => ({ id: opt.id, text: opt.text }));
  }
  delete sanitized.misconceptions;
  delete sanitized.testCases;

  return res.json({ success: true, trial: sanitized });
};

exports.submitTrial = async (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const {
      trialId,
      answer,          // option ID ('B') for reasoning/mcqFallback, OR string python code
      isMcqFallback,   // boolean
      hintsUsed = 0,
      timeSpentSec = 45,
      energyRating = 'fun' // 'fun' | 'okay' | 'draining'
    } = req.body;

    const trials = loadTrials();
    const trial = trials.find(t => t.id === trialId);
    if (!trial) {
      return res.status(404).json({ success: false, message: 'Trial not found' });
    }

    let isCorrect = false;
    let testResults = [];
    let executionError = null;

    // 1. Grade the submission (Design rule: Code strictly computes correctness)
    if (trial.type === 'reasoning' || isMcqFallback) {
      const options = isMcqFallback ? trial.mcqFallback?.options : trial.options;
      const correctOption = (options || []).find(o => o.isCorrect);
      isCorrect = Boolean(correctOption && correctOption.id === answer);
    } else if (trial.type === 'coding') {
      const pyExec = await executePythonSafely(answer, trial.testCases, 3500);
      if (pyExec.needsFallback) {
        return res.json({
          success: false,
          needsFallback: true,
          error: pyExec.error,
          mcqFallback: trial.mcqFallback
        });
      }
      isCorrect = Boolean(pyExec.passed);
      testResults = pyExec.testResults || [];
      executionError = pyExec.error || null;
    }

    // 2. Elo Difficulty Rating Update
    const previousAttempts = db.find('trialAttempts', { userId }) || [];
    const lastAttempt = previousAttempts.length > 0 ? previousAttempts[previousAttempts.length - 1] : null;
    const currentElo = lastAttempt?.newElo || 1000;
    const newElo = updateEloRating(currentElo, trial.baseElo || 1000, isCorrect ? 1.0 : 0.0);

    // 3. Diagnose Misconception with LLM (LLM provides review, Code already graded)
    const diagnosis = await diagnoseMisconception(trial, answer, isCorrect);

    // 4. Save Attempt Record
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
      timeSpentSec: Number(timeSpentSec) || 45,
      energyRating: ['fun', 'okay', 'draining'].includes(energyRating) ? energyRating : 'okay',
      testResults,
      executionError,
      previousElo: currentElo,
      newElo,
      misconceptionTag: diagnosis.misconceptionTag,
      explanation: diagnosis.explanation,
      createdAt: new Date().toISOString()
    };

    db.insert('trialAttempts', attemptRecord);

    // 5. Update Student Skill Model & Fit Map automatically
    computeStudentSkillModel(userId);
    const updatedFitMap = await computeCareerFitMap(userId);

    return res.json({
      success: true,
      isCorrect,
      testResults,
      executionError,
      hintsUsed,
      timeSpentSec,
      energyRating,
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
