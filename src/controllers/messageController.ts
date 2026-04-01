import { Request, Response } from 'express';
import { messageService } from '../services/messageService';
import { roomService } from '../services/roomService';
import { ApiResponse, Message } from '../types';
import { config } from '../config';

export const messageController = {
  getMessages: (req: Request, res: Response) => {
    const { roomId } = req.params;
    const limit = Math.min(
      parseInt(req.query.limit as string) || config.pagination.defaultLimit,
      config.pagination.maxLimit
    );
    const cursor = req.query.cursor as string;

    const room = roomService.getById(roomId);
    if (!room) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' },
      };
      return res.status(404).json(response);
    }

    const messages = messageService.getByRoom(roomId, { limit, cursor });

    const response: ApiResponse<Message[]> = {
      success: true,
      data: messages,
      pagination: {
        hasMore: messages.length === limit,
        nextCursor: messages.length > 0 ? messages[messages.length - 1].id : undefined,
      },
    };

    res.json(response);
  },

  getMessage: (req: Request, res: Response) => {
    const { id } = req.params;

    const message = messageService.getById(id);
    if (!message) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'MESSAGE_NOT_FOUND', message: 'Message not found' },
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Message> = {
      success: true,
      data: message,
    };

    res.json(response);
  },

  deleteMessage: (req: Request, res: Response) => {
    const { id } = req.params;

    const deleted = messageService.delete(id);
    if (!deleted) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'MESSAGE_NOT_FOUND', message: 'Message not found' },
      };
      return res.status(404).json(response);
    }

    res.status(204).send();
  },
};
