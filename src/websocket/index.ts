import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { sessionService } from '../services/sessionService';
import { messageHandler } from './handlers/messageHandler';
import { logger } from '../utils/logger';
import { WebSocketMessage } from '../types';

const clients: Map<WebSocket, string> = new Map();

export function initializeWebSocket(server: Server): WebSocketServer {
  const wss = new WebSocketServer({
    server,
    path: config.websocket.path,
  });

  logger.info('WebSocket server initialized', { path: config.websocket.path });

  wss.on('connection', (ws: WebSocket, req) => {
    const socketId = uuidv4();
    const ipAddress = req.socket.remoteAddress || 'unknown';

    // Extract userId from query string (e.g., /ws/chat?userId=user-abc123)
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const userId = url.searchParams.get('userId') || 'user-' + uuidv4().substring(0, 8);

    clients.set(ws, socketId);
    logger.info('Client connected', { socketId, ipAddress, userId });

    // Create session with the client's userId
    const session = sessionService.create(userId, socketId, 'web', ipAddress);

    // Send connection confirmation
    ws.send(
      JSON.stringify({
        type: 'connected',
        payload: { sessionId: session.id, socketId, userId },
        timestamp: Date.now(),
      })
    );

    // Set up ping/pong for connection health
    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    }, config.websocket.pingInterval);

    ws.on('pong', () => {
      sessionService.updateActivity(session.id);
    });

    ws.on('message', (data: Buffer) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        handleMessage(ws, message);
      } catch (error) {
        logger.error('Failed to parse WebSocket message', { error });
        ws.send(
          JSON.stringify({
            type: 'error',
            payload: { code: 'INVALID_MESSAGE', message: 'Invalid message format' },
            timestamp: Date.now(),
          })
        );
      }
    });

    ws.on('close', () => {
      clearInterval(pingInterval);
      sessionService.deleteBySocketId(socketId);
      clients.delete(ws);
      logger.info('Client disconnected', { socketId });

      // Notify other clients about user going offline
      broadcastUserStatus(session.userId, 'offline');
    });

    ws.on('error', (error) => {
      logger.error('WebSocket error', { socketId, error: error.message });
    });
  });

  // Cleanup idle sessions periodically
  setInterval(() => {
    sessionService.cleanupIdleSessions();
  }, 60000);

  return wss;
}

function handleMessage(ws: WebSocket, message: WebSocketMessage) {
  const { type, payload } = message;

  switch (type) {
    case 'message.send':
      messageHandler.handleSend(ws, payload as { roomId: string; content: string }, clients);
      break;

    case 'message.typing':
      messageHandler.handleTyping(ws, payload as { roomId: string }, clients);
      break;

    case 'ping':
      ws.send(JSON.stringify({ type: 'pong', payload: {}, timestamp: Date.now() }));
      break;

    default:
      ws.send(
        JSON.stringify({
          type: 'error',
          payload: { code: 'UNKNOWN_TYPE', message: `Unknown message type: ${type}` },
          timestamp: Date.now(),
        })
      );
  }
}

function broadcastUserStatus(userId: string, status: 'online' | 'offline') {
  const message = JSON.stringify({
    type: `user.${status}`,
    payload: { userId },
    timestamp: Date.now(),
  });

  clients.forEach((_, client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

export { clients };
