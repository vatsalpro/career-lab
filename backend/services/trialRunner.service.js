const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { generateJson } = require('../llm/llmClient');

let resolvedPythonBin = null;
let pythonChecked = false;

function resolvePythonBinary() {
  if (pythonChecked) return resolvedPythonBin;
  pythonChecked = true;

  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    process.env.PYTHON_PATH,
    localAppData ? path.join(localAppData, 'Python', 'bin', 'python.exe') : null,
    'python3',
    'python',
    'py'
  ].filter(Boolean);

  // Also scan %LOCALAPPDATA%\Programs\Python\Python*\python.exe on Windows
  if (localAppData) {
    const programsPy = path.join(localAppData, 'Programs', 'Python');
    if (fs.existsSync(programsPy)) {
      try {
        const dirs = fs.readdirSync(programsPy);
        dirs.forEach(d => {
          const full = path.join(programsPy, d, 'python.exe');
          if (fs.existsSync(full)) candidates.splice(1, 0, full);
        });
      } catch (e) {
        // ignore
      }
    }
  }

  for (const bin of candidates) {
    try {
      const res = spawnSync(bin, ['--version'], { timeout: 2000, windowsHide: true });
      if (res.status === 0) {
        resolvedPythonBin = bin;
        return resolvedPythonBin;
      }
    } catch (e) {
      // try next candidate
    }
  }

  resolvedPythonBin = null;
  return null;
}

function cleanupTemp(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch (e) {
    // ignore
  }
}

/**
 * Executes JavaScript user code safely in an isolated Node child process + vm context (no fs/net/require/process).
 */
async function executeJavaScriptSafely(userCode, testCases = [], timeoutMs = 3000) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerlab_js_'));
  const runnerPath = path.join(tempDir, 'runner.js');

  const runnerSource = `
const vm = require('vm');
const userCode = ${JSON.stringify(userCode)};
const testCases = ${JSON.stringify(testCases)};

const sandbox = Object.create(null);
sandbox.Math = Math;
sandbox.JSON = JSON;
sandbox.Object = Object;
sandbox.Array = Array;
sandbox.String = String;
sandbox.Number = Number;
sandbox.Boolean = Boolean;
sandbox.RegExp = RegExp;
sandbox.Map = Map;
sandbox.Set = Set;
sandbox.parseInt = parseInt;
sandbox.parseFloat = parseFloat;
sandbox.isNaN = isNaN;
sandbox.decodeURIComponent = decodeURIComponent;
sandbox.encodeURIComponent = encodeURIComponent;

vm.createContext(sandbox);

function deepEqual(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 0.001;
  }
  return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
}

function sortKeys(val) {
  if (Array.isArray(val)) return val.map(sortKeys);
  if (val && typeof val === 'object') {
    const sorted = {};
    Object.keys(val).sort().forEach(k => { sorted[k] = sortKeys(val[k]); });
    return sorted;
  }
  return val;
}

const results = [];
try {
  vm.runInContext(userCode, sandbox, { timeout: 1000 });
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const actual = vm.runInContext(tc.call, sandbox, { timeout: 800 });
      const expectedParsed = JSON.parse(tc.expected);
      const passed = deepEqual(actual, expectedParsed);
      results.push({
        testIndex: i,
        input: tc.call,
        passed,
        actual: JSON.stringify(actual),
        expected: tc.expected
      });
    } catch (err) {
      results.push({
        testIndex: i,
        input: tc.call,
        passed: false,
        error: err.message,
        expected: tc.expected
      });
    }
  }
  process.stdout.write(JSON.stringify({ ok: true, results }));
} catch (syntaxErr) {
  process.stdout.write(JSON.stringify({ ok: false, error: syntaxErr.message, results: [] }));
}
`;

  fs.writeFileSync(runnerPath, runnerSource, 'utf-8');

  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let finished = false;

    const proc = spawn(process.execPath, [runnerPath], {
      cwd: tempDir,
      timeout: timeoutMs,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    proc.stdout.on('data', d => { stdout += d.toString(); });
    proc.stderr.on('data', d => { stderr += d.toString(); });

    proc.on('error', (err) => {
      if (finished) return;
      finished = true;
      cleanupTemp(tempDir);
      resolve({ success: false, error: err.message, passed: false, testResults: [] });
    });

    proc.on('close', (code, signal) => {
      if (finished) return;
      finished = true;
      const durationMs = Date.now() - startTime;
      cleanupTemp(tempDir);

      if (signal === 'SIGTERM' || durationMs >= timeoutMs) {
        return resolve({
          success: false,
          error: 'Execution timed out (infinite loop or slow operation).',
          durationMs,
          passed: false,
          testResults: []
        });
      }

      try {
        const parsed = JSON.parse(stdout.trim());
        if (!parsed.ok) {
          return resolve({
            success: false,
            error: parsed.error || 'Syntax error in solution.',
            durationMs,
            passed: false,
            testResults: []
          });
        }
        const allPassed = parsed.results.length > 0 && parsed.results.every(r => r.passed);
        resolve({
          success: true,
          passed: allPassed,
          testResults: parsed.results,
          durationMs
        });
      } catch (e) {
        resolve({
          success: false,
          error: stderr || 'Failed to evaluate JavaScript output.',
          durationMs,
          passed: false,
          testResults: []
        });
      }
    });
  });
}

