const sendLog = require('../utils/sendLog');
const {
  pickRandom,
  generateTraceId,
  pickWeightedLevel,
  pickEnvironment,
  randomDelay,
  randomInt,
} = require('../utils/random');

const SERVICE_NAME = 'payment-service';

const messages = {
  INFO: [
    'Payment processed successfully',
    'Refund initiated',
    'Currency conversion applied',
    'Invoice generated',
    'Payment method added',
    'Subscription renewed',
    'Payout batch completed',
    'Receipt email queued',
  ],
  WARN: [
    'Payment retry scheduled',
    'Slow response from payment gateway',
    'Duplicate payment request detected',
    'Card expiring within 30 days',
    'Partial payment received',
    'Exchange rate fluctuation detected',
  ],
  ERROR: [
    'Payment gateway timeout',
    'Payment gateway timeout',
    'Payment gateway timeout',
    'Insufficient funds',
    'Card declined by issuer',
    'Fraud detection triggered',
    'Refund processing failed',
    'Settlement batch failed',
  ],
};

const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY'];

const generateLog = () => {
  const level = pickWeightedLevel(0.12, 0.22);
  const message = pickRandom(messages[level]);

  return {
    serviceName: SERVICE_NAME,
    level,
    message,
    timestamp: new Date().toISOString(),
    environment: pickEnvironment(),
    traceId: generateTraceId(),
    metadata: {
      transactionId: `txn_${generateTraceId().split('-')[0]}`,
      amount: (randomInt(100, 99999) / 100).toFixed(2),
      currency: pickRandom(currencies),
      userId: `user_${randomInt(1000, 9999)}`,
    },
  };
};

const start = () => {
  console.log(`\x1b[36m[SIMULATOR]\x1b[0m ${SERVICE_NAME} started`);

  const emit = () => {
    const log = generateLog();
    sendLog(log);
    setTimeout(emit, randomDelay(2000, 5000));
  };

  emit();
};

module.exports = { start };
