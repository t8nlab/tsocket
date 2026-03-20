/**
 * TitanPl sends raw strings -> we normalize.
 */
export const Protocol = {
  /**
   * Parse incoming message.
   * If Titan event is "open" or "close", data is null/empty.
   * If event is "message":
   *   - If body is JSON: { event, data }
   *   - If not JSON: event = "message", data = body
   */
  parse(req) {
    const { event: nativeEvent, body } = req;

    if (nativeEvent !== "message") {
      return { event: nativeEvent, data: body };
    }

    if (!body) {
      return { event: "message", data: null };
    }

    try {
      const parsed = JSON.parse(body);
      if (parsed && typeof parsed === "object" && "event" in parsed) {
        return {
          event: parsed.event || "message",
          data: "data" in parsed ? parsed.data : parsed
        };
      }
      return { event: "message", data: parsed };
    } catch (e) {
      // Not JSON or parse error -> treat as raw message
      return { event: "message", data: body };
    }
  },

  /**
   * Format outgoing message.
   * Always: {"event": "name", "data": ...}
   */
  format(event, data) {
    return JSON.stringify({ event, data });
  }
};
