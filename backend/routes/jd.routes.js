const express = require('express');
const router = express.Router();
const jdController = require('../controllers/jd.controller');

router.get('/roles', jdController.getPredefinedRoles);
router.get('/roles/:id', jdController.getRoleById);

module.exports = router;
