import test from "node:test";
import assert from "node:assert/strict";
import { formatSseEvent } from "../lib/ai/sse.ts";

test("formats a named event with real LF separators and a terminating blank line", () => {
  assert.equal(
    formatSseEvent("token", { text: "Namaste" }),
    'event: token\ndata: {"text":"Namaste"}\n\n',
  );
});

test("preserves JSON-escaped newlines and Unicode inside the data payload", () => {
  const frame = formatSseEvent("token", { text: "first line\nदोस्रो लाइन 🌄" });
  const lines = frame.split("\n");
  assert.equal(lines[0], "event: token");
  assert.equal(lines[1].slice(0, 6), "data: ");
  assert.deepEqual(JSON.parse(lines[1].slice(6)), { text: "first line\nदोस्रो लाइन 🌄" });
  assert.equal(lines.at(-1), "");
  assert.equal(lines.at(-2), "");
});

test("rejects event names that could inject additional SSE fields", () => {
  for (const event of ["token\ndata: forged", "bad event", "bad:event", ""]) {
    assert.throws(() => formatSseEvent(event, { ok: true }), TypeError);
  }
});

test("serializes empty payload objects as valid JSON", () => {
  assert.equal(formatSseEvent("done", {}), "event: done\ndata: {}\n\n");
});
