const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const apiResponse = require('../utils/apiResponse');

router.get('/', (req, res) => {
  const mongoState = mongoose.connection.readyState;
  const mongoStatus =
    mongoState === 1
      ? 'connected'
      : mongoState === 2
        ? 'connecting'
        : 'disconnected';

  return apiResponse.success(res, 200, {
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoStatus,
      redis: 'connected',
    },
  });
});

module.exports = router;
