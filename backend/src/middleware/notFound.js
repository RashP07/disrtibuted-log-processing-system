const apiResponse = require('../utils/apiResponse');

const notFound = (req, res) => {
  return apiResponse.error(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
};

module.exports = notFound;
