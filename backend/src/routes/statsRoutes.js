const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

router.get('/overview', statsController.getOverview);
router.get('/levels', statsController.getLevels);
router.get('/services', statsController.getServices);
router.get('/timeline', statsController.getTimeline);

module.exports = router;
