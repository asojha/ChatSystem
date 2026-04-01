---
name: api-design
description: REST API and WebSocket conventions for chat endpoints. Use when designing or implementing API endpoints.
---

# Chat System API Design

## URL Structure
- Base path: `/api/v1/`
- WebSocket: `/ws/chat`
- Use kebab-case for URLs: `/chat-rooms`, `/user-settings`
- Use camelCase for JSON properties: `messageId`, `createdAt`

## REST Endpoints

### Messages
```
GET    /api/v1/messages              # List messages (with pagination)
GET    /api/v1/messages/:id          # Get single message
POST   /api/v1/messages              # Send new message
PUT    /api/v1/messages/:id          # Edit message
DELETE /api/v1/messages/:id          # Delete message
POST   /api/v1/messages/:id/read     # Mark as read
```

### Rooms/Channels
```
GET    /api/v1/rooms                 # List user's rooms
POST   /api/v1/rooms                 # Create room
GET    /api/v1/rooms/:id             # Get room details
PUT    /api/v1/rooms/:id             # Update room
DELETE /api/v1/rooms/:id             # Delete room
GET    /api/v1/rooms/:id/messages    # Get room messages
POST   /api/v1/rooms/:id/join        # Join room
POST   /api/v1/rooms/:id/leave       # Leave room
GET    /api/v1/rooms/:id/members     # List room members
```

### Users
```
GET    /api/v1/users/me              # Current user profile
PUT    /api/v1/users/me              # Update profile
GET    /api/v1/users/:id             # Get user profile
GET    /api/v1/users/online          # List online users
POST   /api/v1/users/status          # Update status
```

## Pagination
Always paginate list endpoints:
```
GET /api/v1/messages?limit=20&cursor=abc123&direction=before
```

Response:
```json
{
  "data": [...],
  "pagination": {
    "hasMore": true,
    "nextCursor": "xyz789",
    "prevCursor": "abc123"
  }
}
```

## WebSocket Events

### Client to Server
```json
{"type": "message.send", "roomId": "...", "content": "..."}
{"type": "message.typing", "roomId": "..."}
{"type": "room.join", "roomId": "..."}
{"type": "room.leave", "roomId": "..."}
{"type": "ping"}
```

### Server to Client
```json
{"type": "message.new", "message": {...}}
{"type": "message.updated", "message": {...}}
{"type": "message.deleted", "messageId": "..."}
{"type": "user.typing", "userId": "...", "roomId": "..."}
{"type": "user.online", "userId": "..."}
{"type": "user.offline", "userId": "..."}
{"type": "pong"}
{"type": "error", "code": "...", "message": "..."}
```

## Response Format

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "ROOM_NOT_FOUND",
    "message": "The requested room does not exist"
  }
}
```

## HTTP Status Codes
- `200` - Success
- `201` - Created
- `204` - No Content (successful delete)
- `400` - Bad Request (validation error)
- `401` - Unauthorized
- `403` - Forbidden (no permission)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Server Error

## Authentication
- Use Bearer tokens in Authorization header
- WebSocket auth via query param or first message
```
Authorization: Bearer <jwt-token>
ws://host/ws/chat?token=<jwt-token>
```
