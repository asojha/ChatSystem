import { Request, Response } from 'express';
import { roomService } from '../services/roomService';
import { ApiResponse, Room } from '../types';

export const roomController = {
  getRooms: (req: Request, res: Response) => {
    // TODO: Get userId from authenticated session
    const userId = req.query.userId as string || 'temp-user';

    const rooms = roomService.getByUser(userId);

    const response: ApiResponse<Room[]> = {
      success: true,
      data: rooms,
    };

    res.json(response);
  },

  getRoom: (req: Request, res: Response) => {
    const { id } = req.params;

    const room = roomService.getById(id);
    if (!room) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' },
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Room> = {
      success: true,
      data: room,
    };

    res.json(response);
  },

  createRoom: (req: Request, res: Response) => {
    const { name, type = 'group' } = req.body;
    // TODO: Get userId from authenticated session
    const userId = req.body.userId || 'temp-user';

    if (!name || name.trim().length === 0) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'INVALID_NAME', message: 'Room name is required' },
      };
      return res.status(400).json(response);
    }

    const room = roomService.create(name.trim(), type, userId);

    const response: ApiResponse<Room> = {
      success: true,
      data: room,
    };

    res.status(201).json(response);
  },

  joinRoom: (req: Request, res: Response) => {
    const { id } = req.params;
    // TODO: Get userId from authenticated session
    const userId = req.body.userId || 'temp-user';

    const room = roomService.addMember(id, userId);
    if (!room) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' },
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Room> = {
      success: true,
      data: room,
    };

    res.json(response);
  },

  leaveRoom: (req: Request, res: Response) => {
    const { id } = req.params;
    // TODO: Get userId from authenticated session
    const userId = req.body.userId || 'temp-user';

    const room = roomService.removeMember(id, userId);
    if (!room) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' },
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: { message: 'Left room successfully' },
    };

    res.json(response);
  },

  deleteRoom: (req: Request, res: Response) => {
    const { id } = req.params;

    const deleted = roomService.delete(id);
    if (!deleted) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' },
      };
      return res.status(404).json(response);
    }

    res.status(204).send();
  },
};
