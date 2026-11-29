const { normalizeSkill } = require('./skillNormalizer.service');
const { db } = require('../config/db');

const WEIGHTS = {
  trial: 1.0,
  project: 0.8,
  self_report: 0.3
};

/**
 * Aggregates all evidence for a student into normalized skill mastery models.
 */
function computeStudentSkillModel(userId) {
  const profile = db.findOne('profiles', { userId }) || {};
  const attempts = db.find('trialAttempts', { userId }) || [];

  const skillEvidenceMap = new Map();

  function addEvidence(skillName, evidenceItem) {
    const canonical = normalizeSkill(skillName);
    if (!canonical) return;
    if (!skillEvidenceMap.has(canonical)) {
      skillEvidenceMap.set(canonical, []);
    }
    skillEvidenceMap.get(canonical).push(evidenceItem);
  }

  // 1. Process Self-Reported Skills (Weight = 0.3)
  if (profile.selfReportedSkills && Array.isArray(profile.selfReportedSkills)) {
    profile.selfReportedSkills.forEach(s => {
      const name = typeof s === 'string' ? s : s.name;
      const level = typeof s === 'object' ? s.level : 'Intermediate';
      const score = level === 'Advanced' ? 80 : level === 'Intermediate' ? 60 : 40;
      addEvidence(name, {
        type: 'self_report',
        score,
        confidenceBonus: 0.2,
        detail: `Self-reported ${level} proficiency`,
        timestamp: profile.createdAt || new Date().toISOString()
      });
    });
  }

  // 2. Process Trial Attempts (Weight = 1.0 - Highly verified)
  attempts.forEach(att => {
    if (att.targetSkill) {
      const score = att.isCorrect ? 85 + (att.hintsUsed === 0 ? 15 : att.hintsUsed === 1 ? 5 : 0) : 35;
      addEvidence(att.targetSkill, {
        type: 'trial',
        score,
        trialId: att.trialId,
        trialTitle: att.trialTitle,
        hintsUsed: att.hintsUsed,
        timeSpentSec: att.timeSpentSec,
        energyRating: att.energyRating,
        misconceptionTag: att.misconceptionTag,
        detail: att.isCorrect
          ? `Hands-on trial verified (${att.timeSpentSec}s, ${att.hintsUsed} hints)`
          : `Trial diagnosed gap: ${att.misconceptionTag || 'Needs practice'}`,
        timestamp: att.createdAt || new Date().toISOString()
      });
    }
  });

  // Calculate mastery & confidence per skill
  const skillModels = [];
  for (const [skillName, items] of skillEvidenceMap.entries()) {
    let totalWeightedScore = 0;
    let totalWeight = 0;
    let trialCount = 0;
    let hasSelfReport = false;

    items.forEach(item => {
      const w = WEIGHTS[item.type] || 0.5;
      totalWeightedScore += item.score * w;
      totalWeight += w;
      if (item.type === 'trial') trialCount++;
      if (item.type === 'self_report') hasSelfReport = true;
    });

    const mastery = Math.round(totalWeightedScore / (totalWeight || 1));
    const confidence = Math.min(1.0, Number((trialCount * 0.45 + (hasSelfReport ? 0.2 : 0)).toFixed(2)));

    skillModels.push({
      skillName,
      mastery: Math.max(0, Math.min(100, mastery)),
      confidence,
      evidenceCount: items.length,
      evidence: items,
      isTrialVerified: trialCount > 0
    });
  }

  // Persist / update to db
  db.upsert('skillModels', { userId }, { userId, skills: skillModels, updatedAt: new Date().toISOString() });

  return skillModels;
}

function getStudentSkillModel(userId) {
  const record = db.findOne('skillModels', { userId });
  if (record && record.skills) {
    return record.skills;
  }
  return computeStudentSkillModel(userId);
}

module.exports = {
  computeStudentSkillModel,
  getStudentSkillModel
};
