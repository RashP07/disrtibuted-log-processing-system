const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');

const logRoutes = require('./routes/logRoutes');
const statsRoutes = require('./routes/statsRoutes');
const alertRoutes = require('./routes/alertRoutes');
const healthRoutes = require('./routes/healthRoutes');

const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

const app = express();

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use(generalLimiter);

app.use('/api/logs', logRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/health', healthRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
