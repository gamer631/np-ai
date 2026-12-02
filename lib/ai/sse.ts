/**
 * Encode one named Server-Sent Event frame.
 *
 * The terminating blank line is required by the SSE event-stream format.
 */
export function formatSseEvent(
  event: string,
  payload: Record<string, unknown>,
): string {
  if (!/^[a-z][a-z0-9_-]*$/i.test(event)) {
    throw new TypeError("Invalid server-sent event name.");
  }

  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}
