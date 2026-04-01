import { WebSocket } from 'ws';
import { messageService } from '../../services/messageService';
import { roomService } from '../../services/roomService';
import { sessionService } from '../../services/sessionService';
import { logger } from '../../utils/logger';
import { WebSocketMessage } from '../../types';

interface SendMessagePayload {
  roomId: string;
  content: string;
}

interface TypingPayload {
  roomId: string;
}

export const messageHandler = {
  handleSend: (ws: WebSocket, payload: SendMessagePayload, clients: Map<WebSocket, string>) => {
    const socketId = getSocketId(ws, clients);
    logger.info('handleSend called', { socketId, payload });

    const session = sessionService.getBySocketId(socketId);
    if (!session) {
      logger.error('Session not found for socketId', { socketId });
      sendError(ws, 'NOT_AUTHENTICATED', 'Session not found');
      return;
    }

    logger.info('Session found', { sessionId: session.id, userId: session.userId });

    const { roomId, content } = payload;

    const room = roomService.getById(roomId);
    logger.info('Room lookup', { roomId, found: !!room, members: room?.members });

    if (!roomService.isMember(roomId, session.userId)) {
      logger.error('User not member of room', { userId: session.userId, roomId, roomMembers: room?.members });
      sendError(ws, 'NOT_MEMBER', 'You are not a member of this room');
      return;
    }

    if (!content || content.trim().length === 0) {
      sendError(ws, 'INVALID_CONTENT', 'Message content cannot be empty');
      return;
    }

    const message = messageService.create(session.userId, roomId, content.trim());

    // Broadcast to all room members
    const room = roomService.getById(roomId);
    if (room) {
      broadcastToRoom(room.members, clients, {
        type: 'message.new',
        payload: message,
        timestamp: Date.now(),
      });
    }

    logger.info('Message sent', { messageId: message.id, roomId, userId: session.userId });
  },

  handleTyping: (ws: WebSocket, payload: TypingPayload, clients: Map<WebSocket, string>) => {
    const session = sessionService.getBySocketId(getSocketId(ws, clients));
    if (!session) return;

    const { roomId } = payload;

    if (!roomService.isMember(roomId, session.userId)) return;

    const room = roomService.getById(roomId);
    if (room) {
      // Broadcast typing indicator to other room members
      broadcastToRoom(
        room.members.filter((m) => m !== session.userId),
        clients,
        {
          type: 'user.typing',
          payload: { userId: session.userId, roomId },
          timestamp: Date.now(),
        }
      );
    }
  },
};

function getSocketId(ws: WebSocket, clients: Map<WebSocket, string>): string {
  return clients.get(ws) || '';
}

function sendError(ws: WebSocket, code: string, message: string) {
  ws.send(
    JSON.stringify({
      type: 'error',
      payload: { code, message },
      timestamp: Date.now(),
    })
  );
}

function broadcastToRoom(
  memberIds: string[],
  clients: Map<WebSocket, string>,
  message: WebSocketMessage
) {
  const sessions = memberIds.flatMap((userId) => sessionService.getByUserId(userId));

  clients.forEach((socketId, client) => {
    if (sessions.some((s) => s.socketId === socketId) && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}
