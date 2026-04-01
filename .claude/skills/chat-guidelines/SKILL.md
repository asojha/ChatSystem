---
name: chat-guidelines
description: Best practices for chat systems. Use when implementing messaging, sessions, real-time features, or WebSocket connections.
---

# Chat System Guidelines

## Message Handling
- Validate all incoming messages before processing
- Handle concurrent messages safely with proper locking
- Preserve message ordering using timestamps or sequence IDs
- Implement rate limiting to prevent spam/abuse
- Store messages with sender, recipient, timestamp, and status

## WebSocket Patterns
- Use heartbeat/ping-pong mechanism for connection health
- Handle reconnection with exponential backoff (1s, 2s, 4s, 8s...)
- Buffer messages during disconnection for replay
- Implement connection timeout (30-60 seconds idle)
- Use rooms/channels for group messaging

## User Sessions
- Track active sessions with unique session IDs
- Handle reconnections gracefully (resume vs new session)
- Clean up idle sessions after configurable timeout
- Store session metadata (device, IP, last active)
- Support multiple sessions per user (multi-device)

## Message States
- `sending` - Message is being transmitted
- `sent` - Server received the message
- `delivered` - Recipient's client received it
- `read` - Recipient viewed the message
- `failed` - Message could not be delivered

## Security Best Practices
- Sanitize all user input to prevent XSS
- Authenticate WebSocket connections on handshake
- Encrypt sensitive messages (E2E encryption for private chats)
- Validate message permissions (can user send to this room?)
- Log security events for audit

## Performance Considerations
- Use message queues for high-volume systems (Redis, RabbitMQ)
- Implement pagination for message history
- Cache frequently accessed data (user profiles, room info)
- Consider horizontal scaling with sticky sessions or pub/sub

## Error Handling
- Return meaningful error codes and messages
- Log errors with session/message context
- Never expose internal system details to clients
- Implement graceful degradation for partial failures
