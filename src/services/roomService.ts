import { v4 as uuidv4 } from 'uuid';
import { Room } from '../types';
import { logger } from '../utils/logger';

// In-memory storage (replace with database in production)
const rooms: Map<string, Room> = new Map();

export const roomService = {
  create: (name: string, type: Room['type'], creatorId: string): Room => {
    const room: Room = {
      id: uuidv4(),
      name,
      type,
      members: [creatorId],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    rooms.set(room.id, room);
    logger.info('Room created', { roomId: room.id, name, type });

    return room;
  },

  getById: (id: string): Room | undefined => {
    return rooms.get(id);
  },

  getByUser: (userId: string): Room[] => {
    return Array.from(rooms.values()).filter((r) => r.members.includes(userId));
  },

  addMember: (roomId: string, userId: string): Room | undefined => {
    const room = rooms.get(roomId);
    if (room && !room.members.includes(userId)) {
      room.members.push(userId);
      room.updatedAt = new Date();
      rooms.set(roomId, room);
      logger.info('Member added to room', { roomId, userId });
    }
    return room;
  },

  removeMember: (roomId: string, userId: string): Room | undefined => {
    const room = rooms.get(roomId);
    if (room) {
      room.members = room.members.filter((m) => m !== userId);
      room.updatedAt = new Date();
      rooms.set(roomId, room);
      logger.info('Member removed from room', { roomId, userId });
    }
    return room;
  },

  isMember: (roomId: string, userId: string): boolean => {
    const room = rooms.get(roomId);
    return room ? room.members.includes(userId) : false;
  },

  delete: (id: string): boolean => {
    const deleted = rooms.delete(id);
    if (deleted) {
      logger.info('Room deleted', { roomId: id });
    }
    return deleted;
  },
};
