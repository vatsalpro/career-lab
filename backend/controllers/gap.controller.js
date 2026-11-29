const { analyzeSkillGapWithModel } = require('../services/gapEngine.service');
const { simulateWhatIf } = require('../services/whatIfSimulator.service');
const { db } = require('../config/db');

function resolveDefaultRoleForUser(userId) {
  const fitMap = db.findOne('fitMaps', { userId });
  if (fitMap && fitMap.recommendedRoleId) {
    return fitMap.recommendedRoleId;
  }
  const profile = db.findOne('profiles', { userId });
  if (profile && profile.targetRoleId) {
    return profile.targetRoleId;
  }
  return 'frontend-developer';
}

exports.analyzeGap = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const { roleId, targetRole } = req.body || {};

    const target = roleId || targetRole || resolveDefaultRoleForUser(userId);
    const gapResult = analyzeSkillGapWithModel(userId, target);

    const record = {
      userId,
      ...gapResult,
      createdAt: new Date().toISOString()
    };

    db.upsert('analyses', { userId, roleId: gapResult.roleId }, record);

    return res.json({
      success: true,
      message: 'Skill gap and readiness analysis computed successfully!',
      analysis: record
    });
  } catch (err) {
    console.error('Gap analysis error:', err);
    return res.status(500).json({
      success: false,
      message: 'Error computing skill gap analysis: ' + err.message
    });
  }
};

exports.getLatestAnalysis = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const analyses = db.find('analyses', { userId });
    const latest = analyses.length > 0 ? analyses[analyses.length - 1] : null;

    if (!latest) {
      const defaultRole = resolveDefaultRoleForUser(userId);
      const baseline = analyzeSkillGapWithModel(userId, defaultRole);
      return res.json({
        success: true,
        analysis: baseline
      });
    }

    return res.json({
      success: true,
      analysis: latest
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving analysis: ' + err.message });
  }
};

exports.runSimulation = async (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const { targetRoleId, hypotheticalSkills, simulatedHoursPerWeek } = req.body || {};

    const simulation = await simulateWhatIf({
      userId,
      targetRoleId: targetRoleId || resolveDefaultRoleForUser(userId),
      hypotheticalSkills: hypotheticalSkills || [],
      simulatedHoursPerWeek: simulatedHoursPerWeek || 12
    });

    return res.json({
      success: true,
      simulation
    });
  } catch (err) {
    console.error('Simulation error:', err);
    return res.status(500).json({
      success: false,
      message: 'Simulation calculation error: ' + err.message
    });
  }
};
