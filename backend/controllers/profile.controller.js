const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth.middleware');
const { computeStudentSkillModel, getStudentSkillModel } = require('../services/skillModel.service');
const { normalizeSkill } = require('../services/skillNormalizer.service');

const PROJECTS_FILE = path.join(__dirname, '..', '..', 'data', 'projects.json');
const ROLES_FILE = path.join(__dirname, '..', '..', 'data', 'roles.json');

const TRACK_DEFAULT_ROLE = {
  'Web': 'frontend-developer',
  'Data': 'data-analyst',
  'AI/ML': 'ai-ml-engineer'
};

function inferTrackAndRole({ preferredTrack, targetRoleId, careerGoal = '', interests = [] }) {
  const roles = fs.existsSync(ROLES_FILE) ? JSON.parse(fs.readFileSync(ROLES_FILE, 'utf-8')) : [];

  // 1. If explicit targetRoleId was chosen and exists, honor it
  if (targetRoleId) {
    const matchedRole = roles.find(r => r.id === targetRoleId);
    if (matchedRole) {
      return {
        preferredTrack: preferredTrack || matchedRole.careerTrack,
        targetRoleId: matchedRole.id
      };
    }
  }

  // 2. If explicit preferredTrack is Web / Data / AI/ML
  if (preferredTrack && ['Web', 'Data', 'AI/ML'].includes(preferredTrack)) {
    const goalLower = (careerGoal || '').toLowerCase();
    let roleId = TRACK_DEFAULT_ROLE[preferredTrack];
    if (preferredTrack === 'Web' && (goalLower.includes('full') || goalLower.includes('backend') || goalLower.includes('node'))) {
      roleId = 'fullstack-developer';
    } else if (preferredTrack === 'Data' && goalLower.includes('scien')) {
      roleId = 'data-scientist';
    } else if (preferredTrack === 'AI/ML' && (goalLower.includes('llm') || goalLower.includes('app') || goalLower.includes('genai'))) {
      roleId = 'ai-app-developer';
    }
    return { preferredTrack, targetRoleId: roleId };
  }

  // 3. Infer from careerGoal text + interests order
  const combined = `${careerGoal} ${(interests || []).join(' ')}`.toLowerCase();
  const goalLower = (careerGoal || '').toLowerCase();

  if (goalLower.includes('web') || goalLower.includes('frontend') || goalLower.includes('full-stack') || goalLower.includes('fullstack') || goalLower.includes('react')) {
    return {
      preferredTrack: 'Web',
      targetRoleId: (goalLower.includes('full') || goalLower.includes('backend')) ? 'fullstack-developer' : 'frontend-developer'
    };
  }
  if (goalLower.includes('data') || goalLower.includes('sql') || goalLower.includes('analyst') || goalLower.includes('analytics')) {
    return {
      preferredTrack: 'Data',
      targetRoleId: goalLower.includes('scien') ? 'data-scientist' : 'data-analyst'
    };
  }
  if (goalLower.includes('ai') || goalLower.includes('ml') || goalLower.includes('machine learning')) {
    return {
      preferredTrack: 'AI/ML',
      targetRoleId: goalLower.includes('llm') ? 'ai-app-developer' : 'ai-ml-engineer'
    };
  }

  // Check first interest selected by student
  const firstInterest = ((interests || [])[0] || '').toLowerCase();
  if (firstInterest.includes('web')) {
    return { preferredTrack: preferredTrack === 'Explore' ? 'Explore' : 'Web', firstTrackOrder: 'Web', targetRoleId: 'frontend-developer' };
  }
  if (firstInterest.includes('data')) {
    return { preferredTrack: preferredTrack === 'Explore' ? 'Explore' : 'Data', firstTrackOrder: 'Data', targetRoleId: 'data-analyst' };
  }
  if (firstInterest.includes('ai') || firstInterest.includes('machine')) {
    return { preferredTrack: preferredTrack === 'Explore' ? 'Explore' : 'AI/ML', firstTrackOrder: 'AI/ML', targetRoleId: 'ai-ml-engineer' };
  }

  if (combined.includes('web')) {
    return { preferredTrack: preferredTrack || 'Web', firstTrackOrder: 'Web', targetRoleId: 'frontend-developer' };
  }
  if (combined.includes('data')) {
    return { preferredTrack: preferredTrack || 'Data', firstTrackOrder: 'Data', targetRoleId: 'data-analyst' };
  }

  return {
    preferredTrack: preferredTrack || 'Explore',
    firstTrackOrder: 'AI/ML',
    targetRoleId: 'ai-ml-engineer'
  };
}

