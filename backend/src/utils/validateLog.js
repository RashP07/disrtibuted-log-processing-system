const VALID_LEVELS = ['INFO', 'WARN', 'ERROR'];
const VALID_ENVIRONMENTS = ['production', 'staging', 'development'];

const validateLog = (log) => {
  const errors = [];

  if (!log.serviceName || typeof log.serviceName !== 'string') {
    errors.push('serviceName is required and must be a string');
  }

  if (!log.level || !VALID_LEVELS.includes(log.level)) {
    errors.push(`level is required and must be one of: ${VALID_LEVELS.join(', ')}`);
  }

  if (!log.message || typeof log.message !== 'string') {
    errors.push('message is required and must be a string');
  }

  if (!log.timestamp) {
    errors.push('timestamp is required');
  } else if (isNaN(Date.parse(log.timestamp))) {
    errors.push('timestamp must be a valid ISO date string');
  }

  if (!log.environment || !VALID_ENVIRONMENTS.includes(log.environment)) {
    errors.push(`environment is required and must be one of: ${VALID_ENVIRONMENTS.join(', ')}`);
  }

  if (!log.traceId || typeof log.traceId !== 'string') {
    errors.push('traceId is required and must be a string');
  }

  return errors;
};

module.exports = validateLog;
