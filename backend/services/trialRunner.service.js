const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { generateJson } = require('../llm/llmClient');

const PYTHON_BIN = process.env.PYTHON_PATH || 'python';

/**
 * Executes Python user code against test cases in an isolated subprocess.
 */
async function executePythonSafely(userCode, testCases = [], timeoutMs = 3000) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerlab_trial_'));
  const scriptPath = path.join(tempDir, 'solution.py');

  // Build Python test harness
  const harnessLines = [
    "# CareerLab Isolated Execution Harness",
    "import sys, json, math",
    "",
    userCode,
    "",
    "results = []"
  ];

  testCases.forEach((tc, idx) => {
    harnessLines.push(`try:`);
    harnessLines.push(`    res = ${tc.call}`);
    harnessLines.push(`    # Format to match expected string or json representation`);
    harnessLines.push(`    if isinstance(res, (dict, list)):`);
    harnessLines.push(`        res_str = json.dumps(res, sort_keys=True)`);
    harnessLines.push(`    elif isinstance(res, float):`);
    harnessLines.push(`        res_str = str(round(res, 4))`);
    harnessLines.push(`    else:`);
    harnessLines.push(`        res_str = str(res)`);
    harnessLines.push(`    expected_str = ${JSON.stringify(tc.expected)}`);
    harnessLines.push(`    passed = (res_str == expected_str) or (isinstance(res, float) and abs(float(res_str) - float(expected_str)) < 0.001)`);
    harnessLines.push(`    results.append({'testIndex': ${idx}, 'passed': passed, 'actual': res_str, 'expected': expected_str})`);
    harnessLines.push(`except Exception as e:`);
    harnessLines.push(`    results.append({'testIndex': ${idx}, 'passed': False, 'error': str(e), 'expected': ${JSON.stringify(tc.expected)}})`);
  });

  harnessLines.push(`print(json.dumps(results))`);
  fs.writeFileSync(scriptPath, harnessLines.join('\n'), 'utf-8');

  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let isFinished = false;

    // Use isolated mode flag -I to prevent loading local site packages or inheriting custom env
    const pyProcess = spawn(PYTHON_BIN, ['-I', scriptPath], {
      cwd: tempDir,
      timeout: timeoutMs,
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
        error: `Python runner unavailable: ${err.message}. You can complete this trial via the alternative diagnostic option.`,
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
          error: stderr || `Execution error (code ${code})`,
          durationMs,
          passed: false,
          testResults: []
        });
      }

      try {
        const parsedResults = JSON.parse(stdout.trim());
        const allPassed = parsedResults.every(t => t.passed);
        resolve({
          success: true,
          passed: allPassed,
          testResults: parsedResults,
          durationMs
        });
      } catch (err) {
        resolve({
          success: false,
          error: `Output parsing error: ${stderr || stdout}`,
          durationMs,
          passed: false,
          testResults: []
        });
      }
    });
  });
}

function cleanupTemp(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch (e) {
    // ignore
  }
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
async function diagnoseMisconception(trial, userAnswer, isCorrect) {
  if (isCorrect) {
    return {
      misconceptionTag: null,
      explanation: trial.explanation || 'Solution correctly implemented and validated.'
    };
  }

  // If trial has predefined misconception mappings
  if (trial.type === 'reasoning' && trial.misconceptions && trial.misconceptions[userAnswer]) {
    return {
      misconceptionTag: trial.misconceptions[userAnswer],
      explanation: trial.explanation
    };
  }

  // Call LLM with fallback
  const prompt = `Student submitted an answer to the following technical trial:
Trial: ${trial.title} (${trial.careerTitle})
Scenario: ${trial.scenario}
Expected Core Concept: ${trial.targetSkill}
Student Input / Choice: ${typeof userAnswer === 'string' ? userAnswer : JSON.stringify(userAnswer)}

Briefly identify the student's exact misconception and provide 1 encouraging corrective takeaway.
Respond in JSON with schema:
{ "identifiedMisconception": "string", "explanation": "string", "keyTakeaway": "string" }`;

  const review = await generateJson({
    task: 'misconception_review',
    prompt,
    systemPrompt: 'You are an encouraging pedagogical code mentor. Diagnose misconceptions concisely in JSON.'
  });

  return {
    misconceptionTag: review.identifiedMisconception || 'Algorithmic Nuance',
    explanation: review.explanation || trial.explanation || 'Review fundamental definitions and check boundary conditions.'
  };
}

module.exports = {
  executePythonSafely,
  updateEloRating,
  diagnoseMisconception
};
