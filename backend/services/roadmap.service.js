const { fitRoadmapToTimeBudget } = require('./timeFitter.service');

function generateRoadmap(missingSkills = [], weakSkills = [], targetRole = 'Software Engineer', options = {}) {
  const { hoursPerWeek = 10, targetWeeks = 8, careerTrack = 'Web' } = options;
  return fitRoadmapToTimeBudget({
    missingSkills,
    weakSkills,
    targetRole,
    careerTrack,
    hoursPerWeek,
    targetWeeks
  });
}

module.exports = {
  generateRoadmap
};
