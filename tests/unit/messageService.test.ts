import { messageService } from '../../src/services/messageService';

describe('MessageService', () => {
  beforeEach(() => {
    // Clear messages between tests by creating and deleting
  });

  describe('create', () => {
    it('should create a message with correct properties', () => {
      const message = messageService.create('user1', 'room1', 'Hello world');

      expect(message).toBeDefined();
      expect(message.id).toBeDefined();
      expect(message.content).toBe('Hello world');
      expect(message.senderId).toBe('user1');
      expect(message.roomId).toBe('room1');
      expect(message.status).toBe('sent');
      expect(message.createdAt).toBeInstanceOf(Date);
      expect(message.updatedAt).toBeInstanceOf(Date);
    });

    it('should generate unique IDs for each message', () => {
      const message1 = messageService.create('user1', 'room1', 'First');
      const message2 = messageService.create('user1', 'room1', 'Second');

      expect(message1.id).not.toBe(message2.id);
    });
  });

  describe('getById', () => {
    it('should return message by ID', () => {
      const created = messageService.create('user1', 'room1', 'Test message');
      const found = messageService.getById(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
      expect(found?.content).toBe('Test message');
    });

    it('should return undefined for non-existent ID', () => {
      const found = messageService.getById('non-existent-id');

      expect(found).toBeUndefined();
    });
  });

  describe('getByRoom', () => {
    it('should return messages for a room', () => {
      messageService.create('user1', 'room-test', 'Message 1');
      messageService.create('user1', 'room-test', 'Message 2');
      messageService.create('user1', 'other-room', 'Other room message');

      const roomMessages = messageService.getByRoom('room-test');

      expect(roomMessages.length).toBeGreaterThanOrEqual(2);
      expect(roomMessages.every((m) => m.roomId === 'room-test')).toBe(true);
    });

    it('should respect limit parameter', () => {
      for (let i = 0; i < 5; i++) {
        messageService.create('user1', 'limit-room', `Message ${i}`);
      }

      const messages = messageService.getByRoom('limit-room', { limit: 3 });

      expect(messages.length).toBeLessThanOrEqual(3);
    });
  });

  describe('updateStatus', () => {
    it('should update message status', () => {
      const message = messageService.create('user1', 'room1', 'Test');
      const updated = messageService.updateStatus(message.id, 'delivered');

      expect(updated).toBeDefined();
      expect(updated?.status).toBe('delivered');
      expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(message.updatedAt.getTime());
    });

    it('should return undefined for non-existent message', () => {
      const updated = messageService.updateStatus('non-existent', 'delivered');

      expect(updated).toBeUndefined();
    });
  });

  describe('delete', () => {
    it('should delete a message', () => {
      const message = messageService.create('user1', 'room1', 'To delete');
      const deleted = messageService.delete(message.id);

      expect(deleted).toBe(true);
      expect(messageService.getById(message.id)).toBeUndefined();
    });

    it('should return false for non-existent message', () => {
      const deleted = messageService.delete('non-existent');

      expect(deleted).toBe(false);
    });
  });
});
