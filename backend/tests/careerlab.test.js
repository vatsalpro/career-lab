const test = require('node:test');
const assert = require('node:assert');

const { updateEloRating } = require('../services/trialRunner.service');
const { normalizeSkill, areSkillsEquivalent } = require('../services/skillNormalizer.service');
const { resolveSkillDependencies, detectCircularDependencies } = require('../services/dependencyResolver.service');
const { fitRoadmapToTimeBudget } = require('../services/timeFitter.service');
const { analyzeSkillGapWithModel } = require('../services/gapEngine.service');
const { generateJson, getCacheKey } = require('../llm/llmClient');

test('1. Elo Rating Updates', (t) => {
  const current = 1000;
  const trialElo = 1000;

  // A win should boost Elo
  const winElo = updateEloRating(current, trialElo, 1.0, 32);
  assert.ok(winElo > current, `Win should raise Elo: ${winElo} > ${current}`);
  assert.strictEqual(winElo, 1016);

  // A loss should lower Elo
  const lossElo = updateEloRating(current, trialElo, 0.0, 32);
  assert.ok(lossElo < current, `Loss should lower Elo: ${lossElo} < ${current}`);
  assert.strictEqual(lossElo, 984);
});

test('2. Skill Normalizer & Alias Resolution', (t) => {
  assert.strictEqual(normalizeSkill('js'), 'JavaScript');
  assert.strictEqual(normalizeSkill('ecmascript'), 'JavaScript');
  assert.strictEqual(normalizeSkill('py'), 'Python');
  assert.strictEqual(normalizeSkill('postgres'), 'SQL');
  assert.strictEqual(normalizeSkill('pandas'), 'NumPy & Pandas');

  assert.ok(areSkillsEquivalent('reactjs', 'React'));
  assert.ok(areSkillsEquivalent('ml', 'Machine Learning'));
  assert.ok(!areSkillsEquivalent('Java', 'JavaScript'));
});

test('3. Topological Prerequisite Dependency Resolution', (t) => {
  const dependencies = {
    'React': ['JavaScript', 'HTML & CSS'],
    'JavaScript': ['HTML & CSS'],
    'HTML & CSS': []
  };

  const sorted = resolveSkillDependencies(['React', 'HTML & CSS', 'JavaScript'], dependencies);

  // HTML & CSS must come before JavaScript, and JavaScript before React
  const htmlIdx = sorted.indexOf('HTML & CSS');
  const jsIdx = sorted.indexOf('JavaScript');
  const reactIdx = sorted.indexOf('React');

  assert.ok(htmlIdx !== -1 && jsIdx !== -1 && reactIdx !== -1);
  assert.ok(htmlIdx < jsIdx, 'HTML & CSS should precede JavaScript');
  assert.ok(jsIdx < reactIdx, 'JavaScript should precede React');

  // Cycle detection
  const cyclic = {
    'A': ['B'],
    'B': ['C'],
    'C': ['A']
  };
  const cycleResult = detectCircularDependencies(cyclic);
  assert.ok(cycleResult.hasCycle, 'Should detect circular loop');
});

test('4. Time-Fitted Roadmap & Reality Check', (t) => {
  // Case A: Unrealistic budget (40 hrs available, but 90 hrs needed)
  const unrealistic = fitRoadmapToTimeBudget({
    missingSkills: [
      { name: 'Machine Learning', hoursToLearn: 45, status: 'missing' },
      { name: 'NumPy & Pandas', hoursToLearn: 30, status: 'missing' }
    ],
    weakSkills: [
      { name: 'Python', hoursToLearn: 15, status: 'weak' }
    ],
    targetRole: 'AI / Machine Learning Engineer',
    careerTrack: 'AI/ML',
    hoursPerWeek: 10,
    targetWeeks: 4 // 40 hours available vs 90 hours required
  });

  assert.strictEqual(unrealistic.isRealistic, false);
  assert.ok(unrealistic.realityCheck.message.includes('Unrealistic'));
  assert.ok(unrealistic.realityCheck.realisticAlternative !== null);
  assert.ok(unrealistic.timeToReadyRange.length > 0);

  // Case B: Realistic budget (150 hrs available vs 90 hrs needed)
  const realistic = fitRoadmapToTimeBudget({
    missingSkills: [
      { name: 'Machine Learning', hoursToLearn: 45, status: 'missing' }
    ],
    weakSkills: [],
    targetRole: 'AI / Machine Learning Engineer',
    careerTrack: 'AI/ML',
    hoursPerWeek: 15,
    targetWeeks: 10 // 150 hours available vs 45 required
  });

  assert.strictEqual(realistic.isRealistic, true);
  assert.ok(realistic.weeks.length > 0);
  assert.ok(realistic.recommendedProject !== undefined);
});

test('5. Skill Gap & Readiness Scoring Engine', (t) => {
  const result = analyzeSkillGapWithModel('demo_student_01', 'ai-ml-engineer');

  assert.ok(result.readinessScore >= 0 && result.readinessScore <= 100);
  assert.ok(result.readinessLevel.length > 0);
  assert.ok(Array.isArray(result.matchedSkills));
  assert.ok(Array.isArray(result.weakSkills));
  assert.ok(Array.isArray(result.missingSkills));
  assert.ok(result.counts.totalRequired > 0);
});

test('6. Resilient LLM Fallback Chain with ZERO Keys', async (t) => {
  // Even with invalid or missing API keys, generateJson must return valid structured fallback data
  const fallbackResult = await generateJson({
    task: 'fit_explanation',
    prompt: 'Evaluate student performance across 3 career tracks with no external API keys.'
  });

  assert.ok(fallbackResult !== null);
  assert.ok(fallbackResult.summary !== undefined);
  assert.ok(fallbackResult.topCareerTrack !== undefined);
  assert.ok(fallbackResult.earlySignalDisclaimer !== undefined);
});
