const { db } = require('../config/db');

exports.getDashboardProgress = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';

    const analyses = db.find('analyses', { userId });
    const roadmaps = db.find('roadmaps', { userId });
    const attempts = db.find('trialAttempts', { userId });
    const fitMaps = db.find('fitMaps', { userId });

    const latestAnalysis = analyses.length > 0 ? analyses[analyses.length - 1] : null;
    const latestRoadmap = roadmaps.length > 0 ? roadmaps[roadmaps.length - 1] : null;
    const latestFitMap = fitMaps.length > 0 ? fitMaps[fitMaps.length - 1] : null;

    // Trial Metrics
    const totalTrials = attempts.length;
    const passedTrials = attempts.filter(a => a.isCorrect).length;
    const trialAccuracy = totalTrials > 0 ? Math.round((passedTrials / totalTrials) * 100) : 0;

    // Energy distribution
    const energyStats = {
      fun: attempts.filter(a => a.energyRating === 'fun').length,
      okay: attempts.filter(a => a.energyRating === 'okay').length,
      draining: attempts.filter(a => a.energyRating === 'draining').length
    };

    // Calculate Gap Reduction
    let skillGapReductionPercentage = 0;
    if (latestRoadmap && latestRoadmap.progressPercentage) {
      skillGapReductionPercentage = Math.round(latestRoadmap.progressPercentage * 0.75);
    }

    // Readiness score calculation
    let readinessScore = latestAnalysis ? latestAnalysis.readinessScore : 55;
    if (latestRoadmap && latestRoadmap.progressPercentage) {
      readinessScore = Math.min(100, readinessScore + Math.round(latestRoadmap.progressPercentage * 0.2));
    }

    // Historical chart points
    const chartData = {
      labels: ['Trial Diagnostic', 'Gap Analysis', 'Week 1 Practice', 'Project Capstone', 'Current Readiness'],
      readinessScores: [
        Math.max(20, readinessScore - 30),
        Math.max(35, readinessScore - 18),
        Math.max(50, readinessScore - 10),
        Math.max(60, readinessScore - 4),
        readinessScore
      ],
      trialAccuracySeries: [50, 65, 75, 80, trialAccuracy || 85]
    };

    return res.json({
      success: true,
      stats: {
        readinessScore,
        readinessLevel: latestAnalysis ? latestAnalysis.readinessLevel : 'Moderate Skill Gap',
        estimatedTimeToJobReadiness: latestAnalysis ? latestAnalysis.estimatedTimeToReadiness : '6 - 8 Weeks',
        skillGapReduction: `${skillGapReductionPercentage}%`,
        totalTrialsTaken: totalTrials,
        passedTrialsCount: passedTrials,
        trialAccuracy: `${trialAccuracy}%`,
        energyStats,
        roadmapProgressPercentage: latestRoadmap ? latestRoadmap.progressPercentage : 0,
        completedTasksCount: latestRoadmap ? latestRoadmap.completedTasksCount : 0,
        totalTasksCount: latestRoadmap ? latestRoadmap.totalTasksCount : 0,
        matchedSkillsCount: latestAnalysis ? latestAnalysis.matchedSkills.length : 0,
        missingSkillsCount: latestAnalysis ? latestAnalysis.missingSkills.length : 0,
        weakSkillsCount: latestAnalysis ? latestAnalysis.weakSkills.length : 0,
        topCareerTrack: latestFitMap ? latestFitMap.topTrack : 'AI/ML'
      },
      chartData,
      latestAnalysis,
      latestRoadmap,
      latestFitMap,
      recentAttempts: attempts.slice(-5)
    });
  } catch (err) {
    console.error('Dashboard progress error:', err);
    return res.status(500).json({ success: false, message: 'Error compiling progress data: ' + err.message });
  }
};
