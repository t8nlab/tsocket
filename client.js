import { ws, log } from "@titanpl/native";
import { Protocol } from "./protocol.js";
import { Rooms, clients } from "./rooms.js";

/**
 * Lightweight Client Object.
 * No lifecycle hooks, no reconnect logic.
 */
export class Client {
  constructor(socketId) {
    this.id = socketId;

    if (!clients.has(this.id)) {
      clients.set(this.id, new Map());
    }
  }

  /**
   * Send formatted event to this client.
   */
  send(event, data) {
    if (!ws) return;

    try {
      const payload = Protocol.format(event, data);
      ws.send(this.id, payload);
    } catch (err) {
      // Internal error handling if needed
    }
  }

  /**
   * Join a room.
   */
  join(room) {
    Rooms.join(room, this.id);
  }

  /**
   * Leave a room.
   */
  leave(room) {
    Rooms.leave(room, this.id);
  }

  /**
   * Get all rooms for this client.
   */
  get rooms() {
    return Rooms.list(this.id);
  }

  /**
   * Set metadata key for this client.
   */
  set(key, value) {
    clients.get(this.id).set(key, value);
  }

  /**
   * Get metadata key for this client.
   */
  get(key) {
    return clients.get(this.id).get(key);
  }

  /**
   * Clear all metadata and rooms for this client (for close event).
   */
  clear() {
    Rooms.clear(this.id);
    clients.delete(this.id);
  }
}
