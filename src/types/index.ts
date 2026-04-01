export interface User {
  id: string;
  username: string;
  status: 'online' | 'offline' | 'away';
  createdAt: Date;
  lastSeen: Date;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  roomId: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Room {
  id: string;
  name: string;
  type: 'direct' | 'group' | 'channel';
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id: string;
  userId: string;
  socketId: string;
  device: string;
  ipAddress: string;
  connectedAt: Date;
  lastActivity: Date;
}

export interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    hasMore: boolean;
    nextCursor?: string;
    prevCursor?: string;
  };
}

export interface PaginationParams {
  limit?: number;
  cursor?: string;
  direction?: 'before' | 'after';
}
