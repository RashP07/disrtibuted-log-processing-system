const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    level: {
      type: String,
      required: true,
      enum: ['INFO', 'WARN', 'ERROR'],
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      required: true,
      index: true,
    },
    environment: {
      type: String,
      required: true,
      enum: ['production', 'staging', 'development'],
      default: 'production',
      index: true,
    },
    traceId: {
      type: String,
      required: true,
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    receivedAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

logSchema.index({ serviceName: 1, level: 1, timestamp: -1 });
logSchema.index({ timestamp: -1 });

const Log = mongoose.model('Log', logSchema);

module.exports = Log;
