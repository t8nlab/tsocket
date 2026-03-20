import { ws, log } from "@titanpl/native";
import { Client } from "./client.js";
import { Rooms } from "./rooms.js";
import { Protocol } from "./protocol.js";
import { runChain } from "./middleware.js";

/**
 * Runtime handles the request lifecycle.
 */
export class Runtime {
  constructor(req) {
    this.req = req;
    
    // Support both socketId (standard Titan) and id (fallback)
    this.socketId = req.socketId || req.id;
    
    this.client = new Client(this.socketId);
    this.handlers = new Map(); // event -> handler
    this.middlewares = [];

    /**
     * The Socket object passed to setup callback.
     */
    this.socket = {
      on: (event, handler) => {
        this.handlers.set(event, handler);
      },

      use: (middleware) => {
        this.middlewares.push(middleware);
      },

      broadcast: (event, data) => {
        if (!ws || typeof ws.broadcast !== 'function') return 0;
        
        try {
          const payload = Protocol.format(event, data);
          ws.broadcast(payload);
          return 1;
        } catch (err) {
          return 0;
        }
      },

      emit: (event, data) => {
        return this.socket.broadcast(event, data);
      },

      to: (room) => {
        return {
          broadcast: (event, data) => {
            const subscribers = Rooms.get(room);
            const payload = Protocol.format(event, data);
            
            let count = 0;
            if (ws && typeof ws.send === 'function') {
              for (const socketId of subscribers) {
                try {
                  ws.send(socketId, payload);
                  count++;
                } catch (err) {
                  // Silent fail for single client delivery in production
                }
              }
            }
            return count;
          }
        };
      }
    };
  }

  /**
   * Resolve event and execute middleware + handler.
   */
  dispatch() {
    const { event, data } = Protocol.parse(this.req);

    runChain(this.client, this.middlewares, () => {
      // Execute handler
      const handler = this.handlers.get(event);
      if (handler) {
        handler(this.client, data);
      }

      // Automatic cleanup for close event
      if (event === "close") {
        this.client.clear();
      }
    });
  }
}

export function createRuntime(req) {
  return new Runtime(req);
}
