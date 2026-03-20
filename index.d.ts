/**
 * @package @t8n/tsocket
 * TitanPL Realtime DX Layer — The ultimate functions-based WebSocket extension.
 */

/**
 * Represents a connected WebSocket client.
 * Provides a stateful, expressive interface for interacting with a single socket.
 */
export interface Client {
  /** 
   * The unique socket ID assigned by Titan native runtime. 
   */
  readonly id: string;

  /** 
   * Gets the list of room names the client is currently a member of.
   * @example
   * console.log(client.rooms); // ['room1', 'global']
   */
  readonly rooms: string[];

  /**
   * Sends an event directly to this client.
   * @param event - The name of the event to trigger on the client.
   * @param data - The payload to send (will be JSON-serialized).
   * @example
   * client.send("welcome", { user: "Titan", msg: "Hello!" });
   */
  send(event: string, data: any): void;

  /**
   * Adds the client to a specific room. Rooms are worker-local.
   * @param room - The name of the room to join.
   * @example
   * client.join("chat_room_1");
   */
  join(room: string): void;

  /**
   * Removes the client from a specific room.
   * @param room - The name of the room to leave.
   * @example
   * client.leave("chat_room_1");
   */
  leave(room: string): void;

  /**
   * Sets metadata value for the current socket session.
   * This state persists across multiple messages in the same worker.
   * @param key - Metadata key.
   * @param value - Metadata value.
   * @example
   * client.set("isAuthed", true);
   * client.set("username", "JohnDoe");
   */
  set(key: string, value: any): void;

  /**
   * Retrieves metadata value for the current socket session.
   * @param key - Metadata key.
   * @returns The stored value or undefined.
   * @example
   * const username = client.get("username");
   */
  get(key: string): any;
}

/** 
 * Middleware function executed linearly before handlers.
 * @param client - The current Client instance.
 * @param next - Function to proceed to the next middleware or handler.
 */
export type Middleware = (client: Client, next: () => void) => void;

/**
 * Event handler function called when a specific event is received.
 * @param client - The Client who sent the message.
 * @param data - The parsed payload (data field from incoming JSON or raw message).
 */
export type Handler = (client: Client, data: any) => void;

/**
 * The core tSocket interface provided to the setup callback.
 * Manages event registration, broadcasting, and middleware.
 */
export interface Socket {
  /**
   * Registers a handler for a specific event.
   * Maps directly to req.event ("open", "message", "close") or tSocket protocol events.
   * @param event - Event name.
   * @param handler - Function to execute.
   * @example
   * socket.on("chat", (client, data) => { ... });
   */
  on(event: string, handler: Handler): void;

  /**
   * Broadcasts an event to ALL currently connected clients in the worker.
   * @param event - Event name.
   * @param data - Payload.
   * @example
   * socket.broadcast("system_announcement", "Server maintenance in 10 mins");
   */
  broadcast(event: string, data: any): void;

  /**
   * Alias for socket.broadcast().
   */
  emit(event: string, data: any): void;

  /**
   * Targets a specific room for subsequent actions.
   * @param room - The room name to target.
   * @example
   * socket.to("gaming").broadcast("match_start", { id: 123 });
   */
  to(room: string): {
    /** 
     * Broadcasts an event only to clients in the specified room.
     */
    broadcast(event: string, data: any): void;
  };

  /**
   * Registers a synchronous middleware.
   * @param middleware - The middleware function.
   * @example
   * socket.use((client, next) => {
   *   if (client.get("banned")) return;
   *   next();
   * });
   */
  use(middleware: Middleware): void;
}

/** 
 * Setup callback function where you define your socket logic.
 */
export type SocketSetup = (socket: Socket) => void;

/**
 * Creates an "Extended" TitanPL action for handling WebSockets with high-level features.
 * 
 * Includes: 
 * - Multi-event routing (beyond just 'message')
 * - Stateful Client objects
 * - Room systems (Pub/Sub)
 * - Middleware pipelines
 * - Protocol normalization
 * 
 * @param setup - The configuration callback.
 * @returns A Titan-compatible action function.
 * @example
 * export const wsAction = createSocket((socket) => {
 *   socket.on("open", (client) => console.log("Joined:", client.id));
 *   socket.on("message", (client, data) => socket.broadcast("echo", data));
 * });
 */
export function createSocket(setup: SocketSetup): (req: any) => void;
