const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const {
  updateEloRating,
  executeJavaScriptSafely,
  executePythonSafely,
  resolvePythonBinary
} = require('../services/trialRunner.service');
const { normalizeSkill, areSkillsEquivalent } = require('../services/skillNormalizer.service');
const { resolveSkillDependencies, detectCircularDependencies } = require('../services/dependencyResolver.service');
const { fitRoadmapToTimeBudget } = require('../services/timeFitter.service');
const { analyzeSkillGapWithModel } = require('../services/gapEngine.service');
const { generateJson } = require('../llm/llmClient');
const app = require('../server');

function requestJson(port, method, pathUrl, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: pathUrl,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      },
      (res) => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch (err) {
            reject(new Error(`Invalid JSON from ${pathUrl}: ${data}`));
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('1. Elo Rating Updates', () => {
  const winElo = updateEloRating(1000, 1000, 1.0, 32);
  assert.strictEqual(winElo, 1016);
  const lossElo = updateEloRating(1000, 1000, 0.0, 32);
  assert.strictEqual(lossElo, 984);
});

test('2. Skill Normalizer & Alias Resolution', () => {
  assert.strictEqual(normalizeSkill('js'), 'JavaScript');
  assert.strictEqual(normalizeSkill('ecmascript'), 'JavaScript');
  assert.strictEqual(normalizeSkill('py'), 'Python');
  assert.strictEqual(normalizeSkill('postgres'), 'SQL');
  assert.strictEqual(normalizeSkill('pandas'), 'NumPy & Pandas');
  assert.ok(areSkillsEquivalent('reactjs', 'React'));
  assert.ok(!areSkillsEquivalent('Java', 'JavaScript'));
});

test('3. Topological Prerequisite Dependency Resolution', () => {
  const dependencies = {
    'React': ['JavaScript', 'HTML & CSS'],
    'JavaScript': ['HTML & CSS'],
    'HTML & CSS': []
  };
  const sorted = resolveSkillDependencies(['React', 'HTML & CSS', 'JavaScript'], dependencies);
  assert.ok(sorted.indexOf('HTML & CSS') < sorted.indexOf('JavaScript'));
  assert.ok(sorted.indexOf('JavaScript') < sorted.indexOf('React'));

  const cycleResult = detectCircularDependencies({ A: ['B'], B: ['C'], C: ['A'] });
  assert.ok(cycleResult.hasCycle);
});

test('4. Time-Fitted Roadmap & Reality Check', () => {
  const unrealistic = fitRoadmapToTimeBudget({
    missingSkills: [
      { name: 'Machine Learning', hoursToLearn: 45, status: 'missing' },
      { name: 'NumPy & Pandas', hoursToLearn: 30, status: 'missing' }
    ],
    weakSkills: [{ name: 'Python', hoursToLearn: 15, status: 'weak' }],
    targetRole: 'AI / Machine Learning Engineer',
    careerTrack: 'AI/ML',
    hoursPerWeek: 10,
    targetWeeks: 4
  });
  assert.strictEqual(unrealistic.isRealistic, false);
  assert.ok(unrealistic.realityCheck.message.includes('Unrealistic'));

  const realistic = fitRoadmapToTimeBudget({
    missingSkills: [{ name: 'React', hoursToLearn: 35, status: 'missing' }],
    weakSkills: [],
    targetRole: 'Frontend Web Developer',
    careerTrack: 'Web',
    hoursPerWeek: 15,
    targetWeeks: 6
  });
  assert.strictEqual(realistic.isRealistic, true);
});

test('5. Isolated JavaScript & Python Code Sandboxes', async () => {
  const jsRes = await executeJavaScriptSafely(
    `function parseQueryParams(qs) {
      if (!qs) return {};
      const clean = qs.startsWith('?') ? qs.slice(1) : qs;
      const out = {};
      for (const part of clean.split('&')) {
        const i = part.indexOf('=');
        if (i > 0) out[part.slice(0, i)] = part.slice(i + 1);
      }
      return out;
    }`,
    [
      { call: 'parseQueryParams("?role=frontend&page=2")', expected: '{"page":"2","role":"frontend"}' },
      { call: 'parseQueryParams("bad&k=v")', expected: '{"k":"v"}' }
    ]
  );
  assert.strictEqual(jsRes.passed, true);

  if (resolvePythonBinary()) {
    const pyRes = await executePythonSafely(
      `def clean_durations(values, default_value):\n    return [round(float(default_value), 1) if (v is None or v < 0) else round(float(v), 1) for v in values]`,
      [{ call: 'clean_durations([12.47, None, -3.0], 0.0)', expected: '[12.5, 0.0, 0.0]' }]
    );
    assert.strictEqual(pyRes.passed, true);
  }
});

test('6. End-to-End Multi-Scenario Flow: Web Dev, Data Analytics, and AI/ML Misconception', async () => {
  const server = await new Promise(resolve => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  try {
    // --- SCENARIO A: Web Development Student ---
    const webOnboard = await requestJson(port, 'POST', '/api/profile/save', {
      name: 'Riya WebDev',
      degree: 'B.Tech IT',
      year: '3rd Year',
      interests: ['Web Development'],
      selfReportedSkills: ['HTML & CSS', 'JavaScript', 'Git'],
      preferredTrack: 'Web',
      targetRoleId: 'fullstack-developer',
      careerGoal: 'Full-Stack Web Developer',
      hoursPerWeek: 14,
      targetWeeks: 8,
      resetSession: true
    });
    assert.strictEqual(webOnboard.status, 200);
    assert.strictEqual(webOnboard.body.profile.preferredTrack, 'Web');
    assert.strictEqual(webOnboard.body.profile.targetRoleId, 'fullstack-developer');
    const webToken = webOnboard.body.token;

    // Verify GET /api/trials serves WEB trials FIRST (NOT AI/ML!)
    const webTrials = await requestJson(port, 'GET', '/api/trials', null, webToken);
    assert.strictEqual(webTrials.body.trials[0].careerTrack, 'Web');
    assert.strictEqual(webTrials.body.trials[1].careerTrack, 'Web');

    // Submit Web Trial 1 (Reasoning) & Web Trial 2 (JavaScript Coding)
    const subWeb1 = await requestJson(port, 'POST', '/api/trials/submit', {
      trialId: 'trial-web-1',
      answer: 'B',
      hintsUsed: 0,
      timeSpentSec: 30,
      energyRating: 'fun'
    }, webToken);
    assert.strictEqual(subWeb1.body.isCorrect, true);

    const subWeb2 = await requestJson(port, 'POST', '/api/trials/submit', {
      trialId: 'trial-web-2',
      answer: `function parseQueryParams(q) {
        if (!q) return {};
        const s = q.startsWith('?') ? q.slice(1) : q;
        const r = {};
        for (const p of s.split('&')) {
          const idx = p.indexOf('=');
          if (idx > 0) r[p.slice(0, idx)] = p.slice(idx + 1);
        }
        return r;
      }`,
      hintsUsed: 0,
      timeSpentSec: 40,
      energyRating: 'fun'
    }, webToken);
    assert.strictEqual(subWeb2.body.isCorrect, true);

    // Verify Fit Map topTrack is Web (and NOT hardcoded AI/ML!)
    const webFit = await requestJson(port, 'GET', '/api/trials/fit-map', null, webToken);
    assert.strictEqual(webFit.body.fitMap.topTrack, 'Web');
    assert.strictEqual(webFit.body.fitMap.recommendedRoleId, 'fullstack-developer');
    assert.strictEqual(webFit.body.fitMap.explanation.topCareerTrack, 'Web');

    // Verify Gap Analysis defaults to Riya's Full-Stack Web Developer role
    const webGap = await requestJson(port, 'GET', '/api/gap/latest', null, webToken);
    assert.strictEqual(webGap.body.analysis.roleId, 'fullstack-developer');
    assert.strictEqual(webGap.body.analysis.careerTrack, 'Web');

    // Verify Matched Projects rank Web projects first
    const webProjects = await requestJson(port, 'GET', '/api/profile/projects', null, webToken);
    assert.strictEqual(webProjects.body.projects[0].careerTrack, 'Web');

    // --- SCENARIO B: Data Analytics Student ---
    const dataOnboard = await requestJson(port, 'POST', '/api/profile/save', {
      name: 'Kabir Data',
      degree: 'B.Sc',
      year: '3rd Year',
      interests: ['Data Analytics'],
      selfReportedSkills: ['SQL'],
      preferredTrack: 'Data',
      targetRoleId: 'data-analyst',
      hoursPerWeek: 10,
      targetWeeks: 8,
      resetSession: true
    });
    const dataToken = dataOnboard.body.token;

    const dataTrials = await requestJson(port, 'GET', '/api/trials', null, dataToken);
    assert.strictEqual(dataTrials.body.trials[0].careerTrack, 'Data');
    assert.strictEqual(dataTrials.body.trials[1].careerTrack, 'Data');

    await requestJson(port, 'POST', '/api/trials/submit', {
      trialId: 'trial-data-1',
      answer: 'B',
      hintsUsed: 0,
      timeSpentSec: 28,
      energyRating: 'fun'
    }, dataToken);

    const dataFit = await requestJson(port, 'GET', '/api/trials/fit-map', null, dataToken);
    assert.strictEqual(dataFit.body.fitMap.topTrack, 'Data');
    assert.strictEqual(dataFit.body.fitMap.recommendedRoleId, 'data-analyst');

    // --- SCENARIO C: Wrong Answer Misconception Propagation to Gap Analysis ---
    const mlOnboard = await requestJson(port, 'POST', '/api/profile/save', {
      name: 'Dev ML',
      preferredTrack: 'AI/ML',
      targetRoleId: 'ai-ml-engineer',
      selfReportedSkills: ['Python'],
      resetSession: true
    });
    const mlToken = mlOnboard.body.token;

    const wrongSub = await requestJson(port, 'POST', '/api/trials/submit', {
      trialId: 'trial-aiml-1',
      answer: 'A', // Wrong option: confuses overfitting with underfitting
      hintsUsed: 1,
      timeSpentSec: 50,
      energyRating: 'okay'
    }, mlToken);
    assert.strictEqual(wrongSub.body.isCorrect, false);
    assert.ok(wrongSub.body.misconceptionTag.includes('Underfitting-confusion'));

    const mlGap = await requestJson(port, 'POST', '/api/gap/analyze', { roleId: 'ai-ml-engineer' }, mlToken);
    const mlWeak = mlGap.body.analysis.weakSkills.find(s => s.name === 'Machine Learning');
    assert.ok(mlWeak && mlWeak.misconceptionTag.includes('Underfitting-confusion'));
  } finally {
    await new Promise(resolve => server.close(resolve));
    // Re-seed clean demo database after test run
    await require('../scripts/seed').seed();
  }
});

test('7. Resilient LLM Fallback Chain with ZERO Keys', async () => {
  const savedKeys = {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    OLLAMA_ENABLED: process.env.OLLAMA_ENABLED
  };
  delete process.env.GROQ_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  delete process.env.OLLAMA_ENABLED;

  try {
    const fallbackResult = await generateJson({
      task: 'fit_explanation_zero_keys_test',
      prompt: `Evaluate student performance with zero external keys (${Date.now()}).`,
      fallbackData: {
        summary: 'Context-grounded fallback summary',
        topCareerTrack: 'Web',
        earlySignalDisclaimer: 'Early signal'
      }
    });
    assert.strictEqual(fallbackResult.topCareerTrack, 'Web');
  } finally {
    for (const [k, v] of Object.entries(savedKeys)) {
      if (v !== undefined) process.env[k] = v;
    }
  }
});

test('8. Vercel Serverless Entrypoint & Stateless JWT Cold-Start Hydration', async () => {
  const vercelApp = require('../../api/index');
  assert.strictEqual(typeof vercelApp, 'function');

  const server = await new Promise(resolve => {
    const s = vercelApp.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  try {
    // 1. Save custom profile and obtain stateless JWT with profileSnapshot
    const saved = await requestJson(port, 'POST', '/api/profile/save', {
      name: 'Vercel Student',
      degree: 'B.Tech CS',
      year: '4th Year',
      preferredTrack: 'Data',
      targetRoleId: 'data-scientist',
      selfReportedSkills: ['Python', 'SQL'],
      resetSession: true
    });
    assert.strictEqual(saved.status, 200);
    const token = saved.body.token;
    const uid = saved.body.user.id;

    // 2. Simulate serverless cold start by wiping user & profile from local store
    const { db } = require('../config/db');
    db.remove('profiles', { userId: uid });
    db.remove('users', { id: uid });
    assert.strictEqual(db.findOne('profiles', { userId: uid }), null);

    // 3. Subsequent authenticated request must automatically re-hydrate profile from JWT!
    const meRes = await requestJson(port, 'GET', '/api/profile/me', null, token);
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.body.profile.name, 'Vercel Student');
    assert.strictEqual(meRes.body.profile.preferredTrack, 'Data');
    assert.strictEqual(meRes.body.profile.targetRoleId, 'data-scientist');
  } finally {
    await new Promise(resolve => server.close(resolve));
    await require('../scripts/seed').seed();
  }
});

test('9. Lumi Multi-Turn Chat Endpoint & Fallback Resilience', async () => {
  const vercelApp = require('../../api/index');
  const server = await new Promise(resolve => {
    const s = vercelApp.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  try {
    const turn1 = await requestJson(port, 'POST', '/api/chat', {
      message: 'Give me a short binary search snippet in JavaScript',
      history: [],
      context: { userName: 'Meera', targetRole: 'Frontend Engineer', missingSkills: ['Algorithms'] }
    });
    assert.strictEqual(turn1.status, 200);
    assert.strictEqual(turn1.body.success, true);
    assert.ok(typeof turn1.body.reply === 'string' && turn1.body.reply.length > 20);
    assert.ok(Array.isArray(turn1.body.suggestedChips) && turn1.body.suggestedChips.length > 0);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
