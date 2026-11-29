const { analyzeSkillGapWithModel } = require('./gapEngine.service');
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
  // 1. Compute baseline gap analysis
  const baseline = analyzeSkillGapWithModel(userId, targetRoleId);

  // 2. Synthesize simulated student skills with hypothetical acquisitions
  const currentSkills = getStudentSkillModel(userId);
  const hypotheticalClean = hypotheticalSkills.map(s => normalizeSkill(s));

  // Clone and augment with simulated mastery
  const simulatedSkillsMap = new Map();
  currentSkills.forEach(s => simulatedSkillsMap.set(normalizeSkill(s.skillName).toLowerCase(), s.mastery));

  hypotheticalClean.forEach(hypSkill => {
    simulatedSkillsMap.set(hypSkill.toLowerCase(), 85); // Simulated mastery
  });

  // 3. Re-score against role
  let simulatedPoints = 0;
  let totalPoints = 0;
  const newlySatisfied = [];

  const allRoleSkills = [...baseline.matchedSkills, ...baseline.weakSkills, ...baseline.missingSkills];
  allRoleSkills.forEach(skill => {
    const w = skill.weight || 0.2;
    totalPoints += w;
    const currentScore = simulatedSkillsMap.get(skill.name.toLowerCase()) || 0;
    simulatedPoints += w * (currentScore / 100);

    // If this skill was previously missing/weak and is now satisfied
    if (hypotheticalClean.some(h => areSkillsEquivalent(h, skill.name))) {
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

  // 4. Calculate timeline shift
  const remainingMissingHours = allRoleSkills
    .filter(s => !hypotheticalClean.some(h => areSkillsEquivalent(h, s.name)) && s.status !== 'matched')
    .reduce((acc, s) => acc + (s.hoursToLearn || 25), 0);

  const hpw = Number(simulatedHoursPerWeek) || 12;
  const simulatedWeeks = Math.max(1, Math.ceil(remainingMissingHours / hpw));

  // 5. LLM Explanation (code computes numbers; LLM explains strategic value)
  const prompt = `Student performed a What-If Career Readiness Simulation:
Target Role: ${baseline.roleTitle} (${baseline.careerTrack})
Baseline Readiness Score: ${baseline.readinessScore}%
Simulated Readiness Score: ${simulatedReadinessScore}% (+${scoreDelta}%)
Skills Added in Simulation: ${hypotheticalClean.join(', ')}
Newly Satisfied Core Skills: ${newlySatisfied.map(s => s.name).join(', ') || 'None'}
Projected Weeks to Job Readiness at ${hpw} hrs/week: ${simulatedWeeks} Weeks

Explain the strategic impact of acquiring these skills in JSON matching schema:
{
  "simulationSummary": "string",
  "projectedReadinessBoost": "string",
  "unlockedRoles": [ "string" ],
  "strategicAdvantage": "string"
}`;

  const explanation = await generateJson({
    task: 'simulation_explanation',
    prompt,
    systemPrompt: 'You are a career readiness advisor. Explain what-if impact concisely in JSON.'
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
    projectedWeeksReady: `${simulatedWeeks} Weeks`,
    explanation
  };
}

module.exports = {
  simulateWhatIf
};
