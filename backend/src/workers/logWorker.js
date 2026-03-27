const { Worker } = require('bullmq');
const createRedisConnection = require('../config/redis');
const Log = require('../models/Log');
const logger = require('../utils/logger');

let logWorker;

const startWorker = () => {
  const connection = createRedisConnection();

  logWorker = new Worker(
    'log-processing',
    async (job) => {
      const logData = job.data;
      await Log.create(logData);
    },
    {
      connection,
      concurrency: 5,
    }
  );

  logWorker.on('completed', (job) => {
    logger.debug(`Job ${job.id} completed — log stored`);
  });

  logWorker.on('failed', (job, err) => {
    logger.error(`Job ${job.id} failed: ${err.message}`);
  });

  logger.info('BullMQ log worker started (concurrency: 5)');

  return logWorker;
};

module.exports = { startWorker };
