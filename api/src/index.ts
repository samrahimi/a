/**
 * Main API Server
 * 
 * Entry point for the Nanify imaging API service.
 * Configures Express, middleware, routes, and starts the server.
 */

import express from 'express';
import { config } from './config';
import { corsMiddleware } from './middleware/cors';
import { rateLimiterMiddleware } from './middleware/rate-limiter';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import imageRouter from './routes/image';
import { join } from 'path';

/**
 * Initialize Express application
 */
const app = express();

/**
 * Apply middleware
 */

// CORS configuration
app.use(corsMiddleware);

// Rate limiting
app.use(rateLimiterMiddleware);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, {
    query: req.query,
    ip: req.ip,
    timestamp: new Date().toISOString(),
  });
  next();
});

/**
 * Serve static files from public directory
 */
const publicPath = join(__dirname, '..', 'public');
app.use('/cdn', express.static(publicPath, {
  maxAge: '1y', // Cache static files for 1 year
  etag: true,
}));

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    version: process.env.npm_package_version || '1.0.0',
  });
});

/**
 * Mount routes
 */
app.use('/image', imageRouter);

/**
 * 404 handler for undefined routes
 */
app.use(notFoundHandler);

/**
 * Global error handler (must be last)
 */
app.use(errorHandler);

/**
 * Start server
 */
const server = app.listen(config.port, () => {
  console.log('=================================');
  console.log('Nanify Imaging API Server Started');
  console.log('=================================');
  console.log(`Port: ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('=================================');
});

/**
 * Graceful shutdown handler
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // In production, you might want to exit and let a process manager restart
  if (config.nodeEnv === 'production') {
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // In production, you might want to exit and let a process manager restart
  if (config.nodeEnv === 'production') {
    process.exit(1);
  }
});

export default app;