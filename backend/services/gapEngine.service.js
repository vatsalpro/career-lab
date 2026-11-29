const { normalizeSkill, areSkillsEquivalent } = require('./skillNormalizer.service');
const { getStudentSkillModel } = require('./skillModel.service');
const { resolveDataPath } = require('../config/dataPaths');
const fs = require('fs');

const ROLES_FILE = resolveDataPath('roles.json');

function getRoleById(roleIdOrTitle) {
  try {
    if (fs.existsSync(ROLES_FILE)) {
      const roles = JSON.parse(fs.readFileSync(ROLES_FILE, 'utf-8'));
      return roles.find(r => r.id === roleIdOrTitle || r.title.toLowerCase() === roleIdOrTitle.toLowerCase()) || roles[0];
    }
  } catch (e) {
    // fallback
  }
  return null;
}

/**
 * AI-Powered Skill Gap Analysis Engine
 * Compares student's verified evidence against target role required competencies.
 */
function analyzeSkillGapWithModel(userId, targetRoleIdentifier) {
  const role = getRoleById(targetRoleIdentifier);
  if (!role) {
    throw new Error(`Role not found: ${targetRoleIdentifier}`);
  }

  const studentSkills = getStudentSkillModel(userId);
  const studentSkillMap = new Map();
  studentSkills.forEach(s => {
    studentSkillMap.set(normalizeSkill(s.skillName).toLowerCase(), s);
  });

  const matched = [];
  const weak = [];
  const missing = [];

  let totalWeightedPoints = 0;
  let maxPossiblePoints = 0;

  for (const reqSkill of role.requiredSkills) {
    const canonicalName = normalizeSkill(reqSkill.name);
    const key = canonicalName.toLowerCase();
    const weight = reqSkill.weight || 0.2;
    maxPossiblePoints += weight;

    const studentEvidence = studentSkillMap.get(key);

    if (studentEvidence) {
      const mastery = studentEvidence.mastery || 0;
      const confidence = studentEvidence.confidence || 0.5;

      // Extract specific misconception tag if exists in evidence
      const trialEv = (studentEvidence.evidence || []).find(e => e.type === 'trial' && e.misconceptionTag);
      const misconceptionTag = trialEv ? trialEv.misconceptionTag : null;

      if (mastery >= 65 && confidence >= 0.4) {
        matched.push({
          name: canonicalName,
          category: reqSkill.category,
          mastery,
          confidence,
          weight,
          status: 'matched',
          isTrialVerified: studentEvidence.isTrialVerified,
          note: studentEvidence.isTrialVerified
            ? 'Demonstrated proficiency validated in hands-on trial.'
            : 'Self-reported proficiency. Project verification recommended.'
        });
        totalWeightedPoints += weight * (mastery / 100);
      } else {
        weak.push({
          name: canonicalName,
          category: reqSkill.category,
          mastery,
          confidence,
          weight,
          status: 'weak',
          misconceptionTag,
          hoursToLearn: reqSkill.hoursToLearn || 20,
          note: misconceptionTag
            ? `Trial flagged specific gap: "${misconceptionTag}". Focus on targeted revision.`
            : `Partial foundations (Mastery: ${mastery}%). Needs deliberate project practice.`
        });
        totalWeightedPoints += weight * (mastery / 100);
      }
    } else {
      missing.push({
        name: canonicalName,
        category: reqSkill.category,
        mastery: 0,
        confidence: 0,
        weight,
        status: 'missing',
        priority: weight >= 0.25 ? 'Critical' : 'High',
        hoursToLearn: reqSkill.hoursToLearn || 30,
        note: `Required core competency for ${role.title}. Not yet evidenced in trials.`
      });
    }
  }

  // Code strictly computes score (Design Rule)
  const normalizedReadiness = Math.round((totalWeightedPoints / (maxPossiblePoints || 1)) * 100);
  const readinessScore = Math.max(0, Math.min(100, normalizedReadiness));

  // Determine Readiness Band
  let readinessLevel = 'Foundation Required';
  let badgeColor = 'red';
  let estimatedTimeToReadiness = '8 - 12 Weeks';

  if (readinessScore >= 80) {
    readinessLevel = 'Job Ready';
    badgeColor = 'emerald';
    estimatedTimeToReadiness = '1 - 2 Weeks (Final Interview Polish)';
  } else if (readinessScore >= 60) {
    readinessLevel = 'Near Ready';
    badgeColor = 'blue';
    estimatedTimeToReadiness = '3 - 5 Weeks';
  } else if (readinessScore >= 40) {
    readinessLevel = 'Moderate Skill Gap';
    badgeColor = 'amber';
    estimatedTimeToReadiness = '6 - 8 Weeks';
  }

  // Key actionable insights
  const recommendations = [];
  if (missing.length > 0) {
    recommendations.push(`Priority 1: Begin guided study for missing critical skills: ${missing.slice(0, 2).map(s => s.name).join(', ')}.`);
  }
  if (weak.length > 0) {
    const citedMisconceptions = weak.filter(w => w.misconceptionTag);
    if (citedMisconceptions.length > 0) {
      recommendations.push(`Targeted Correction: Address diagnosed trial misconceptions: "${citedMisconceptions[0].misconceptionTag}".`);
    } else {
      recommendations.push(`Strengthen weak foundations in ${weak.slice(0, 2).map(w => w.name).join(', ')} through mini-assignments.`);
    }
  }
  if (matched.length > 0) {
    recommendations.push(`Verified Core Strengths: Highlight validated mastery in ${matched.map(m => m.name).join(', ')} on your profile.`);
  }

  return {
    roleId: role.id,
    roleTitle: role.title,
    careerTrack: role.careerTrack,
    readinessScore,
    readinessLevel,
    badgeColor,
    estimatedTimeToReadiness,
    counts: {
      totalRequired: role.requiredSkills.length,
      matchedCount: matched.length,
      weakCount: weak.length,
      missingCount: missing.length
    },
    matchedSkills: matched,
    weakSkills: weak,
    missingSkills: missing,
    recommendations
  };
}

module.exports = {
  analyzeSkillGapWithModel
};
