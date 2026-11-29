const { db } = require('../config/db');
const { generateJson } = require('../llm/llmClient');

const TRACKS = ['Web', 'Data', 'AI/ML'];

const TRACK_META = {
  'Web': {
    defaultRoleId: 'frontend-developer',
    defaultRoleTitle: 'Frontend / Full-Stack Web Developer',
    domainStrengthText: 'event-driven JavaScript runtime mechanics, asynchronous state flows, and clean HTTP/API contract handling',
    adviceText: 'Turn your web runtime intuition into a deployed React + Node/Express application with responsive UI states and clean REST endpoints.'
  },
  'Data': {
    defaultRoleId: 'data-analyst',
    defaultRoleTitle: 'Data Analyst / Data Scientist',
    domainStrengthText: 'relational SQL predicate logic, data sanitization pipelines, and statistical edge-case reasoning',
    adviceText: 'Build an end-to-end SQL + Python analytics project with cohort queries, outlier-safe cleaning, and clear executive visualizations.'
  },
  'AI/ML': {
    defaultRoleId: 'ai-ml-engineer',
    defaultRoleTitle: 'AI / Machine Learning Engineer',
    domainStrengthText: 'model generalization diagnostics, vector similarity math, and algorithmic optimization',
    adviceText: 'Translate your conceptual ML diagnostics into reproducible training/evaluation pipelines and grounded RAG applications.'
  }
};

/**
 * Computes career fit map across all 3 tracks based on trial telemetry and student profile.
 */
