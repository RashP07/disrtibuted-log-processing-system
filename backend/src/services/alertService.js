const Log = require('../models/Log');
const Alert = require('../models/Alert');
const logger = require('../utils/logger');

const queryAlerts = async (queryParams) => {
  const { status, serviceName, page = 1, limit = 20 } = queryParams;

  const filter = {};
  if (status) filter.status = status;
  if (serviceName) filter.serviceName = serviceName;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [alerts, total] = await Promise.all([
    Alert.find(filter).sort({ triggeredAt: -1 }).skip(skip).limit(limitNum).lean(),
    Alert.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  return {
    alerts,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    },
  };
};

const getActiveAlerts = async () => {
  return Alert.find({ status: 'ACTIVE' })
    .sort({ triggeredAt: -1 })
    .limit(20)
    .lean();
};

const checkErrorSpike = async () => {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

  const spikes = await Log.aggregate([
    { $match: { level: 'ERROR', timestamp: { $gte: fiveMinutesAgo } } },
    { $group: { _id: '$serviceName', count: { $sum: 1 } } },
    { $match: { count: { $gt: 10 } } },
  ]);

  for (const spike of spikes) {
    const existing = await Alert.findOne({
      serviceName: spike._id,
      alertType: 'ERROR_SPIKE',
      status: 'ACTIVE',
    });

    if (existing) {
      existing.count = spike.count;
      existing.triggeredAt = new Date();
      existing.message = `${spike._id} has ${spike.count} ERROR logs in the last 5 minutes`;
      await existing.save();
      logger.info(`Updated ERROR_SPIKE alert for ${spike._id} (count: ${spike.count})`);
    } else {
      await Alert.create({
        serviceName: spike._id,
        level: 'CRITICAL',
        alertType: 'ERROR_SPIKE',
        message: `${spike._id} has ${spike.count} ERROR logs in the last 5 minutes`,
        count: spike.count,
        timeWindowMinutes: 5,
        triggeredAt: new Date(),
        status: 'ACTIVE',
      });
      logger.info(`Created ERROR_SPIKE alert for ${spike._id} (count: ${spike.count})`);
    }
  }
};

const checkRepeatedErrors = async () => {
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

  const repeated = await Log.aggregate([
    { $match: { level: 'ERROR', timestamp: { $gte: tenMinutesAgo } } },
    {
      $group: {
        _id: { serviceName: '$serviceName', message: '$message' },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 5 } } },
  ]);

  for (const item of repeated) {
    const { serviceName, message } = item._id;

    const existing = await Alert.findOne({
      serviceName,
      alertType: 'REPEATED_ERROR',
      status: 'ACTIVE',
      message: { $regex: message.substring(0, 50), $options: 'i' },
    });

    if (existing) {
      existing.count = item.count;
      existing.triggeredAt = new Date();
      existing.message = `Repeated: "${message}" (${item.count} times in 10 min)`;
      await existing.save();
      logger.info(`Updated REPEATED_ERROR alert for ${serviceName}`);
    } else {
      await Alert.create({
        serviceName,
        level: 'ERROR',
        alertType: 'REPEATED_ERROR',
        message: `Repeated: "${message}" (${item.count} times in 10 min)`,
        count: item.count,
        timeWindowMinutes: 10,
        triggeredAt: new Date(),
        status: 'ACTIVE',
      });
      logger.info(`Created REPEATED_ERROR alert for ${serviceName}`);
    }
  }
};

const resolveStaleAlerts = async () => {
  const activeAlerts = await Alert.find({ status: 'ACTIVE' });

  for (const alert of activeAlerts) {
    let stillActive = false;

    if (alert.alertType === 'ERROR_SPIKE') {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const count = await Log.countDocuments({
        serviceName: alert.serviceName,
        level: 'ERROR',
        timestamp: { $gte: fiveMinutesAgo },
      });
      stillActive = count > 10;
    }

    if (alert.alertType === 'REPEATED_ERROR') {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const errorMsg = alert.message.match(/Repeated: "(.+?)"/)?.[1] || '';
      const count = await Log.countDocuments({
        serviceName: alert.serviceName,
        level: 'ERROR',
        message: errorMsg,
        timestamp: { $gte: tenMinutesAgo },
      });
      stillActive = count > 5;
    }

    if (!stillActive) {
      alert.status = 'RESOLVED';
      await alert.save();
      logger.info(`Resolved ${alert.alertType} alert for ${alert.serviceName}`);
    }
  }
};

const runAlertScan = async () => {
  logger.info('Running alert scan...');
  await checkErrorSpike();
  await checkRepeatedErrors();
  await resolveStaleAlerts();
  logger.info('Alert scan complete');
};

module.exports = {
  queryAlerts,
  getActiveAlerts,
  runAlertScan,
};
