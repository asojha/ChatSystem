import { roomService } from '../../src/services/roomService';

describe('RoomService', () => {
  describe('create', () => {
    it('should create a room with correct properties', () => {
      const room = roomService.create('Test Room', 'group', 'creator1');

      expect(room).toBeDefined();
      expect(room.id).toBeDefined();
      expect(room.name).toBe('Test Room');
      expect(room.type).toBe('group');
      expect(room.members).toContain('creator1');
      expect(room.createdAt).toBeInstanceOf(Date);
    });

    it('should support different room types', () => {
      const directRoom = roomService.create('Direct', 'direct', 'user1');
      const groupRoom = roomService.create('Group', 'group', 'user1');
      const channelRoom = roomService.create('Channel', 'channel', 'user1');

      expect(directRoom.type).toBe('direct');
      expect(groupRoom.type).toBe('group');
      expect(channelRoom.type).toBe('channel');
    });
  });

  describe('getById', () => {
    it('should return room by ID', () => {
      const created = roomService.create('Find Me', 'group', 'user1');
      const found = roomService.getById(created.id);

      expect(found).toBeDefined();
      expect(found?.name).toBe('Find Me');
    });

    it('should return undefined for non-existent ID', () => {
      const found = roomService.getById('non-existent');

      expect(found).toBeUndefined();
    });
  });

  describe('getByUser', () => {
    it('should return rooms user is a member of', () => {
      const room1 = roomService.create('Room 1', 'group', 'test-user');
      const room2 = roomService.create('Room 2', 'group', 'test-user');
      roomService.create('Other Room', 'group', 'other-user');

      const userRooms = roomService.getByUser('test-user');

      expect(userRooms.length).toBeGreaterThanOrEqual(2);
      expect(userRooms.some((r) => r.id === room1.id)).toBe(true);
      expect(userRooms.some((r) => r.id === room2.id)).toBe(true);
    });
  });

  describe('addMember', () => {
    it('should add a member to the room', () => {
      const room = roomService.create('Add Member Test', 'group', 'creator');
      const updated = roomService.addMember(room.id, 'new-member');

      expect(updated).toBeDefined();
      expect(updated?.members).toContain('new-member');
      expect(updated?.members).toContain('creator');
    });

    it('should not add duplicate members', () => {
      const room = roomService.create('Duplicate Test', 'group', 'creator');
      roomService.addMember(room.id, 'member1');
      roomService.addMember(room.id, 'member1');

      const found = roomService.getById(room.id);
      const memberCount = found?.members.filter((m) => m === 'member1').length;

      expect(memberCount).toBe(1);
    });
  });

  describe('removeMember', () => {
    it('should remove a member from the room', () => {
      const room = roomService.create('Remove Test', 'group', 'creator');
      roomService.addMember(room.id, 'to-remove');
      const updated = roomService.removeMember(room.id, 'to-remove');

      expect(updated).toBeDefined();
      expect(updated?.members).not.toContain('to-remove');
    });
  });

  describe('isMember', () => {
    it('should return true if user is a member', () => {
      const room = roomService.create('Member Check', 'group', 'member-user');

      expect(roomService.isMember(room.id, 'member-user')).toBe(true);
    });

    it('should return false if user is not a member', () => {
      const room = roomService.create('Member Check 2', 'group', 'creator');

      expect(roomService.isMember(room.id, 'non-member')).toBe(false);
    });

    it('should return false for non-existent room', () => {
      expect(roomService.isMember('non-existent', 'user')).toBe(false);
    });
  });

  describe('delete', () => {
    it('should delete a room', () => {
      const room = roomService.create('To Delete', 'group', 'creator');
      const deleted = roomService.delete(room.id);

      expect(deleted).toBe(true);
      expect(roomService.getById(room.id)).toBeUndefined();
    });
  });
});
