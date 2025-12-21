import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import config from './config/index.js';
import logger from './utils/logger.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import redisService from './services/redisService.js';
import notificationService from './services/notificationService.js';
import SocketHandler from './websocket/socketHandler.js';
import cleanupJobs from './jobs/cleanup.js';
import { closePool } from '../database/db.js';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const httpServer = createServer(app);

// Create Socket.IO server
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
});

// Security middleware
app.use(helmet());
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.logRequest(req, res, duration);
  });
  
  next();
});

// Rate limiting
app.use('/api', apiLimiter);

// API routes
app.use('/api', routes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Initialize WebSocket handler
const socketHandler = new SocketHandler(io);

// Initialize notification service with Socket.IO
notificationService.initialize(io);

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, starting graceful shutdown...`);
  
  // Stop accepting new connections
  httpServer.close(() => {
    logger.info('HTTP server closed');
  });
  
  try {
    // Stop cleanup jobs
    cleanupJobs.stop();
    
    // Close Redis connection
    await redisService.disconnect();
    
    // Close database pool
    await closePool();
    
    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Start server
const startServer = async () => {
  try {
    // Connect to Redis
    await redisService.connect();
    logger.info('Redis connected');
    
    // Start cleanup jobs
    cleanupJobs.start();
    
    // Start HTTP server
    httpServer.listen(config.port, () => {
      logger.info(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   Event Social App Backend                           ║
║                                                       ║
║   Environment: ${config.env.padEnd(36)}║
║   Port:        ${config.port.toString().padEnd(36)}║
║   API:         http://localhost:${config.port}/api${' '.repeat(17)}║
║   Health:      http://localhost:${config.port}/api/health${' '.repeat(11)}║
║                                                       ║
║   Status:      🟢 Running                             ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
      `);
      
      if (config.isDevelopment()) {
        logger.info('Development mode - verbose logging enabled');
      }
      
      if (!process.env.EVENTBRITE_API_TOKEN) {
        logger.warn('⚠️  Eventbrite API token not configured - using mock data');
      }
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
