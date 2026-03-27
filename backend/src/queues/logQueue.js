const { Queue } = require('bullmq');
const createRedisConnection = require('../config/redis');

const connection = createRedisConnection();

const logQueue = new Queue('log-processing', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 500 },
  },
});

const addLog = async (logData) => {
  return logQueue.add('process-log', logData);
};

const addLogsBulk = async (logsArray) => {
  const jobs = logsArray.map((logData) => ({
    name: 'process-log',
    data: logData,
  }));
  return logQueue.addBulk(jobs);
};

module.exports = { logQueue, addLog, addLogsBulk };
