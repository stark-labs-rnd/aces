import assert from "node:assert/strict";
import { test } from "node:test";
import { VISITOR_RECHECK_DELAY_MS, visitorExists, type VisitorLookup } from "../templates/optimization/visitor-check.ts";

const scripted = (answers: Array<"found" | "missing" | "unknown">) => {
  const calls: string[] = [];
  const lookup: VisitorLookup = async (id) => {
    calls.push(id);
    return answers.shift() ?? "missing";
  };
  return { calls, lookup };
};

test("found on the first ask: one call, no wait", async () => {
  const { calls, lookup } = scripted(["found"]);
  const waits: number[] = [];
  assert.equal(await visitorExists("v1", lookup, { sleep: async (ms) => void waits.push(ms) }), true);
  assert.equal(calls.length, 1);
  assert.deepEqual(waits, []);
});

test("404 then found (read-after-write lag): kept after one retry", async () => {
  const { calls, lookup } = scripted(["missing", "found"]);
  const waits: number[] = [];
  assert.equal(await visitorExists("v1", lookup, { sleep: async (ms) => void waits.push(ms) }), true);
  assert.equal(calls.length, 2);
  assert.deepEqual(waits, [VISITOR_RECHECK_DELAY_MS]);
});

test("404 twice: dropped, and only one retry", async () => {
  const { calls, lookup } = scripted(["missing", "missing", "found"]);
  assert.equal(await visitorExists("v1", lookup, { sleep: async () => {} }), false);
  assert.equal(calls.length, 2);
});

test("an API error counts as found (never drop on a slow API)", async () => {
  const { calls, lookup } = scripted(["unknown"]);
  assert.equal(await visitorExists("v1", lookup, { sleep: async () => {} }), true);
  assert.equal(calls.length, 1);
});

test("the delay is configurable and defaults to about a second", async () => {
  assert.ok(VISITOR_RECHECK_DELAY_MS >= 500 && VISITOR_RECHECK_DELAY_MS <= 2000);
  const { lookup } = scripted(["missing", "found"]);
  const waits: number[] = [];
  await visitorExists("v1", lookup, { delayMs: 250, sleep: async (ms) => void waits.push(ms) });
  assert.deepEqual(waits, [250]);
});
