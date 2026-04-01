# ChatSystem

A real-time chat system built with Node.js, TypeScript, and WebSockets.

## Features

- Real-time messaging via WebSocket
- REST API for rooms and messages
- Multi-room support (direct, group, channel)
- Message status tracking (sent, delivered, read)
- Session management
- Typing indicators

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **HTTP Server**: Express.js
- **WebSocket**: ws
- **Testing**: Jest

## Project Structure

```
src/
├── config/         # Configuration settings
├── controllers/    # HTTP request handlers
├── middleware/     # Express middleware
├── models/         # Data models (future: database schemas)
├── routes/         # API route definitions
├── services/       # Business logic
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── websocket/      # WebSocket handlers
│   ├── handlers/   # Message type handlers
│   └── events/     # Event definitions
└── index.ts        # Application entry point

tests/
├── unit/           # Unit tests
└── integration/    # Integration tests
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd ChatSystem

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Development

```bash
# Run in development mode (with hot reload)
npm run dev
```

### Production

```bash
# Build the project
npm run build

# Start production server
npm start
```

## API Endpoints

### Health Check
```
GET /api/v1/health
```

### Rooms
```
GET    /api/v1/rooms              # List user's rooms
POST   /api/v1/rooms              # Create a room
GET    /api/v1/rooms/:id          # Get room details
DELETE /api/v1/rooms/:id          # Delete a room
POST   /api/v1/rooms/:id/join     # Join a room
POST   /api/v1/rooms/:id/leave    # Leave a room
```

### Messages
```
GET    /api/v1/rooms/:roomId/messages  # Get room messages
GET    /api/v1/messages/:id            # Get single message
DELETE /api/v1/messages/:id            # Delete a message
```

## WebSocket

Connect to `ws://localhost:3000/ws/chat`

### Client to Server Events

```json
{"type": "message.send", "payload": {"roomId": "...", "content": "..."}}
{"type": "message.typing", "payload": {"roomId": "..."}}
{"type": "ping", "payload": {}}
```

### Server to Client Events

```json
{"type": "connected", "payload": {"sessionId": "...", "socketId": "..."}}
{"type": "message.new", "payload": {...message}}
{"type": "user.typing", "payload": {"userId": "...", "roomId": "..."}}
{"type": "user.online", "payload": {"userId": "..."}}
{"type": "user.offline", "payload": {"userId": "..."}}
{"type": "pong", "payload": {}}
{"type": "error", "payload": {"code": "...", "message": "..."}}
```

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Linting & Formatting

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run typecheck
```

## Scripts

| Script | Description |
|--------|-------------|
| `dev` | Run development server with hot reload |
| `build` | Compile TypeScript to JavaScript |
| `start` | Run production server |
| `test` | Run test suite |
| `test:watch` | Run tests in watch mode |
| `test:coverage` | Run tests with coverage report |
| `lint` | Check for linting errors |
| `lint:fix` | Fix linting errors |
| `format` | Format code with Prettier |
| `typecheck` | Check TypeScript types |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `HOST` | localhost | Server host |
| `NODE_ENV` | development | Environment mode |
| `LOG_LEVEL` | info | Logging level |

## License

MIT
