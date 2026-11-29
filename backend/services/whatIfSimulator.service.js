const { analyzeSkillGapWithModel } = require('../services/gapEngine.service');
const { getStudentSkillModel } = require('./skillModel.service');
const { generateJson } = require('../llm/llmClient');
const { normalizeSkill, areSkillsEquivalent } = require('./skillNormalizer.service');

/**
 * Runs what-if career simulation in code.
 * Simulates acquiring prospective skills and calculates score delta and timeline shift.
 */
async function simulateWhatIf({
  userId,
  targetRoleId,
  hypotheticalSkills = [],
  simulatedHoursPerWeek = 12
}) {
  const baseline = analyzeSkillGapWithModel(userId, targetRoleId);

  const currentSkills = getStudentSkillModel(userId);
  const hypotheticalClean = hypotheticalSkills.map(s => normalizeSkill(s)).filter(Boolean);

  const simulatedSkillsMap = new Map();
  currentSkills.forEach(s => simulatedSkillsMap.set(normalizeSkill(s.skillName).toLowerCase(), s.mastery));

  hypotheticalClean.forEach(hypSkill => {
    const existing = simulatedSkillsMap.get(hypSkill.toLowerCase()) || 0;
    simulatedSkillsMap.set(hypSkill.toLowerCase(), Math.max(existing, 85));
  });

  let simulatedPoints = 0;
  let totalPoints = 0;
  const newlySatisfied = [];

  const allRoleSkills = [...baseline.matchedSkills, ...baseline.weakSkills, ...baseline.missingSkills];
  allRoleSkills.forEach(skill => {
    const w = skill.weight || 0.2;
    totalPoints += w;
    const currentScore = simulatedSkillsMap.get(skill.name.toLowerCase()) || 0;
    simulatedPoints += w * (currentScore / 100);

    if (skill.status !== 'matched' && hypotheticalClean.some(h => areSkillsEquivalent(h, skill.name))) {
      newlySatisfied.push({
        name: skill.name,
        category: skill.category,
        previousStatus: skill.status,
        projectedMastery: 85
      });
    }
  });

  const simulatedReadinessScore = Math.round((simulatedPoints / (totalPoints || 1)) * 100);
  const scoreDelta = Math.max(0, simulatedReadinessScore - baseline.readinessScore);

  const remainingMissingHours = allRoleSkills
    .filter(s => !hypotheticalClean.some(h => areSkillsEquivalent(h, s.name)) && s.status !== 'matched')
    .reduce((acc, s) => acc + (s.hoursToLearn || 25), 0);

  const hpw = Math.max(2, Number(simulatedHoursPerWeek) || 12);
  const simulatedWeeks = remainingMissingHours === 0 ? 1 : Math.max(1, Math.ceil(remainingMissingHours / hpw));

  const dynamicFallback = {
    simulationSummary: hypotheticalClean.length > 0
      ? `Simulating mastery in ${hypotheticalClean.join(', ')} shifts your ${baseline.roleTitle} readiness from ${baseline.readinessScore}% to ${simulatedReadinessScore}% (+${scoreDelta}%).`
      : `Toggle one or more competencies above to preview how they improve your ${baseline.roleTitle} readiness.`,
    projectedReadinessBoost: `+${scoreDelta}%`,
    unlockedRoles: [baseline.roleTitle],
    strategicAdvantage: newlySatisfied.length > 0
      ? `Directly closes ${newlySatisfied.length} core requirement${newlySatisfied.length > 1 ? 's' : ''} (${newlySatisfied.map(n => n.name).join(', ')}) for ${baseline.roleTitle}, leaving ~${simulatedWeeks} week${simulatedWeeks > 1 ? 's' : ''} at ${hpw} hrs/week for remaining gaps.`
      : hypotheticalClean.length > 0
      ? `${hypotheticalClean.join(', ')} strengthens your bonus portfolio profile for ${baseline.careerTrack}, while core ${baseline.roleTitle} gaps still require ~${simulatedWeeks} weeks at ${hpw} hrs/week.`
      : `At ${hpw} hrs/week, closing your current ${baseline.roleTitle} skill gaps takes approximately ${simulatedWeeks} weeks.`
  };

  const prompt = `Student performed a What-If Career Readiness Simulation:
Target Role: ${baseline.roleTitle} (${baseline.careerTrack})
Baseline Readiness Score: ${baseline.readinessScore}%
Simulated Readiness Score: ${simulatedReadinessScore}% (+${scoreDelta}%)
Skills Added in Simulation: ${hypotheticalClean.join(', ') || 'None'}
Newly Satisfied Core Skills: ${newlySatisfied.map(s => s.name).join(', ') || 'None'}
Projected Weeks to Job Readiness at ${hpw} hrs/week: ${simulatedWeeks} Weeks

Explain the strategic impact in JSON:
{
  "simulationSummary": "string",
  "projectedReadinessBoost": "+${scoreDelta}%",
  "unlockedRoles": [ "string" ],
  "strategicAdvantage": "string"
}`;

  const explanation = await generateJson({
    task: 'simulation_explanation',
    prompt,
    systemPrompt: 'You are a career readiness advisor. Explain what-if impact concisely in JSON.',
    fallbackData: dynamicFallback
  });

  return {
    targetRoleId: baseline.roleId,
    roleTitle: baseline.roleTitle,
    careerTrack: baseline.careerTrack,
    baselineScore: baseline.readinessScore,
    simulatedScore: simulatedReadinessScore,
    scoreDelta,
    hypotheticalSkills: hypotheticalClean,
    newlySatisfiedSkills: newlySatisfied,
    projectedWeeksReady: `${simulatedWeeks} Week${simulatedWeeks > 1 ? 's' : ''}`,
    explanation
  };
}

module.exports = {
  simulateWhatIf
};
