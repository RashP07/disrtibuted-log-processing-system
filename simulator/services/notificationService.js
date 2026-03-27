const sendLog = require('../utils/sendLog');
const {
  pickRandom,
  generateTraceId,
  pickWeightedLevel,
  pickEnvironment,
  randomDelay,
  randomInt,
} = require('../utils/random');

const SERVICE_NAME = 'notification-service';

const messages = {
  INFO: [
    'Email sent successfully',
    'Push notification queued',
    'SMS delivered',
    'Webhook dispatched',
    'Notification preference updated',
    'Batch email job started',
    'Template rendered successfully',
    'Unsubscribe request processed',
  ],
  WARN: [
    'Email bounce detected',
    'SMS rate limit approaching',
    'Push token expired for device',
    'Template rendering slow',
    'Notification queue backlog growing',
    'Retry scheduled for failed webhook',
  ],
  ERROR: [
    'SMS delivery failed',
    'SMS delivery failed',
    'SMS delivery failed',
    'Template not found',
    'Email provider connection refused',
    'Push notification service unavailable',
    'Rate limit exceeded',
    'Webhook endpoint returned 500',
  ],
};

const channels = ['email', 'sms', 'push', 'webhook'];
const templates = ['welcome', 'password-reset', 'order-confirm', 'payment-receipt', 'alert-notify', 'digest-daily'];

const generateLog = () => {
  const level = pickWeightedLevel(0.14, 0.18);
  const message = pickRandom(messages[level]);

  return {
    serviceName: SERVICE_NAME,
    level,
    message,
    timestamp: new Date().toISOString(),
    environment: pickEnvironment(),
    traceId: generateTraceId(),
    metadata: {
      channel: pickRandom(channels),
      recipientId: `user_${randomInt(1000, 9999)}`,
      templateId: pickRandom(templates),
    },
  };
};

const start = () => {
  console.log(`\x1b[36m[SIMULATOR]\x1b[0m ${SERVICE_NAME} started`);

  const emit = () => {
    const log = generateLog();
    sendLog(log);
    setTimeout(emit, randomDelay(1800, 4500));
  };

  emit();
};

module.exports = { start };
