const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const { ingestionLimiter } = require('../middleware/rateLimiter');

router.post('/', ingestionLimiter, logController.ingestLog);
router.post('/batch', ingestionLimiter, logController.ingestBatch);
router.get('/', logController.getLogs);

module.exports = router;
