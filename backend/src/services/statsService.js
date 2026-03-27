const Log = require('../models/Log');

const getOverview = async () => {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const [totals, recentErrors] = await Promise.all([
    Log.aggregate([
      {
        $facet: {
          totalLogs: [{ $count: 'count' }],
          totalErrors: [
            { $match: { level: 'ERROR' } },
            { $count: 'count' },
          ],
          totalWarnings: [
            { $match: { level: 'WARN' } },
            { $count: 'count' },
          ],
          totalServices: [
            { $group: { _id: '$serviceName' } },
            { $count: 'count' },
          ],
        },
      },
    ]),
    Log.countDocuments({ level: 'ERROR', timestamp: { $gte: oneHourAgo } }),
  ]);

  const facet = totals[0];

  return {
    totalLogs: facet.totalLogs[0]?.count || 0,
    totalErrors: facet.totalErrors[0]?.count || 0,
    totalWarnings: facet.totalWarnings[0]?.count || 0,
    totalServices: facet.totalServices[0]?.count || 0,
    recentErrors,
  };
};

const getLevels = async () => {
  const result = await Log.aggregate([
    { $group: { _id: '$level', count: { $sum: 1 } } },
    { $project: { _id: 0, level: '$_id', count: 1 } },
    { $sort: { count: -1 } },
  ]);

  return result;
};

const getServices = async () => {
  const result = await Log.aggregate([
    {
      $group: {
        _id: '$serviceName',
        count: { $sum: 1 },
        errorCount: {
          $sum: { $cond: [{ $eq: ['$level', 'ERROR'] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        serviceName: '$_id',
        count: 1,
        errorCount: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  return result;
};

const getTimeline = async (queryParams = {}) => {
  const { hours = 24, level } = queryParams;
  const hoursNum = Math.min(168, Math.max(1, parseInt(hours, 10)));
  const since = new Date(Date.now() - hoursNum * 60 * 60 * 1000);

  const matchStage = { timestamp: { $gte: since } };
  if (level) matchStage.level = level;

  const result = await Log.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          $dateTrunc: {
            date: '$timestamp',
            unit: 'hour',
          },
        },
        count: { $sum: 1 },
        errorCount: {
          $sum: { $cond: [{ $eq: ['$level', 'ERROR'] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        timestamp: '$_id',
        count: 1,
        errorCount: 1,
      },
    },
    { $sort: { timestamp: 1 } },
  ]);

  return result;
};

module.exports = { getOverview, getLevels, getServices, getTimeline };
