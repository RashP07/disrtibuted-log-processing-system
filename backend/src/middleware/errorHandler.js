const logger = require('../utils/logger');
const apiResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, _next) => {
  logger.error(`${err.message} — ${req.method} ${req.originalUrl}`);

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return apiResponse.error(res, 400, 'Validation failed', details);
  }

  if (err.name === 'CastError') {
    return apiResponse.error(res, 400, `Invalid value for ${err.path}: ${err.value}`);
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error'
      : err.message;

  return apiResponse.error(res, statusCode, message);
};

module.exports = errorHandler;
