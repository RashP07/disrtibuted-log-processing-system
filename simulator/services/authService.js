const sendLog = require('../utils/sendLog');
const {
  pickRandom,
  generateTraceId,
  pickWeightedLevel,
  pickEnvironment,
  randomDelay,
  randomInt,
} = require('../utils/random');

const SERVICE_NAME = 'auth-service';

const messages = {
  INFO: [
    'User login successful',
    'Password reset requested',
    'New user registered',
    'Session token refreshed',
    'OAuth callback processed',
    'Two-factor code verified',
    'User profile updated',
    'Logout completed',
  ],
  WARN: [
    'Login attempt with expired session',
    'JWT token nearing expiration',
    'Multiple login attempts detected',
    'Deprecated auth endpoint called',
    'Rate limit approaching for login endpoint',
    'Weak password detected during registration',
  ],
  ERROR: [
    'Failed to verify JWT token',
    'Failed to verify JWT token',
    'Failed to verify JWT token',
    'Database timeout during user lookup',
    'OAuth provider returned invalid response',
    'Account locked after failed attempts',
    'Password hash comparison failed',
    'Session store connection refused',
  ],
};

const endpoints = ['/api/login', '/api/register', '/api/verify', '/api/logout', '/api/refresh', '/api/oauth/callback'];

const generateLog = () => {
  const level = pickWeightedLevel(0.18, 0.20);
  const message = pickRandom(messages[level]);
  const userId = `user_${randomInt(1000, 9999)}`;

  return {
    serviceName: SERVICE_NAME,
    level,
    message,
    timestamp: new Date().toISOString(),
    environment: pickEnvironment(),
    traceId: generateTraceId(),
    metadata: {
      userId,
      endpoint: pickRandom(endpoints),
      ip: `192.168.${randomInt(1, 255)}.${randomInt(1, 255)}`,
    },
  };
};

const start = () => {
  console.log(`\x1b[36m[SIMULATOR]\x1b[0m ${SERVICE_NAME} started`);

  const emit = () => {
    const log = generateLog();
    sendLog(log);
    setTimeout(emit, randomDelay(1500, 4000));
  };

  emit();
};

module.exports = { start };
