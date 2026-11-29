const express = require('express');
const router = express.Router();
const trialsController = require('../controllers/trials.controller');
const { optionalAuthMiddleware } = require('../middleware/auth.middleware');

router.get('/', trialsController.getAllTrials);
router.get('/fit-map', optionalAuthMiddleware, trialsController.getFitMap);
router.get('/attempts', optionalAuthMiddleware, trialsController.getAttempts);
router.get('/:id', trialsController.getTrialById);
router.post('/submit', optionalAuthMiddleware, trialsController.submitTrial);

module.exports = router;
