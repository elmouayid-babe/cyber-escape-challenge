import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { app } from "../server/index.js";

let server;
let baseUrl;

test.before(async () => {
  server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

test("rooms endpoint exposes exactly four playable puzzles without answers", async () => {
  const response = await fetch(`${baseUrl}/api/rooms`);
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.rooms.length, 4);
  assert.deepEqual(payload.rooms.map((room) => room.id), ["crypto", "web", "forensics", "network"]);
  for (const room of payload.rooms) {
    assert.equal("answer" in room, false);
    assert.equal("fragment" in room, false);
  }
});

test("verification accepts the suspicious network IP", async () => {
  const response = await fetch(`${baseUrl}/api/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ roomId: "network", answer: "10.24.46.99" })
  });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.correct, true);
  assert.match(payload.fragment, /FRAGMENT 04/);
});

test("verification accepts the correct Caesar answer", async () => {
  const response = await fetch(`${baseUrl}/api/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ roomId: "crypto", answer: "musée" })
  });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.correct, true);
  assert.match(payload.fragment, /FRAGMENT 01/);
});

test("verification rejects an incorrect answer", async () => {
  const response = await fetch(`${baseUrl}/api/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ roomId: "crypto", answer: "wrong" })
  });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.correct, false);
});

test("verification rejects unknown rooms and malformed answers", async () => {
  const unknownRoom = await fetch(`${baseUrl}/api/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ roomId: "missing", answer: "x" })
  });
  assert.equal(unknownRoom.status, 400);

  const malformed = await fetch(`${baseUrl}/api/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ roomId: "crypto", answer: 42 })
  });
  assert.equal(malformed.status, 400);
});
