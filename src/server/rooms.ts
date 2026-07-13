import { Server } from 'socket.io';
export interface Room { id: string; name: string; users: Map<string, User>; language: string; code: string; cursors: Map<string, CursorPosition>; createdAt: Date; }
export interface User { id: string; name: string; color: string; }
export interface CursorPosition { line: number; ch: number; }
export class RoomManager {
  private rooms: Map<string, Room> = new Map();
  createRoom(name: string, language: string, creatorId: string, creatorName: string): Room {
    const id = Math.random().toString(36).substring(2, 8);
    const room: Room = { id, name, users: new Map([[creatorId, { id: creatorId, name: creatorName, color: this.assignColor() }]]), language, code: '', cursors: new Map(), createdAt: new Date() };
    this.rooms.set(id, room); return room;
  }
  joinRoom(roomId: string, userId: string, userName: string): Room | null {
    const room = this.rooms.get(roomId); if (!room) return null;
    room.users.set(userId, { id: userId, name: userName, color: this.assignColor() }); return room;
  }
  leaveRoom(roomId: string, userId: string): void { this.rooms.get(roomId)?.users.delete(userId); }
  private assignColor(): string { const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F']; return colors[Math.floor(Math.random() * colors.length)]; }
}
export function setupSocketHandlers(io: Server, manager: RoomManager): void {
  io.on('connection', (socket) => {
    socket.on('room:create', ({ name, language }) => { const room = manager.createRoom(name, language, socket.id, socket.handshake.auth.name); socket.join(room.id); socket.emit('room:created', room); });
    socket.on('room:join', ({ roomId }) => { const room = manager.joinRoom(roomId, socket.id, socket.handshake.auth.name); if (room) { socket.join(roomId); socket.emit('room:joined', room); socket.to(roomId).emit('user:joined', { userId: socket.id }); } });
    socket.on('code:update', ({ roomId, code, cursors }) => { socket.to(roomId).emit('code:updated', { userId: socket.id, code, cursors }); });
    socket.on('disconnecting', () => { socket.rooms.forEach(roomId => { manager.leaveRoom(roomId, socket.id); socket.to(roomId).emit('user:left', { userId: socket.id }); }); });
  });
}
