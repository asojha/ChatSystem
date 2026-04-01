# ChatSystem Sequence Diagrams

## 1. WebSocket Connection Flow

```
┌────────┐          ┌────────┐          ┌──────────────┐          ┌──────────────┐
│ Client │          │ Server │          │  WebSocket   │          │   Session    │
│  (JS)  │          │(Express│          │   Server     │          │   Service    │
└───┬────┘          └───┬────┘          └──────┬───────┘          └──────┬───────┘
    │                   │                      │                         │
    │  HTTP GET /       │                      │                         │
    │──────────────────►│                      │                         │
    │                   │                      │                         │
    │  index.html       │                      │                         │
    │◄──────────────────│                      │                         │
    │                   │                      │                         │
    │  WebSocket Connect                       │                         │
    │  ws://host/ws/chat?userId=xxx            │                         │
    │─────────────────────────────────────────►│                         │
    │                   │                      │                         │
    │                   │                      │  create(userId,         │
    │                   │                      │         socketId)       │
    │                   │                      │────────────────────────►│
    │                   │                      │                         │
    │                   │                      │  session                │
    │                   │                      │◄────────────────────────│
    │                   │                      │                         │
    │  { type: "connected",                    │                         │
    │    payload: { sessionId, socketId }}     │                         │
    │◄─────────────────────────────────────────│                         │
    │                   │                      │                         │
    │                   │                      │                         │
    │  Store sessionId  │                      │                         │
    │  & socketId       │                      │                         │
    │                   │                      │                         │
```

## 2. Create Room Flow

```
┌────────┐          ┌────────┐          ┌──────────────┐          ┌──────────────┐
│ Client │          │ Server │          │    Room      │          │    Room      │
│  (JS)  │          │  API   │          │  Controller  │          │   Service    │
└───┬────┘          └───┬────┘          └──────┬───────┘          └──────┬───────┘
    │                   │                      │                         │
    │  POST /api/v1/rooms                      │                         │
    │  { name, type, userId }                  │                         │
    │──────────────────►│                      │                         │
    │                   │                      │                         │
    │                   │  createRoom(req,res) │                         │
    │                   │─────────────────────►│                         │
    │                   │                      │                         │
    │                   │                      │  create(name, type,     │
    │                   │                      │         userId)         │
    │                   │                      │────────────────────────►│
    │                   │                      │                         │
    │                   │                      │                         │
    │                   │                      │  Generate UUID          │
    │                   │                      │  Add creator as member  │
    │                   │                      │  Store in Map           │
    │                   │                      │                         │
    │                   │                      │  room                   │
    │                   │                      │◄────────────────────────│
    │                   │                      │                         │
    │                   │  { success: true,    │                         │
    │                   │    data: room }      │                         │
    │                   │◄─────────────────────│                         │
    │                   │                      │                         │
    │  201 Created      │                      │                         │
    │  { success, data }│                      │                         │
    │◄──────────────────│                      │                         │
    │                   │                      │                         │
    │  Add to local     │                      │                         │
    │  rooms list       │                      │                         │
    │  Render room      │                      │                         │
    │                   │                      │                         │
```

## 3. Send Message Flow (Real-time)

