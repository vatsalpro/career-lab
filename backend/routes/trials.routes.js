const express = require('express');
const router = express.Router();
const trialsController = require('../controllers/trials.controller');
const { optionalAuthMiddleware } = require('../middleware/auth.middleware');

router.get('/', optionalAuthMiddleware, trialsController.getAllTrials);
router.get('/fit-map', optionalAuthMiddleware, trialsController.getFitMap);
router.get('/attempts', optionalAuthMiddleware, trialsController.getAttempts);
router.post('/reset', optionalAuthMiddleware, trialsController.resetTrials);
router.get('/:id', optionalAuthMiddleware, trialsController.getTrialById);
router.post('/submit', optionalAuthMiddleware, trialsController.submitTrial);

module.exports = router;