/**
 * Executes Python user code against test cases in an isolated subprocess.
 */
async function executePythonSafely(userCode, testCases = [], timeoutMs = 3500) {
  const pyBin = resolvePythonBinary();
  if (!pyBin) {
    return {
      success: false,
      error: 'Python 3 runtime was not found on this machine. Switched to diagnostic multiple-choice mode.',
      needsFallback: true
    };
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerlab_trial_'));
  const scriptPath = path.join(tempDir, 'solution.py');

  const harnessLines = [
    "# CareerLab Isolated Execution Harness",
    "import sys, json, math",
    "",
    "def _compare_val(actual, expected):",
    "    if actual is None or expected is None or isinstance(actual, bool) or isinstance(expected, bool):",
    "        return actual is expected",
    "    if isinstance(actual, (int, float)) and isinstance(expected, (int, float)):",
    "        return abs(float(actual) - float(expected)) < 0.001",
    "    if isinstance(actual, list) and isinstance(expected, list) and len(actual) == len(expected):",
    "        return all(_compare_val(a, b) for a, b in zip(actual, expected))",
    "    if isinstance(actual, dict) and isinstance(expected, dict) and set(actual.keys()) == set(expected.keys()):",
    "        return all(_compare_val(actual[k], expected[k]) for k in actual)",
    "    return actual == expected",
    "",
    "def _compare(actual, expected_json):",
    "    return _compare_val(actual, json.loads(expected_json))",
    "",
    userCode,
    "",
    "results = []"
  ];

  testCases.forEach((tc, idx) => {
    harnessLines.push(`try:`);
    harnessLines.push(`    res = ${tc.call}`);
    harnessLines.push(`    expected_str = ${JSON.stringify(tc.expected)}`);
    harnessLines.push(`    passed = _compare(res, expected_str)`);
    harnessLines.push(`    actual_str = json.dumps(res, sort_keys=True) if isinstance(res, (dict, list)) else str(round(res, 4) if isinstance(res, float) else res)`);
    harnessLines.push(`    results.append({'testIndex': ${idx}, 'input': ${JSON.stringify(tc.call)}, 'passed': passed, 'actual': actual_str, 'expected': expected_str})`);
    harnessLines.push(`except Exception as e:`);
    harnessLines.push(`    results.append({'testIndex': ${idx}, 'input': ${JSON.stringify(tc.call)}, 'passed': False, 'error': str(e), 'expected': ${JSON.stringify(tc.expected)}})`);
  });

  harnessLines.push(`print(json.dumps(results))`);
  fs.writeFileSync(scriptPath, harnessLines.join('\n'), 'utf-8');

  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let isFinished = false;

    const pyProcess = spawn(pyBin, ['-I', scriptPath], {
      cwd: tempDir,
      timeout: timeoutMs,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    pyProcess.stdout.on('data', data => { stdout += data.toString(); });
    pyProcess.stderr.on('data', data => { stderr += data.toString(); });

    pyProcess.on('error', (err) => {
      if (isFinished) return;
      isFinished = true;
      cleanupTemp(tempDir);
      resolve({
        success: false,
        error: `Python runner unavailable: ${err.message}.`,
        needsFallback: true
      });
    });

    pyProcess.on('close', (code) => {
      if (isFinished) return;
      isFinished = true;
      const durationMs = Date.now() - startTime;
      cleanupTemp(tempDir);

      if (code !== 0 && !stdout) {
        return resolve({
          success: false,
          error: stderr || `Syntax or runtime error (exit code ${code})`,
          durationMs,
          passed: false,
          testResults: []
        });
      }

      try {
        const parsedResults = JSON.parse(stdout.trim());
        const allPassed = parsedResults.length > 0 && parsedResults.every(t => t.passed);
        resolve({
          success: true,
          passed: allPassed,
          testResults: parsedResults,
          durationMs
        });
      } catch (err) {
        resolve({
          success: false,
          error: stderr || stdout || 'Failed to parse test output.',
          durationMs,
          passed: false,
          testResults: []
        });
      }
    });
  });
}

async function executeCodeSafely(language, userCode, testCases = [], timeoutMs = 3500) {
  if ((language || '').toLowerCase() === 'javascript' || (language || '').toLowerCase() === 'js') {
    return executeJavaScriptSafely(userCode, testCases, timeoutMs);
  }
  return executePythonSafely(userCode, testCases, timeoutMs);
}

/**
 * Calculates updated Elo rating based on trial difficulty and performance.
 */
function updateEloRating(currentElo = 1000, trialBaseElo = 1000, actualScore = 1.0, kFactor = 32) {
  const expectedScore = 1 / (1 + Math.pow(10, (trialBaseElo - currentElo) / 400));
  const newElo = Math.round(currentElo + kFactor * (actualScore - expectedScore));
  return Math.max(600, Math.min(2200, newElo));
}

/**
 * Uses LLM layer strictly to review incorrect answers and diagnose specific misconception.
 * CODE strictly does grading; LLM only produces constructive pedagogical feedback.
 */
async function diagnoseMisconception(trial, userAnswer, isCorrect, testResults = [], executionError = null) {
  if (isCorrect) {
    return {
      misconceptionTag: null,
      explanation: trial.explanation || 'All test cases passed! Clean, accurate implementation.'
    };
  }

  // Predefined misconception mappings for reasoning options
  if (trial.misconceptions && typeof userAnswer === 'string' && trial.misconceptions[userAnswer]) {
    return {
      misconceptionTag: trial.misconceptions[userAnswer],
      explanation: trial.explanation
    };
  }

  // Deterministic code analysis hints before / alongside LLM
  let detectedCodeIssue = null;
  if (trial.type === 'coding' && typeof userAnswer === 'string') {
    const trimmed = userAnswer.trim();
    if (trimmed.endsWith('pass') || trimmed.includes('// Write your implementation') && trimmed.split('\n').length <= 5) {
      detectedCodeIssue = 'Incomplete-implementation: Starter stub returned undefined/None without logic.';
    } else if (executionError) {
      detectedCodeIssue = `Runtime/Syntax Error: ${executionError.split('\n').slice(-2).join(' ').slice(0, 120)}`;
    } else if (trial.id === 'trial-web-2' && !trimmed.includes('?') && !trimmed.includes('replace') && !trimmed.includes('slice') && !trimmed.includes('startsWith')) {
      detectedCodeIssue = trial.misconceptions?.leading_question_mark;
    } else if (trial.id === 'trial-aiml-2' && !trimmed.includes('0')) {
      detectedCodeIssue = trial.misconceptions?.zero_division;
    } else if (trial.id === 'trial-data-2' && !trimmed.includes('< 0') && !trimmed.includes('<0')) {
      detectedCodeIssue = trial.misconceptions?.negative_overlook;
    }
  }

  const prompt = `Student submitted an answer to the following technical trial:
Trial: ${trial.title} (${trial.careerTitle})
Scenario: ${trial.scenario}
Expected Core Concept: ${trial.targetSkill}
Student Input: ${typeof userAnswer === 'string' ? userAnswer.slice(0, 400) : JSON.stringify(userAnswer)}

Briefly identify the student's exact misconception and provide 1 encouraging corrective takeaway.
Respond in JSON with schema:
{ "identifiedMisconception": "string", "explanation": "string", "keyTakeaway": "string" }`;

  const review = await generateJson({
    task: 'misconception_review',
    prompt,
    systemPrompt: 'You are an encouraging pedagogical code mentor. Diagnose misconceptions concisely in JSON.',
    fallbackData: {
      identifiedMisconception: detectedCodeIssue || `Edge-case handling in ${trial.targetSkill}`,
      explanation: trial.explanation || `Review how your ${trial.targetSkill} logic handles boundary inputs (empty inputs, leading characters, or zero values) and compare actual vs expected test outputs below.`,
      keyTakeaway: `Trace each failing test input step-by-step in ${trial.targetSkill}.`
    }
  });

  return {
    misconceptionTag: detectedCodeIssue || review.identifiedMisconception || `Boundary condition in ${trial.targetSkill}`,
    explanation: review.explanation || trial.explanation || 'Review fundamental definitions and check boundary conditions.'
  };
}

module.exports = {
  resolvePythonBinary,
  executePythonSafely,
  executeJavaScriptSafely,
  executeCodeSafely,
  updateEloRating,
  diagnoseMisconception
};
