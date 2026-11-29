const fs = require('fs');
const path = require('path');
const { resolveSkillDependencies } = require('./dependencyResolver.service');
const { normalizeSkill } = require('./skillNormalizer.service');

const RESOURCES_FILE = path.join(__dirname, '..', '..', 'data', 'resources.json');
const PROJECTS_FILE = path.join(__dirname, '..', '..', 'data', 'projects.json');

let curatedResources = {};
try {
  if (fs.existsSync(RESOURCES_FILE)) {
    curatedResources = JSON.parse(fs.readFileSync(RESOURCES_FILE, 'utf-8'));
  }
} catch (e) {
  console.warn('Failed to load curated resources:', e.message);
}

let curatedProjects = [];
try {
  if (fs.existsSync(PROJECTS_FILE)) {
    curatedProjects = JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf-8'));
  }
} catch (e) {
  console.warn('Failed to load curated projects:', e.message);
}

/**
 * Generates a prerequisite-ordered roadmap mathematically fitted to the student's time budget.
 */
function fitRoadmapToTimeBudget({
  missingSkills = [],
  weakSkills = [],
  targetRole = 'Software Engineer',
  careerTrack = 'Web',
  hoursPerWeek = 10,
  targetWeeks = 8
}) {
  const hpw = Math.max(2, Math.min(60, Number(hoursPerWeek) || 10));
  const tw = Math.max(1, Math.min(52, Number(targetWeeks) || 8));
  const totalAvailableHours = hpw * tw;

  // Combine missing and weak skills to sequence
  const skillItems = [...missingSkills, ...weakSkills];
  const skillNames = skillItems.map(s => (typeof s === 'string' ? s : s.name));

  // Weights map for Kahn's ordering priority
  const weightMap = new Map();
  skillItems.forEach(s => {
    const name = typeof s === 'string' ? s : s.name;
    const w = typeof s === 'object' ? s.weight || 0.2 : 0.2;
    weightMap.set(normalizeSkill(name), w);
  });

  // 1. Topological Prerequisite Sequencing (Ported from TDW)
  const sequencedSkills = resolveSkillDependencies(skillNames, undefined, weightMap);

  // 2. Compute Hours Required per Skill
  let totalRequiredHours = 0;
  const sequencedDetails = sequencedSkills.map(skillName => {
    const existing = skillItems.find(s => (typeof s === 'string' ? s : s.name) === skillName) || {};
    const baseHours = existing.hoursToLearn || (existing.status === 'weak' ? 15 : 28);
    totalRequiredHours += baseHours;

    // Attach curated resources only
    const canonical = normalizeSkill(skillName);
    const resource = curatedResources[canonical] || null;

    return {
      skillName: canonical,
      status: existing.status || 'missing',
      priority: existing.priority || 'High',
      hoursToLearn: baseHours,
      resource: resource ? {
        title: resource.title,
        docsUrl: resource.docsUrl,
        courseUrl: resource.courseUrl,
        provider: resource.provider
      } : null
    };
  });

  // 3. Reality Check Calculation (Code strictly computes)
  const minWeeksReady = Math.max(1, Math.ceil((totalRequiredHours * 0.85) / hpw));
  const maxWeeksReady = Math.max(minWeeksReady, Math.ceil((totalRequiredHours * 1.25) / hpw));
  const timeToReadyRange = `${minWeeksReady} - ${maxWeeksReady} Weeks`;

  const isRealistic = totalAvailableHours >= (totalRequiredHours * 0.9);
  let realityCheckMessage = '';
  let realisticAlternative = null;

  if (!isRealistic) {
    realityCheckMessage = `Unrealistic time budget: Target of ${tw} weeks at ${hpw} hrs/week provides ${totalAvailableHours} study hours, but mastering these competencies requires ~${totalRequiredHours} hours. At ${hpw} hrs/week, you will realistically need ${minWeeksReady} - ${maxWeeksReady} weeks.`;
    realisticAlternative = {
      recommendedHoursPerWeek: Math.ceil(totalRequiredHours / tw),
      recommendedWeeks: maxWeeksReady,
      adjustedPlanDescription: `Increase study commitment to ${Math.ceil(totalRequiredHours / tw)} hrs/week to hit your ${tw}-week deadline, or pace over ${maxWeeksReady} weeks at your current ${hpw} hrs/week.`
    };
  } else {
    realityCheckMessage = `Your target budget of ${tw} weeks (${totalAvailableHours} total study hours) comfortably covers the ~${totalRequiredHours} hours needed to close all identified skill gaps.`;
    realisticAlternative = {
      recommendedHoursPerWeek: hpw,
      recommendedWeeks: tw,
      adjustedPlanDescription: 'On track! Pacing aligns with target career readiness goals.'
    };
  }

  // 4. Distribute into weekly milestones
  const weeks = [];
  let currentWeekNum = 1;
  let accumulatedHoursInWeek = 0;
  let currentWeekTasks = [];
  let currentSkillIndex = 0;

  for (const skill of sequencedDetails) {
    let remainingSkillHours = skill.hoursToLearn;

    // Build milestone tasks for this skill
    const skillTasks = [
      {
        id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_theory`,
        title: `Core Foundations: Master ${skill.skillName}`,
        description: `Read official documentation and complete introductory exercises for ${skill.skillName}.`,
        skill: skill.skillName,
        completed: false,
        resource: skill.resource,
        hours: Math.round(skill.hoursToLearn * 0.4)
      },
      {
        id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_practice`,
        title: `Hands-on Lab: ${skill.skillName} Implementation`,
        description: `Build functional code examples testing edge cases and API integration.`,
        skill: skill.skillName,
        completed: false,
        resource: skill.resource,
        hours: Math.round(skill.hoursToLearn * 0.6)
      }
    ];

    skillTasks.forEach(task => {
      if (accumulatedHoursInWeek + task.hours > hpw && currentWeekTasks.length > 0) {
        weeks.push({
          weekNumber: currentWeekNum,
          title: `Week ${currentWeekNum}: Core Competency Acceleration`,
          focusSkills: Array.from(new Set(currentWeekTasks.map(t => t.skill))),
          estimatedHours: accumulatedHoursInWeek,
          tasks: currentWeekTasks
        });
        currentWeekNum++;
        accumulatedHoursInWeek = 0;
        currentWeekTasks = [];
      }
      currentWeekTasks.push(task);
      accumulatedHoursInWeek += task.hours;
    });
  }

  if (currentWeekTasks.length > 0) {
    weeks.push({
      weekNumber: currentWeekNum,
      title: `Week ${currentWeekNum}: Capstone Implementation & Review`,
      focusSkills: Array.from(new Set(currentWeekTasks.map(t => t.skill))),
      estimatedHours: accumulatedHoursInWeek,
      tasks: currentWeekTasks
    });
  }

  // 5. Attach matched portfolio project recommendation from projects.json
  const relevantProjects = curatedProjects.filter(p =>
    p.careerTrack.toLowerCase() === careerTrack.toLowerCase() ||
    p.targetSkills.some(ts => sequencedSkills.includes(ts))
  );

  return {
    targetRole,
    careerTrack,
    hoursPerWeek: hpw,
    targetWeeks: tw,
    totalAvailableHours,
    totalRequiredHours,
    timeToReadyRange,
    isRealistic,
    realityCheck: {
      isRealistic,
      message: realityCheckMessage,
      realisticAlternative
    },
    sequencedSkills: sequencedDetails,
    weeks,
    recommendedProject: relevantProjects[0] || curatedProjects[0]
  };
}

module.exports = {
  fitRoadmapToTimeBudget
};
