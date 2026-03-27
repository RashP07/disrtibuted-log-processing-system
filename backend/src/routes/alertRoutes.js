const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');

router.get('/active', alertController.getActiveAlerts);
router.get('/', alertController.getAlerts);

module.exports = router;
