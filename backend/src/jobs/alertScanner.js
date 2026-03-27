const cron = require('node-cron');
const alertService = require('../services/alertService');
const logger = require('../utils/logger');

const startAlertScanner = () => {
  cron.schedule('*/2 * * * *', async () => {
    try {
      await alertService.runAlertScan();
    } catch (err) {
      logger.error(`Alert scanner error: ${err.message}`);
    }
  });

  logger.info('Alert scanner cron job started (every 2 minutes)');
};

module.exports = { startAlertScanner };
