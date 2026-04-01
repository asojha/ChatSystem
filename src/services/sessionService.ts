import { v4 as uuidv4 } from 'uuid';
import { Session } from '../types';
import { config } from '../config';
import { logger } from '../utils/logger';

// In-memory storage (replace with Redis in production)
const sessions: Map<string, Session> = new Map();

export const sessionService = {
  create: (userId: string, socketId: string, device: string, ipAddress: string): Session => {
    const session: Session = {
      id: uuidv4(),
      userId,
      socketId,
      device,
      ipAddress,
      connectedAt: new Date(),
      lastActivity: new Date(),
    };

    sessions.set(session.id, session);
    logger.info('Session created', { sessionId: session.id, userId });

    return session;
  },

  getById: (id: string): Session | undefined => {
    return sessions.get(id);
  },

  getBySocketId: (socketId: string): Session | undefined => {
    return Array.from(sessions.values()).find((s) => s.socketId === socketId);
  },

  getByUserId: (userId: string): Session[] => {
    return Array.from(sessions.values()).filter((s) => s.userId === userId);
  },

  updateActivity: (id: string): Session | undefined => {
    const session = sessions.get(id);
    if (session) {
      session.lastActivity = new Date();
      sessions.set(id, session);
    }
    return session;
  },

  delete: (id: string): boolean => {
    const deleted = sessions.delete(id);
    if (deleted) {
      logger.info('Session deleted', { sessionId: id });
    }
    return deleted;
  },

  deleteBySocketId: (socketId: string): boolean => {
    const session = sessionService.getBySocketId(socketId);
    if (session) {
      return sessionService.delete(session.id);
    }
    return false;
  },

  cleanupIdleSessions: (): number => {
    const now = Date.now();
    let cleanedCount = 0;

    sessions.forEach((session, id) => {
      const idleTime = now - session.lastActivity.getTime();
      if (idleTime > config.session.idleTimeout) {
        sessions.delete(id);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      logger.info('Cleaned up idle sessions', { count: cleanedCount });
    }

    return cleanedCount;
  },

  getActiveSessions: (): Session[] => {
    return Array.from(sessions.values());
  },

  isUserOnline: (userId: string): boolean => {
    return sessionService.getByUserId(userId).length > 0;
  },
};
