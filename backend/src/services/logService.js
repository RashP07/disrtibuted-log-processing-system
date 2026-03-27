const Log = require('../models/Log');

const queryLogs = async (queryParams) => {
  const {
    serviceName,
    level,
    environment,
    search,
    traceId,
    startDate,
    endDate,
    page = 1,
    limit = 50,
  } = queryParams;

  const filter = {};

  if (serviceName) filter.serviceName = serviceName;
  if (level) filter.level = level;
  if (environment) filter.environment = environment;
  if (traceId) filter.traceId = traceId;

  if (search) {
    filter.message = { $regex: search, $options: 'i' };
  }

  if (startDate || endDate) {
    filter.timestamp = {};
    if (startDate) filter.timestamp.$gte = new Date(startDate);
    if (endDate) filter.timestamp.$lte = new Date(endDate);
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [logs, total] = await Promise.all([
    Log.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limitNum).lean(),
    Log.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  return {
    logs,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  };
};

module.exports = { queryLogs };
