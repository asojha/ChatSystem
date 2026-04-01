import { v4 as uuidv4 } from 'uuid';
import { Message, PaginationParams } from '../types';
import { logger } from '../utils/logger';

// In-memory storage (replace with database in production)
const messages: Map<string, Message> = new Map();

export const messageService = {
  create: (senderId: string, roomId: string, content: string): Message => {
    const message: Message = {
      id: uuidv4(),
      content,
      senderId,
      roomId,
      status: 'sent',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    messages.set(message.id, message);
    logger.info('Message created', { messageId: message.id, roomId });

    return message;
  },

  getById: (id: string): Message | undefined => {
    return messages.get(id);
  },

  getByRoom: (roomId: string, params: PaginationParams = {}): Message[] => {
    const { limit = 20 } = params;

    const roomMessages = Array.from(messages.values())
      .filter((m) => m.roomId === roomId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    return roomMessages;
  },

  updateStatus: (id: string, status: Message['status']): Message | undefined => {
    const message = messages.get(id);
    if (message) {
      message.status = status;
      message.updatedAt = new Date();
      messages.set(id, message);
      logger.info('Message status updated', { messageId: id, status });
    }
    return message;
  },

  delete: (id: string): boolean => {
    const deleted = messages.delete(id);
    if (deleted) {
      logger.info('Message deleted', { messageId: id });
    }
    return deleted;
  },
};
