const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { optionalAuthMiddleware } = require('../middleware/auth.middleware');

router.post('/save', optionalAuthMiddleware, profileController.saveProfile);
router.get('/me', optionalAuthMiddleware, profileController.getProfile);
router.get('/projects', optionalAuthMiddleware, profileController.getMatchedProjects);

module.exports = router;
