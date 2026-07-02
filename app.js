require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const logger = require('./src/utils/logger');
const { errorResponse } = require('./src/utils/apiResponse');

// Routes
const authRoutes = require('./src/routes/authRoutes');
const trackingRoutes = require('./src/routes/trackingRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const healthRoutes = require('./src/routes/healthRoutes');

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());

// Winston Request Logger
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

// Swagger Config
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BabyNest AI API Documentation',
      version: '1.0.0',
      description: 'API services matching Flutter client synchronization',
    },
    servers: [
      { url: `http://localhost:${process.env.PORT || 5000}` },
    ],
  },
  apis: ['./src/routes/*.js'],
};
const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Register API Routes (Version 1)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tracking', trackingRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/health', healthRoutes);

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    data: null,
    errors: { code: 'NOT_FOUND' },
  });
});

// Centralized Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`${err.message} - Stack: ${err.stack}`);
  return errorResponse(res, err.message || 'An unexpected error occurred', 'SYS_500', 500);
});

// MongoDB Connection
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/babynest';

mongoose.connect(mongoUri)
  .then(() => {
    logger.info('🔌 Connected to MongoDB.');
    app.listen(port, () => {
      logger.info(`🚀 BabyNest API server listening on port ${port}`);
    });
  })
  .catch((err) => {
    logger.error('Database connection failed: ' + err.message);
  });
