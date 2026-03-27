const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const { startWorker } = require('./workers/logWorker');
const { startAlertScanner } = require('./jobs/alertScanner');
const logger = require('./utils/logger');

const startServer = async () => {
  await connectDB();

  startWorker();

  startAlertScanner();

  app.listen(env.PORT, () => {
    logger.info(`Server running on port ${env.PORT} (${env.NODE_ENV})`);
  });
};

startServer().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
