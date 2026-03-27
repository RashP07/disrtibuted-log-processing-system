const alertService = require('../services/alertService');
const apiResponse = require('../utils/apiResponse');

const getAlerts = async (req, res, next) => {
  try {
    const data = await alertService.queryAlerts(req.query);
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

const getActiveAlerts = async (req, res, next) => {
  try {
    const data = await alertService.getActiveAlerts();
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAlerts, getActiveAlerts };
