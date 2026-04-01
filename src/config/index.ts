import dotenv from 'dotenv';

dotenv.config();

export const config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || 'localhost',
    env: process.env.NODE_ENV || 'development',
  },
  websocket: {
    path: '/ws/chat',
    pingInterval: 30000,
    pingTimeout: 5000,
  },
  session: {
    idleTimeout: 30 * 60 * 1000, // 30 minutes
    maxSessionsPerUser: 5,
  },
  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  },
  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
