import { Router } from 'express';
import { messageController } from '../controllers/messageController';
import { roomController } from '../controllers/roomController';

const router = Router();

// Health check
router.get('/health', (_, res) => {
  res.json({ success: true, data: { status: 'UP' } });
});

// Room routes
router.get('/rooms', roomController.getRooms);
router.post('/rooms', roomController.createRoom);
router.get('/rooms/:id', roomController.getRoom);
router.delete('/rooms/:id', roomController.deleteRoom);
router.post('/rooms/:id/join', roomController.joinRoom);
router.post('/rooms/:id/leave', roomController.leaveRoom);

// Message routes
router.get('/rooms/:roomId/messages', messageController.getMessages);
router.get('/messages/:id', messageController.getMessage);
router.delete('/messages/:id', messageController.deleteMessage);

export default router;
