const statsService = require('../services/statsService');
const apiResponse = require('../utils/apiResponse');

const getOverview = async (req, res, next) => {
  try {
    const data = await statsService.getOverview();
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

const getLevels = async (req, res, next) => {
  try {
    const data = await statsService.getLevels();
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

const getServices = async (req, res, next) => {
  try {
    const data = await statsService.getServices();
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

const getTimeline = async (req, res, next) => {
  try {
    const data = await statsService.getTimeline(req.query);
    return apiResponse.success(res, 200, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getOverview, getLevels, getServices, getTimeline };
