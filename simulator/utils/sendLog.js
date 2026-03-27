const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

const levelColors = {
  INFO: '\x1b[36m',
  WARN: '\x1b[33m',
  ERROR: '\x1b[31m',
};
const reset = '\x1b[0m';

const sendLog = async (logData) => {
  try {
    await axios.post(`${API_URL}/logs`, logData);
    const color = levelColors[logData.level] || reset;
    console.log(
      `${color}[${logData.level}]${reset} ${logData.serviceName} → ${logData.message}`
    );
  } catch (err) {
    console.error(
      `\x1b[31m[SEND FAILED]\x1b[0m ${logData.serviceName}: ${err.message}`
    );
  }
};

module.exports = sendLog;
