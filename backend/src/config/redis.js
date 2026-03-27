const Redis = require('ioredis');
const env = require('./env');
const logger = require('../utils/logger');

const createRedisConnection = () => {
  const connection = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
  });

  connection.on('connect', () => {
    logger.info(`Redis connected: ${env.REDIS_HOST}:${env.REDIS_PORT}`);
  });

  connection.on('error', (err) => {
    logger.error(`Redis error: ${err.message}`);
  });

  return connection;
};

module.exports = createRedisConnection;
