import { createRuntime } from "./runtime.js";

/**
 * createSocket
 * Creates a TitanPl action that wraps the native WebSocket system.
 * 
 * @param {Function} setup - A function (socket) => { ... } that registers handlers.
 * @returns {Function} - A TitanPl action: (req) => { ... }
 */
export function createSocket(setup) {
  return (req) => {
    const runtime = createRuntime(req);
    
    // Setup handlers and middleware
    setup(runtime.socket);
    
    // Dispatch the request
    runtime.dispatch();
  };
}