```
┌────────┐     ┌──────────┐     ┌──────────┐     ┌─────────┐     ┌─────────┐     ┌────────┐
│Client A│     │ WebSocket│     │ Message  │     │ Session │     │  Room   │     │Client B│
│(Sender)│     │  Server  │     │ Handler  │     │ Service │     │ Service │     │(Recvr) │
└───┬────┘     └────┬─────┘     └────┬─────┘     └────┬────┘     └────┬────┘     └───┬────┘
    │               │                │                │               │              │
    │ { type: "message.send",        │                │               │              │
    │   payload: { roomId,           │                │               │              │
    │              content }}        │                │               │              │
    │──────────────►│                │                │               │              │
    │               │                │                │               │              │
    │               │ handleSend(ws, │                │               │              │
    │               │   payload,     │                │               │              │
    │               │   clients)     │                │               │              │
    │               │───────────────►│                │               │              │
    │               │                │                │               │              │
    │               │                │ getBySocketId  │               │              │
    │               │                │ (socketId)     │               │              │
    │               │                │───────────────►│               │              │
    │               │                │                │               │              │
    │               │                │   session      │               │              │
    │               │                │◄───────────────│               │              │
    │               │                │                │               │              │
    │               │                │                │  isMember     │              │
    │               │                │                │  (roomId,     │              │
    │               │                │                │   userId)     │              │
    │               │                │────────────────────────────────►              │
    │               │                │                │               │              │
    │               │                │                │   true        │              │
    │               │                │◄────────────────────────────────              │
    │               │                │                │               │              │
    │               │                │                │               │              │
    │               │                │  ┌─────────────────────────┐   │              │
    │               │                │  │ messageService.create() │   │              │
    │               │                │  │ - Generate message ID   │   │              │
    │               │                │  │ - Set status: "sent"    │   │              │
    │               │                │  │ - Store in Map          │   │              │
    │               │                │  └─────────────────────────┘   │              │
    │               │                │                │               │              │
    │               │                │  getById(roomId)               │              │
    │               │                │────────────────────────────────►              │
    │               │                │                │               │              │
    │               │                │   room (with members[])        │              │
    │               │                │◄────────────────────────────────              │
    │               │                │                │               │              │
    │               │ broadcastToRoom│                │               │              │
    │               │ (members,      │                │               │              │
    │               │  message)      │                │               │              │
    │               │◄───────────────│                │               │              │
    │               │                │                │               │              │
    │               │                │                │               │              │
    │ { type: "message.new",         │                │               │              │
    │   payload: { message }}        │                │               │              │
    │◄──────────────│                │                │               │              │
    │               │                │                │               │              │
    │               │ { type: "message.new", ... }    │               │              │
    │               │────────────────────────────────────────────────────────────────►
    │               │                │                │               │              │
    │               │                │                │               │              │
    │  Append to    │                │                │               │              │
    │  message list │                │                │               │   Append to  │
    │               │                │                │               │   message    │
    │               │                │                │               │   list       │
    │               │                │                │               │              │
```

## 4. Load Messages Flow

```
┌────────┐          ┌────────┐          ┌──────────────┐          ┌──────────────┐
│ Client │          │ Server │          │   Message    │          │   Message    │
│  (JS)  │          │  API   │          │  Controller  │          │   Service    │
└───┬────┘          └───┬────┘          └──────┬───────┘          └──────┬───────┘
    │                   │                      │                         │
    │  Click on Room    │                      │                         │
    │                   │                      │                         │
    │  GET /api/v1/rooms/:roomId/messages      │                         │
    │      ?limit=50    │                      │                         │
    │──────────────────►│                      │                         │
    │                   │                      │                         │
    │                   │  getMessages(req,res)│                         │
    │                   │─────────────────────►│                         │
    │                   │                      │                         │
    │                   │                      │  getByRoom(roomId,      │
    │                   │                      │            { limit })   │
    │                   │                      │────────────────────────►│
    │                   │                      │                         │
    │                   │                      │  Filter by roomId       │
    │                   │                      │  Sort by createdAt      │
    │                   │                      │  Apply limit            │
    │                   │                      │                         │
    │                   │                      │  messages[]             │
    │                   │                      │◄────────────────────────│
    │                   │                      │                         │
    │                   │  { success: true,    │                         │
    │                   │    data: messages,   │                         │
    │                   │    pagination }      │                         │
    │                   │◄─────────────────────│                         │
    │                   │                      │                         │
    │  200 OK           │                      │                         │
    │  { success, data }│                      │                         │
    │◄──────────────────│                      │                         │
    │                   │                      │                         │
    │  Render messages  │                      │                         │
    │  in chat area     │                      │                         │
    │                   │                      │                         │
```

## 5. Typing Indicator Flow

```
┌────────┐          ┌──────────┐          ┌──────────┐          ┌────────┐
│Client A│          │ WebSocket│          │ Message  │          │Client B│
│(Typing)│          │  Server  │          │ Handler  │          │(Viewing│
└───┬────┘          └────┬─────┘          └────┬─────┘          └───┬────┘
    │                    │                     │                    │
    │  User types in     │                     │                    │
    │  input field       │                     │                    │
    │                    │                     │                    │
    │ { type: "message.typing",                │                    │
    │   payload: { roomId }}                   │                    │
    │───────────────────►│                     │                    │
    │                    │                     │                    │
    │                    │  handleTyping(ws,   │                    │
    │                    │    payload, clients)│                    │
    │                    │────────────────────►│                    │
    │                    │                     │                    │
    │                    │                     │  Validate session  │
    │                    │                     │  Check membership  │
    │                    │                     │  Get room members  │
    │                    │                     │  Filter out sender │
    │                    │                     │                    │
    │                    │  broadcastToRoom    │                    │
    │                    │  (otherMembers,     │                    │
    │                    │   typingEvent)      │                    │
    │                    │◄────────────────────│                    │
    │                    │                     │                    │
    │                    │ { type: "user.typing",                   │
    │                    │   payload: { userId, roomId }}           │
    │                    │─────────────────────────────────────────►│
    │                    │                     │                    │
    │                    │                     │                    │
    │                    │                     │   Show "User A     │
    │                    │                     │   is typing..."    │
    │                    │                     │                    │
    │                    │                     │   Clear after 3s   │
    │                    │                     │                    │
```

