const { addLog, addLogsBulk } = require('../queues/logQueue');
const logService = require('../services/logService');
const apiResponse = require('../utils/apiResponse');
const validateLog = require('../utils/validateLog');

const ingestLog = async (req, res, next) => {
  try {
    const errors = validateLog(req.body);
    if (errors.length > 0) {
      return apiResponse.error(res, 400, 'Validation failed', errors);
    }

    const logData = {
      serviceName: req.body.serviceName,
      level: req.body.level,
      message: req.body.message,
      timestamp: req.body.timestamp,
      environment: req.body.environment,
      traceId: req.body.traceId,
      metadata: req.body.metadata || {},
      receivedAt: new Date(),
    };

    await addLog(logData);

    return apiResponse.success(res, 202, undefined, 'Log queued for processing');
  } catch (err) {
    next(err);
  }
};

const ingestBatch = async (req, res, next) => {
  try {
    const { logs } = req.body;

    if (!Array.isArray(logs) || logs.length === 0) {
      return apiResponse.error(res, 400, 'logs must be a non-empty array');
    }

    if (logs.length > 100) {
      return apiResponse.error(res, 400, 'Maximum 100 logs per batch');
    }

    const allErrors = [];
    const validLogs = [];

    logs.forEach((log, index) => {
      const errors = validateLog(log);
      if (errors.length > 0) {
        allErrors.push({ index, errors });
      } else {
        validLogs.push({
          serviceName: log.serviceName,
          level: log.level,
          message: log.message,
          timestamp: log.timestamp,
          environment: log.environment,
          traceId: log.traceId,
          metadata: log.metadata || {},
          receivedAt: new Date(),
        });
      }
    });

    if (allErrors.length > 0 && validLogs.length === 0) {
      return apiResponse.error(res, 400, 'All logs failed validation', allErrors);
    }

    if (validLogs.length > 0) {
      await addLogsBulk(validLogs);
    }

    const data = {
      queued: validLogs.length,
      failed: allErrors.length,
    };

    if (allErrors.length > 0) {
      data.errors = allErrors;
    }

    return apiResponse.success(
      res,
      202,
      data,
      `${validLogs.length} logs queued for processing`
    );
  } catch (err) {
    next(err);
  }
};

const getLogs = async (req, res, next) => {
  try {
    const result = await logService.queryLogs(req.query);
    return apiResponse.success(res, 200, result);
  } catch (err) {
    next(err);
  }
};

module.exports = { ingestLog, ingestBatch, getLogs };
