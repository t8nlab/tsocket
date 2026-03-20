/**
 * Simple + Predictable Room System
 * Scope: per worker only
 */
export const rooms = new Map(); // Room Name -> Set of socketId

/**
 * Client Storage - Persists across requests in the same worker
 * Scope: per worker only
 */
export const clients = new Map(); // socketId -> metadata Map

export const Rooms = {
  join(roomId, socketId) {
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    rooms.get(roomId).add(socketId);
  },

  leave(roomId, socketId) {
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.delete(socketId);
      if (room.size === 0) {
        rooms.delete(roomId);
      }
    }
  },

  get(roomId) {
    return rooms.get(roomId) || new Set();
  },

  list(socketId) {
    const list = [];
    for (const [name, set] of rooms) {
      if (set.has(socketId)) {
        list.push(name);
      }
    }
    return list;
  },

  clear(socketId) {
    for (const [name, set] of rooms) {
      set.delete(socketId);
      if (set.size === 0) {
        rooms.delete(name);
      }
    }
  }
};