## 6. Join Room Flow

```
┌────────┐          ┌────────┐          ┌──────────────┐          ┌──────────────┐
│ Client │          │ Server │          │    Room      │          │    Room      │
│  (JS)  │          │  API   │          │  Controller  │          │   Service    │
└───┬────┘          └───┬────┘          └──────┬───────┘          └──────┬───────┘
    │                   │                      │                         │
    │  POST /api/v1/rooms/:id/join             │                         │
    │  { userId }       │                      │                         │
    │──────────────────►│                      │                         │
    │                   │                      │                         │
    │                   │  joinRoom(req, res)  │                         │
    │                   │─────────────────────►│                         │
    │                   │                      │                         │
    │                   │                      │  addMember(roomId,      │
    │                   │                      │            userId)      │
    │                   │                      │────────────────────────►│
    │                   │                      │                         │
    │                   │                      │  Get room from Map      │
    │                   │                      │  Check if already member│
    │                   │                      │  Add to members[]       │
    │                   │                      │  Update timestamp       │
    │                   │                      │                         │
    │                   │                      │  updatedRoom            │
    │                   │                      │◄────────────────────────│
    │                   │                      │                         │
    │                   │  { success: true,    │                         │
    │                   │    data: room }      │                         │
    │                   │◄─────────────────────│                         │
    │                   │                      │                         │
    │  200 OK           │                      │                         │
    │  { success, data }│                      │                         │
    │◄──────────────────│                      │                         │
    │                   │                      │                         │
    │  Update local     │                      │                         │
    │  room data        │                      │                         │
    │                   │                      │                         │
```

## 7. Connection Lifecycle

```
┌────────┐          ┌──────────┐          ┌──────────┐
│ Client │          │ WebSocket│          │  Session │
│        │          │  Server  │          │  Service │
└───┬────┘          └────┬─────┘          └────┬─────┘
    │                    │                     │
    │ ═══════════════════════════════════════════════════════════
    │                 CONNECTION PHASE
    │ ═══════════════════════════════════════════════════════════
    │                    │                     │
    │  WebSocket Connect │                     │
    │───────────────────►│                     │
    │                    │  create session     │
    │                    │────────────────────►│
    │                    │     session         │
    │                    │◄────────────────────│
    │  { connected }     │                     │
    │◄───────────────────│                     │
    │                    │                     │
    │ ═══════════════════════════════════════════════════════════
    │               KEEP-ALIVE PHASE (every 30s)
    │ ═══════════════════════════════════════════════════════════
    │                    │                     │
    │  { type: "ping" }  │                     │
    │───────────────────►│                     │
    │  { type: "pong" }  │                     │
    │◄───────────────────│                     │
    │                    │                     │
    │      ... or ...    │                     │
    │                    │                     │
    │                    │  server ping        │
    │                    │  (ws.ping())        │
    │  pong (automatic)  │                     │
    │───────────────────►│                     │
    │                    │  updateActivity     │
    │                    │────────────────────►│
    │                    │                     │
    │ ═══════════════════════════════════════════════════════════
    │               DISCONNECT PHASE
    │ ═══════════════════════════════════════════════════════════
    │                    │                     │
    │  Connection Close  │                     │
    │───────────────────►│                     │
    │                    │  deleteBySocketId   │
    │                    │────────────────────►│
    │                    │                     │
    │                    │  Broadcast          │
    │                    │  user.offline       │
    │                    │──────────────────►  │ (to all clients)
    │                    │                     │
    │ ═══════════════════════════════════════════════════════════
    │               RECONNECT PHASE
    │ ═══════════════════════════════════════════════════════════
    │                    │                     │
    │  Client detects    │                     │
    │  onclose event     │                     │
    │                    │                     │
    │  setTimeout(3000)  │                     │
    │  reconnect         │                     │
    │───────────────────►│                     │
    │                    │                     │
    │  (repeat connect)  │                     │
    │                    │                     │
```

## Summary

| Flow | Protocol | Key Components |
|------|----------|----------------|
| Connect | WebSocket | Client → WS Server → SessionService |
| Create Room | HTTP POST | Client → REST API → RoomController → RoomService |
| Send Message | WebSocket | Client → WS Server → MessageHandler → Broadcast |
| Load Messages | HTTP GET | Client → REST API → MessageController → MessageService |
| Typing | WebSocket | Client → WS Server → MessageHandler → Broadcast (filtered) |
| Join Room | HTTP POST | Client → REST API → RoomController → RoomService |