async function computeCareerFitMap(userId) {
  const attempts = db.find('trialAttempts', { userId }) || [];
  const profile = db.findOne('profiles', { userId }) || {};

  const preferredTrack = profile.preferredTrack && TRACKS.includes(profile.preferredTrack)
    ? profile.preferredTrack
    : (profile.firstTrackOrder && TRACKS.includes(profile.firstTrackOrder) ? profile.firstTrackOrder : 'AI/ML');

  const trackScores = {};
  TRACKS.forEach(track => {
    trackScores[track] = { attempts: [] };
  });

  attempts.forEach(att => {
    if (trackScores[att.careerTrack]) {
      trackScores[att.careerTrack].attempts.push(att);
    }
  });

  const trackResults = [];

  for (const track of TRACKS) {
    const list = trackScores[track].attempts;
    const n = list.length;

    if (n === 0) {
      trackResults.push({
        track,
        hasCompletedTrials: false,
        compositeFitScore: 0,
        factorBreakdown: {
          performance: { score: 0, weight: 0.40, label: 'Accuracy & Correctness' },
          speed: { score: 0, weight: 0.20, label: 'Speed & Fluidity' },
          hintIndependence: { score: 0, weight: 0.20, label: 'Hint Independence' },
          enjoyment: { score: 0, weight: 0.20, label: 'Intrinsic Enjoyment' }
        },
        trialsCount: 0,
        recommendedRoleId: TRACK_META[track].defaultRoleId,
        recommendedRoleTitle: TRACK_META[track].defaultRoleTitle
      });
      continue;
    }

    // 1. Performance (Accuracy)
    const passedCount = list.filter(a => a.isCorrect).length;
    const performanceScore = Math.round((passedCount / n) * 100);

    // 2. Speed (Baseline = 45s optimal, gentle slope)
    const avgDuration = list.reduce((acc, a) => acc + (a.timeSpentSec || 45), 0) / n;
    const speedScore = Math.round(Math.max(25, Math.min(100, 100 - Math.max(0, avgDuration - 35) * 0.55)));

    // 3. Hint Independence
    const avgHints = list.reduce((acc, a) => acc + (a.hintsUsed || 0), 0) / n;
    const hintIndependenceScore = Math.round(Math.max(25, 100 - avgHints * 25));

    // 4. Enjoyment / Energy
    const energyMap = { fun: 100, okay: 68, draining: 32 };
    const avgEnergy = list.reduce((acc, a) => acc + (energyMap[a.energyRating] || 68), 0) / n;
    const enjoymentScore = Math.round(avgEnergy);

    // Code strictly computes composite Fit Score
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
        enjoyment: { score: enjoymentScore, weight: 0.20, label: 'Intrinsic Enjoyment' }
      },
      trialsCount: n,
      recommendedRoleId: TRACK_META[track].defaultRoleId,
      recommendedRoleTitle: TRACK_META[track].defaultRoleTitle
    });
  }

  // Sort: tracks WITH completed trials always rank above untested tracks; tie-break by preferredTrack
  trackResults.sort((a, b) => {
    if (a.hasCompletedTrials !== b.hasCompletedTrials) {
      return a.hasCompletedTrials ? -1 : 1;
    }
    if (b.compositeFitScore !== a.compositeFitScore) {
      return b.compositeFitScore - a.compositeFitScore;
    }
    if (a.track === preferredTrack) return -1;
    if (b.track === preferredTrack) return 1;
    return 0;
  });

  const topResult = trackResults[0];
  const topTrack = topResult.track;
  const topMeta = TRACK_META[topTrack] || TRACK_META['Web'];

  // Preserve explicit role choice if it belongs to topTrack
  let recommendedRoleId = topMeta.defaultRoleId;
  if (profile.targetRoleId) {
    if (topTrack === 'Web' && ['frontend-developer', 'fullstack-developer'].includes(profile.targetRoleId)) {
      recommendedRoleId = profile.targetRoleId;
    } else if (topTrack === 'Data' && ['data-analyst', 'data-scientist'].includes(profile.targetRoleId)) {
      recommendedRoleId = profile.targetRoleId;
    } else if (topTrack === 'AI/ML' && ['ai-ml-engineer', 'ai-app-developer'].includes(profile.targetRoleId)) {
      recommendedRoleId = profile.targetRoleId;
    }
  }

  const testedTracks = trackResults.filter(t => t.hasCompletedTrials);
  const dynamicFallback = {
    summary: testedTracks.length > 0
      ? `Across ${attempts.length} completed hands-on trial${attempts.length === 1 ? '' : 's'}, your strongest demonstrated fit is ${topTrack} (${topResult.compositeFitScore}% fit), driven by ${topResult.factorBreakdown.performance.score}% accuracy and ${topResult.factorBreakdown.enjoyment.score}% intrinsic energy on ${topMeta.domainStrengthText}.`
      : `You selected ${topTrack} as your starting focus. Complete the 2 hands-on ${topTrack} mini-trials (or all 6 trials across Web, Data, and AI/ML) to calibrate your verified Fit Map.`,
    topCareerTrack: topTrack,
    earlySignalDisclaimer: 'Early Signal: Derived from short hands-on diagnostic mini-trials. Retake trials or complete untried tracks to refine your calibration.',
    trackFitHighlights: trackResults.map(t => ({
      track: t.track,
      fitScore: t.compositeFitScore,
      verdict: !t.hasCompletedTrials
        ? 'Not Tested Yet (2 mini-trials available)'
        : t.compositeFitScore >= 80
        ? 'Strong Natural Fit'
        : t.compositeFitScore >= 60
        ? 'Promising Foundation'
        : 'Developing Signal',
      reasoning: !t.hasCompletedTrials
        ? `Take the 2 ${t.track} trials anytime to compare your hands-on fit against ${topTrack}.`
        : `${t.factorBreakdown.performance.score}% accuracy, ${t.factorBreakdown.hintIndependence.score}% hint independence, and ${t.factorBreakdown.enjoyment.score}% enjoyment across ${t.trialsCount} trial${t.trialsCount > 1 ? 's' : ''}.`
    })),
    recommendedFirstRole: topMeta.defaultRoleTitle,
    keyAdvice: topMeta.adviceText
  };

  const prompt = `Student completed hands-on CareerLab trials:
Results:
${trackResults.map(t => `- ${t.track}: ${t.hasCompletedTrials ? `Fit ${t.compositeFitScore}% (Accuracy: ${t.factorBreakdown.performance.score}%, Speed: ${t.factorBreakdown.speed.score}%, Independence: ${t.factorBreakdown.hintIndependence.score}%, Enjoyment: ${t.factorBreakdown.enjoyment.score}%)` : 'Not attempted yet'}`).join('\n')}

Top Recommended Track: ${topTrack}
Total Trials Completed: ${attempts.length}

Explain why ${topTrack} is their top match based on these exact numbers. Respond in JSON:
{
  "summary": "string",
  "topCareerTrack": "${topTrack}",
  "earlySignalDisclaimer": "string",
  "trackFitHighlights": [ { "track": "string", "fitScore": number, "verdict": "string", "reasoning": "string" } ],
  "recommendedFirstRole": "string",
  "keyAdvice": "string"
}`;

  const explanation = await generateJson({
    task: 'fit_explanation',
    prompt,
    systemPrompt: 'You are a career fit reasoning engine. Ground every statement in the student trial telemetry.',
    fallbackData: dynamicFallback
  });

  const fitMapRecord = {
    userId,
    topTrack,
    topFitScore: topResult.compositeFitScore,
    recommendedRoleId,
    recommendedRoleTitle: topMeta.defaultRoleTitle,
    totalAttemptsCount: attempts.length,
    testedTracksCount: testedTracks.length,
    trackResults,
    explanation,
    disclaimer: 'Early Signal: Derived from short diagnostic mini-trials. Retake trials or explore remaining tracks to continuously refine your signal.',
    updatedAt: new Date().toISOString()
  };

  db.upsert('fitMaps', { userId }, fitMapRecord);
  return fitMapRecord;
}

module.exports = {
  computeCareerFitMap,
  TRACK_META
};
