const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth.middleware');
const { computeStudentSkillModel } = require('../services/skillModel.service');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const existingUser = db.findOne('users', { email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please log in.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = db.insert('users', {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      userRole: role || 'Student'
    });

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.userRole
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Server registration error.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const user = db.findOne('users', { email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.userRole
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server login error.' });
  }
};

exports.getMe = (req, res) => {
  try {
    const user = db.findOne('users', { id: req.user.userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const profile = db.findOne('profiles', { userId: user.id });

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.userRole,
        createdAt: user.createdAt
      },
      profile
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving user.' });
  }
};

// Demo student 1-click login for evaluation and hackathon grading
exports.demoLogin = (req, res) => {
  try {
    let demoUser = db.findOne('users', { id: 'demo_student_01' }) || db.findOne('users', { email: 'demo@careerlab.local' });
    if (!demoUser) {
      demoUser = db.insert('users', {
        id: 'demo_student_01',
        name: 'Arjun Mehta',
        email: 'demo@careerlab.local',
        userRole: 'B.Tech CS • 2nd Year',
        education: {
          degree: 'B.Tech',
          branch: 'Computer Science',
          year: '2nd Year',
          college: 'Demo University of Technology'
        }
      });
    }

    const demoProfile = db.upsert('profiles', { userId: demoUser.id }, {
      userId: demoUser.id,
      name: 'Arjun Mehta',
      degree: 'B.Tech CS',
      year: '2nd Year',
      branch: 'Computer Science',
      interests: ['AI & Machine Learning', 'Problem Solving'],
      selfReportedSkills: [
        { name: 'Python', level: 'Intermediate', confidence: 0.6 },
        { name: 'Basic Mathematics', level: 'Intermediate', confidence: 0.7 }
      ],
      preferredTrack: 'Explore',
      firstTrackOrder: 'AI/ML',
      targetRoleId: 'ai-ml-engineer',
      careerGoal: 'Not sure',
      hoursPerWeek: 12,
      targetWeeks: 8
    });

    computeStudentSkillModel(demoUser.id);

    const token = jwt.sign(
      { userId: demoUser.id, email: demoUser.email, name: demoUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Demo student active!',
      token,
      user: {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        role: 'B.Tech CS • 2nd Year'
      },
      profile: demoProfile
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Demo login error.' });
  }
};
