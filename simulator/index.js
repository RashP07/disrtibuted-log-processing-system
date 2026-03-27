const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const authService = require('./services/authService');
const paymentService = require('./services/paymentService');
const notificationService = require('./services/notificationService');
const sendLog = require('./utils/sendLog');
const { generateTraceId, pickRandom, pickEnvironment } = require('./utils/random');

console.log('');
console.log('===========================================');
console.log('  Log Simulator — Distributed Log System');
console.log('===========================================');
console.log(`  API URL: ${process.env.API_URL || 'http://localhost:5000/api'}`);
console.log('  Services: auth, payment, notification');
console.log('  Error bursts: every 3 minutes');
console.log('===========================================');
console.log('');

authService.start();
paymentService.start();
notificationService.start();

const triggerErrorBurst = () => {
  const service = pickRandom(['auth-service', 'payment-service', 'notification-service']);
  const burstMessages = {
    'auth-service': 'Failed to verify JWT token',
    'payment-service': 'Payment gateway timeout',
    'notification-service': 'SMS delivery failed',
  };

  console.log(`\n\x1b[31m[ERROR BURST]\x1b[0m Triggering 12 rapid errors for ${service}\n`);

  let sent = 0;
  const burstInterval = setInterval(() => {
    if (sent >= 12) {
      clearInterval(burstInterval);
      return;
    }

    sendLog({
      serviceName: service,
      level: 'ERROR',
      message: burstMessages[service],
      timestamp: new Date().toISOString(),
      environment: pickEnvironment(),
      traceId: generateTraceId(),
      metadata: { burst: true, burstIndex: sent + 1 },
    });

    sent++;
  }, 500);
};

setTimeout(triggerErrorBurst, 30000);
setInterval(triggerErrorBurst, 3 * 60 * 1000);
