import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer } from 'http';
import { config } from './config';
import routes from './routes';
import { initializeWebSocket } from './websocket';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';

const app = express();
const server = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static client files
app.use(express.static(path.join(__dirname, '../client')));

// API routes
app.use('/api/v1', routes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize WebSocket
initializeWebSocket(server);

// Start server
server.listen(config.server.port, config.server.host, () => {
  logger.info(`Server started`, {
    host: config.server.host,
    port: config.server.port,
    env: config.server.env,
    websocket: config.websocket.path,
  });
  logger.info(`API available at http://${config.server.host}:${config.server.port}/api/v1`);
  logger.info(`WebSocket available at ws://${config.server.host}:${config.server.port}${config.websocket.path}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export default app;
