const crypto = require('crypto');

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateTraceId = () => crypto.randomUUID();

const pickWeightedLevel = (errorWeight = 0.15, warnWeight = 0.20) => {
  const roll = Math.random();
  if (roll < errorWeight) return 'ERROR';
  if (roll < errorWeight + warnWeight) return 'WARN';
  return 'INFO';
};

const pickEnvironment = () => {
  const roll = Math.random();
  if (roll < 0.70) return 'production';
  if (roll < 0.90) return 'staging';
  return 'development';
};

const randomDelay = (minMs = 2000, maxMs = 5000) => {
  return randomInt(minMs, maxMs);
};

module.exports = {
  pickRandom,
  randomInt,
  generateTraceId,
  pickWeightedLevel,
  pickEnvironment,
  randomDelay,
};
