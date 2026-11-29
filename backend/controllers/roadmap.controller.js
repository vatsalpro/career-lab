const { generateRoadmap } = require('../services/roadmap.service');
const { db } = require('../config/db');

exports.createRoadmap = (req, res) => {
  try {
    const { missingSkills, weakSkills, targetRole, careerTrack, hoursPerWeek, targetWeeks, analysisId } = req.body;

    let mSkills = missingSkills || [];
    let wSkills = weakSkills || [];
    let role = targetRole || 'AI / Machine Learning Engineer';
    let track = careerTrack || 'AI/ML';

    // If analysisId is provided and lists are empty
    if (analysisId && mSkills.length === 0) {
      const analysis = db.findOne('analyses', { id: analysisId });
      if (analysis) {
        mSkills = analysis.missingSkills || [];
        wSkills = analysis.weakSkills || [];
        role = analysis.roleTitle || role;
        track = analysis.careerTrack || track;
      }
    }

    const roadmapData = generateRoadmap(mSkills, wSkills, role, {
      hoursPerWeek: hoursPerWeek || 10,
      targetWeeks: targetWeeks || 8,
      careerTrack: track
    });

    const totalTasks = roadmapData.weeks.reduce((acc, w) => acc + (w.tasks ? w.tasks.length : 0), 0);

    const roadmapRecord = {
      userId: req.user ? req.user.userId : 'guest',
      analysisId: analysisId || null,
      ...roadmapData,
      completedTasksCount: 0,
      totalTasksCount: totalTasks,
      progressPercentage: 0,
      createdAt: new Date().toISOString()
    };

    const savedRoadmap = db.insert('roadmaps', roadmapRecord);

    return res.json({
      success: true,
      message: 'Personalized time-fitted learning roadmap generated!',
      roadmap: savedRoadmap
    });
  } catch (err) {
    console.error('Roadmap error:', err);
    return res.status(500).json({
      success: false,
      message: 'Error generating learning roadmap: ' + err.message
    });
  }
};

exports.toggleTask = (req, res) => {
  try {
    const { roadmapId, taskId } = req.body;

    const roadmap = db.findOne('roadmaps', { id: roadmapId });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    }

    let found = false;
    let completedCount = 0;
    let totalCount = 0;

    for (const week of roadmap.weeks) {
      for (const task of week.tasks) {
        totalCount++;
        if (task.id === taskId) {
          task.completed = !task.completed;
          found = true;
        }
        if (task.completed) completedCount++;
      }
    }

    if (!found) {
      return res.status(404).json({ success: false, message: 'Task ID not found in roadmap.' });
    }

    const progressPercentage = Math.round((completedCount / (totalCount || 1)) * 100);

    const updated = db.update('roadmaps', { id: roadmapId }, {
      weeks: roadmap.weeks,
      completedTasksCount: completedCount,
      totalTasksCount: totalCount,
      progressPercentage,
      updatedAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: 'Task updated successfully!',
      roadmap: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating task.' });
  }
};

// Re-plan roadmap when student is behind or ahead of schedule (Ported from TDW roadmap-adjuster.ts)
exports.replanRoadmap = (req, res) => {
  try {
    const { roadmapId, newHoursPerWeek, newTargetWeeks } = req.body;
    const roadmap = db.findOne('roadmaps', { id: roadmapId });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found.' });
    }

    const hpw = Number(newHoursPerWeek) || roadmap.hoursPerWeek || 10;
    const tw = Number(newTargetWeeks) || roadmap.targetWeeks || 8;

    // Filter uncompleted tasks and recalculate schedule
    const completedTasks = [];
    const pendingTasks = [];

    for (const week of roadmap.weeks) {
      for (const task of week.tasks) {
        if (task.completed) completedTasks.push(task);
        else pendingTasks.push(task);
      }
    }

    // Regroup pending tasks by hoursPerWeek
    const newWeeks = [];
    let weekIndex = 1;
    let weekAccum = 0;
    let currTasks = [];

    for (const task of pendingTasks) {
      if (weekAccum + task.hours > hpw && currTasks.length > 0) {
        newWeeks.push({
          weekNumber: weekIndex,
          title: `Week ${weekIndex}: Re-adjusted Milestone`,
          focusSkills: Array.from(new Set(currTasks.map(t => t.skill))),
          estimatedHours: weekAccum,
          tasks: currTasks
        });
        weekIndex++;
        weekAccum = 0;
        currTasks = [];
      }
      currTasks.push(task);
      weekAccum += task.hours;
    }

    if (currTasks.length > 0) {
      newWeeks.push({
        weekNumber: weekIndex,
        title: `Week ${weekIndex}: Final Milestone`,
        focusSkills: Array.from(new Set(currTasks.map(t => t.skill))),
        estimatedHours: weekAccum,
        tasks: currTasks
      });
    }

    const totalHoursPending = pendingTasks.reduce((acc, t) => acc + t.hours, 0);
    const minWeeksNeeded = Math.ceil(totalHoursPending / hpw);

    const updated = db.update('roadmaps', { id: roadmapId }, {
      hoursPerWeek: hpw,
      targetWeeks: tw,
      weeks: newWeeks,
      totalTasksCount: completedTasks.length + pendingTasks.length,
      isRealistic: (hpw * tw) >= totalHoursPending,
      realityCheck: {
        isRealistic: (hpw * tw) >= totalHoursPending,
        message: (hpw * tw) >= totalHoursPending
          ? `Adjusted pace: ${newWeeks.length} weeks remaining at ${hpw} hrs/week.`
          : `At ${hpw} hrs/week, you realistically need ${minWeeksNeeded} weeks to complete remaining milestones.`
      },
      updatedAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: 'Roadmap re-planned successfully!',
      roadmap: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error replanning roadmap: ' + err.message });
  }
};

exports.getLatestRoadmap = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'guest';
    const roadmaps = db.find('roadmaps', { userId });
    const latest = roadmaps.length > 0 ? roadmaps[roadmaps.length - 1] : null;

    return res.json({
      success: true,
      roadmap: latest
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving roadmap.' });
  }
};
