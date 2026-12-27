import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExperienceApi, experienceApiDoctorCheck } from "../src/lib/optimization.ts";

const answering = (status: number, body: unknown = {}) => {
  const sent: { url: string; body: any }[] = [];
  const doFetch = (async (url: string, init: RequestInit) => {
    sent.push({ url, body: JSON.parse(String(init.body)) });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { sent, doFetch };
};

test("sends one real page event, not an empty batch", async () => {
  const { sent, doFetch } = answering(200, { data: { profile: { id: "p" } } });
  await checkExperienceApi("space1", "master", doFetch);
  assert.equal(sent.length, 1);
  assert.match(sent[0].url, /\/v3\/spaces\/space1\/environments\/master\/profiles/);
  assert.equal(sent[0].body.events.length, 1);
  assert.equal(sent[0].body.events[0].type, "page");
});

test("2xx = connected = ok", async () => {
  const { doFetch } = answering(201, {});
  const check = await checkExperienceApi("s", "master", doFetch);
  assert.equal(check.status, "connected");
  assert.equal(experienceApiDoctorCheck(check, "master").status, "ok");
});

test("404 ERR_CONFIG_NOT_FOUND = not connected = fail, with the re-save hint", async () => {
  const { doFetch } = answering(404, { error: { code: "ERR_CONFIG_NOT_FOUND" } });
  const check = await checkExperienceApi("s", "master", doFetch);
  assert.equal(check.status, "not-connected");
  assert.equal(check.detail, "ERR_CONFIG_NOT_FOUND");
  const row = experienceApiDoctorCheck(check, "master");
  assert.equal(row.status, "fail");
  assert.match(row.detail!, /isn't live yet/);
  assert.match(row.detail!, /Re-save/);
});

test("400 (validation) is not success", async () => {
  const { doFetch } = answering(400, { message: "events: invalid" });
  const check = await checkExperienceApi("s", "master", doFetch);
  assert.equal(check.status, "rejected");
  const row = experienceApiDoctorCheck(check, "master");
  assert.notEqual(row.status, "ok");
  assert.match(row.detail!, /400/);
});

test("network error = unknown = warn", async () => {
  const doFetch = (async () => {
    throw new Error("offline");
  }) as unknown as typeof fetch;
  const check = await checkExperienceApi("s", "master", doFetch);
  assert.equal(check.status, "unknown");
  assert.equal(experienceApiDoctorCheck(check, "master").status, "warn");
});
