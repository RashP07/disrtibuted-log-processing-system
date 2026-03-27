const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: true,
      index: true,
    },
    level: {
      type: String,
      required: true,
      enum: ['WARN', 'ERROR', 'CRITICAL'],
    },
    alertType: {
      type: String,
      required: true,
      enum: ['ERROR_SPIKE', 'REPEATED_ERROR'],
    },
    message: {
      type: String,
      required: true,
    },
    count: {
      type: Number,
      required: true,
    },
    timeWindowMinutes: {
      type: Number,
      required: true,
    },
    triggeredAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['ACTIVE', 'RESOLVED'],
      default: 'ACTIVE',
      index: true,
    },
  },
  { timestamps: true }
);

alertSchema.index({ status: 1, triggeredAt: -1 });
alertSchema.index({ serviceName: 1, alertType: 1, status: 1 });

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;