exports.saveProfile = (req, res) => {
  try {
    const {
      name = 'Student Explorer',
      degree = 'B.Tech',
      year = '2nd Year',
      branch = 'Computer Science',
      interests = [],
      selfReportedSkills = [],
      preferredTrack,
      targetRoleId,
      careerGoal = '',
      hoursPerWeek = 12,
      targetWeeks = 8,
      resetSession = true
    } = req.body || {};

    const inferred = inferTrackAndRole({ preferredTrack, targetRoleId, careerGoal, interests });

    let userId = req.user ? req.user.userId : null;
    let token = null;
    let userRecord = null;

    if (resetSession || !userId) {
      userId = `student_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      userRecord = db.insert('users', {
        id: userId,
        name: name.trim() || 'Student Explorer',
        email: `${userId}@careerlab.local`,
        userRole: `${degree} • ${year}`,
        education: { degree, branch, year }
      });
      token = jwt.sign(
        { userId: userRecord.id, email: userRecord.email, name: userRecord.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
    } else {
      userRecord = db.update('users', { id: userId }, {
        name: name.trim() || 'Student Explorer',
        userRole: `${degree} • ${year}`,
        education: { degree, branch, year }
      }) || { id: userId, name: name.trim(), userRole: `${degree} • ${year}` };
    }

    const normalizedSkills = (selfReportedSkills || []).map(s => {
      if (typeof s === 'string') {
        return { name: s, level: 'Intermediate', confidence: 0.5 };
      }
      return {
        name: s.name,
        level: s.level || 'Intermediate',
        confidence: s.confidence || 0.5
      };
    });

    const profileData = {
      userId,
      name: name.trim() || 'Student Explorer',
      degree,
      year,
      branch,
      interests,
      selfReportedSkills: normalizedSkills,
      preferredTrack: inferred.preferredTrack,
      firstTrackOrder: inferred.firstTrackOrder || (inferred.preferredTrack !== 'Explore' ? inferred.preferredTrack : 'Web'),
      targetRoleId: inferred.targetRoleId,
      careerGoal: careerGoal || (inferred.preferredTrack === 'Explore' ? 'Exploring options via Career Trials' : `${inferred.preferredTrack} Career Path`),
      hoursPerWeek: Math.max(2, Math.min(50, Number(hoursPerWeek) || 12)),
      targetWeeks: Math.max(2, Math.min(52, Number(targetWeeks) || 8)),
      updatedAt: new Date().toISOString()
    };

    const savedProfile = db.upsert('profiles', { userId }, profileData);
    const skillModel = computeStudentSkillModel(userId);

    // Sign stateless profileSnapshot into JWT so serverless cold starts preserve custom profiles
    token = jwt.sign(
      {
        userId: userRecord.id,
        email: userRecord.email || `${userRecord.id}@careerlab.local`,
        name: userRecord.name,
        profileSnapshot: {
          name: profileData.name,
          degree: profileData.degree,
          year: profileData.year,
          branch: profileData.branch,
          interests: profileData.interests,
          selfReportedSkills: profileData.selfReportedSkills,
          preferredTrack: profileData.preferredTrack,
          firstTrackOrder: profileData.firstTrackOrder,
          targetRoleId: profileData.targetRoleId,
          careerGoal: profileData.careerGoal,
          hoursPerWeek: profileData.hoursPerWeek,
          targetWeeks: profileData.targetWeeks
        }
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Student profile saved!',
      token,
      user: {
        id: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        role: userRecord.userRole
      },
      profile: savedProfile,
      skillModel
    });
  } catch (err) {
    console.error('Save profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to save student profile: ' + err.message
    });
  }
};

exports.getProfile = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const profile = db.findOne('profiles', { userId }) || db.findOne('profiles', { userId: 'demo_student_01' });
    const skillModel = getStudentSkillModel(userId);

    return res.json({
      success: true,
      profile,
      skillModel
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile: ' + err.message
    });
  }
};

exports.getMatchedProjects = (req, res) => {
  try {
    const userId = req.user ? req.user.userId : 'demo_student_01';
    const { track, roleId } = req.query;

    const allProjects = fs.existsSync(PROJECTS_FILE)
      ? JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf-8'))
      : [];

    const profile = db.findOne('profiles', { userId }) || {};
    const analyses = db.find('analyses', { userId }) || [];
    const latestAnalysis = roleId
      ? analyses.find(a => a.roleId === roleId) || analyses[analyses.length - 1]
      : analyses[analyses.length - 1];

    const activeTrack = track && track !== 'ALL'
      ? track
      : (latestAnalysis?.careerTrack || (profile.preferredTrack !== 'Explore' ? profile.preferredTrack : null));

    const gapSkillNames = new Set([
      ...((latestAnalysis?.missingSkills || []).map(s => normalizeSkill(s.name).toLowerCase())),
      ...((latestAnalysis?.weakSkills || []).map(s => normalizeSkill(s.name).toLowerCase()))
    ]);

    const enriched = allProjects.map(proj => {
      const closesGaps = (proj.targetSkills || []).filter(sk =>
        gapSkillNames.has(normalizeSkill(sk).toLowerCase())
      );
      const isPrimaryTrack = activeTrack
        ? proj.careerTrack.toLowerCase() === activeTrack.toLowerCase()
        : false;
      const relevanceScore = (isPrimaryTrack ? 50 : 0) + closesGaps.length * 15;

      return {
        ...proj,
        closesGaps,
        isPrimaryTrack,
        relevanceScore
      };
    });

    enriched.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return res.json({
      success: true,
      activeTrack: activeTrack || 'ALL',
      projects: enriched
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to load projects: ' + err.message
    });
  }
};

module.exports.inferTrackAndRole = inferTrackAndRole;
