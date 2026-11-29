const { db } = require('../config/db');
const { generateJson } = require('../llm/llmClient');

const TRACKS = ['AI/ML', 'Data', 'Web'];

/**
 * Computes career fit map across all 3 tracks based on trial telemetry.
 */
async function computeCareerFitMap(userId) {
  const attempts = db.find('trialAttempts', { userId }) || [];

  const trackScores = {};
  TRACKS.forEach(track => {
    trackScores[track] = {
      attempts: [],
      performanceScore: 0,
      speedScore: 0,
      hintIndependenceScore: 0,
      enjoymentScore: 0,
      compositeFitScore: 0
    };
  });

  attempts.forEach(att => {
    const track = att.careerTrack;
    if (trackScores[track]) {
      trackScores[track].attempts.push(att);
    }
  });

  const trackResults = [];

  for (const track of TRACKS) {
    const data = trackScores[track];
    const n = data.attempts.length;

    if (n === 0) {
      // Default baseline when track trials not yet taken
      trackResults.push({
        track,
        hasCompletedTrials: false,
        compositeFitScore: 50,
        factorBreakdown: {
          performance: { score: 50, weight: 0.40, label: 'Accuracy' },
          speed: { score: 50, weight: 0.20, label: 'Speed & Fluidity' },
          hintIndependence: { score: 50, weight: 0.20, label: 'Hint Independence' },
          enjoyment: { score: 50, weight: 0.20, label: 'Energy & Enjoyment' }
        },
        trialsCount: 0
      });
      continue;
    }

    // 1. Performance (Accuracy)
    const passedCount = data.attempts.filter(a => a.isCorrect).length;
    const performanceScore = Math.round((passedCount / n) * 100);

    // 2. Speed (Baseline = 120s per trial)
    const avgDuration = data.attempts.reduce((acc, a) => acc + (a.timeSpentSec || 60), 0) / n;
    let speedScore = Math.round(Math.max(20, Math.min(100, 100 - (avgDuration - 45) * 0.6)));

    // 3. Hint Independence
    const avgHints = data.attempts.reduce((acc, a) => acc + (a.hintsUsed || 0), 0) / n;
    const hintIndependenceScore = Math.round(Math.max(20, 100 - avgHints * 25));

    // 4. Enjoyment / Energy
    const energyMap = { fun: 100, okay: 65, draining: 30 };
    const avgEnergy = data.attempts.reduce((acc, a) => acc + (energyMap[a.energyRating] || 65), 0) / n;
    const enjoymentScore = Math.round(avgEnergy);

    // Composite Calculation (Design Rule: Code computes scores strictly)
    const compositeFitScore = Math.round(
      0.40 * performanceScore +
      0.20 * speedScore +
      0.20 * hintIndependenceScore +
      0.20 * enjoymentScore
    );

    trackResults.push({
      track,
      hasCompletedTrials: true,
      compositeFitScore,
      factorBreakdown: {
        performance: { score: performanceScore, weight: 0.40, label: 'Accuracy & Correctness' },
        speed: { score: speedScore, weight: 0.20, label: 'Speed & Fluidity' },
        hintIndependence: { score: hintIndependenceScore, weight: 0.20, label: 'Hint Independence' },
        enjoyment: { score: enjoymentScore, weight: 0.20, label: 'Energy & Enjoyment' }
      },
      trialsCount: n
    });
  }

  // Sort descending by composite fit score
  trackResults.sort((a, b) => b.compositeFitScore - a.compositeFitScore);
  const topTrack = trackResults[0];

  // Request LLM Explanation (LLM writes language and pedagogical insights, not scores)
  const prompt = `Student completed hands-on CareerLab trials across 3 career tracks:
Results:
${trackResults.map(t => `- ${t.track}: Fit ${t.compositeFitScore}% (Performance: ${t.factorBreakdown.performance.score}%, Speed: ${t.factorBreakdown.speed.score}%, Independence: ${t.factorBreakdown.hintIndependence.score}%, Enjoyment: ${t.factorBreakdown.enjoyment.score}%)`).join('\n')}

Top Recommended Track: ${topTrack.track}
Total Trials Logged: ${attempts.length}

Provide an encouraging, objective explanation of their fit factors. Include clear rationale for why ${topTrack.track} is currently their highest-fit domain.
Respond in JSON matching schema:
{
  "summary": "string",
  "topCareerTrack": "string",
  "earlySignalDisclaimer": "string",
  "trackFitHighlights": [ { "track": "string", "fitScore": number, "verdict": "string", "reasoning": "string" } ],
  "recommendedFirstRole": "string",
  "keyAdvice": "string"
}`;

  const explanation = await generateJson({
    task: 'fit_explanation',
    prompt,
    systemPrompt: 'You are a career fit reasoning engine. Provide objective factor-grounded feedback in JSON.'
  });

  const fitMapRecord = {
    userId,
    topTrack: topTrack.track,
    topFitScore: topTrack.compositeFitScore,
    trackResults,
    explanation,
    disclaimer: 'Early Signal: Derived from short diagnostic mini-trials. Retake trials or build portfolio projects to continuously refine your signal.',
    updatedAt: new Date().toISOString()
  };

  db.upsert('fitMaps', { userId }, fitMapRecord);

  return fitMapRecord;
}

module.exports = {
  computeCareerFitMap
};
