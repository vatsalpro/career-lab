const jwt = require('jsonwebtoken');
const { db } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'career_readiness_secret_key_123';

function hydrateServerlessSessionIfNeeded(decoded) {
  if (!decoded || !decoded.userId || !decoded.profileSnapshot) return;
  try {
    const existingProfile = db.findOne('profiles', { userId: decoded.userId });
    if (!existingProfile) {
      db.upsert('users', { id: decoded.userId }, {
        id: decoded.userId,
        name: decoded.name || decoded.profileSnapshot.name || 'Student Explorer',
        email: decoded.email || `${decoded.userId}@careerlab.local`,
        userRole: `${decoded.profileSnapshot.degree || 'B.Tech'} • ${decoded.profileSnapshot.year || '2nd Year'}`
      });
      db.upsert('profiles', { userId: decoded.userId }, {
        userId: decoded.userId,
        ...decoded.profileSnapshot
      });
    }
  } catch (e) {
    // ignore hydration errors
  }
}

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    hydrateServerlessSessionIfNeeded(decoded);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};

const optionalAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      hydrateServerlessSessionIfNeeded(decoded);
      req.user = decoded;
    } catch (err) {
      // ignore token error for optional auth
    }
  }
  next();
};

module.exports = {
  authMiddleware,
  optionalAuthMiddleware,
  JWT_SECRET
};
