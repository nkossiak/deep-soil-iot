// needs local supabase + `npm run functions:serve` running
import { test } from "node:test";
import assert from "node:assert/strict";

const url = "http://127.0.0.1:54321/functions/v1/upload-readings";
const tokenA = "local-dev-token-gateway-a";

// unique time per run so old test data doesn't get in the way
const time = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();

function upload(readings, token = tokenA) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-gateway-token": token },
    body: JSON.stringify({ readings }),
  }).then(async (res) => ({ status: res.status, body: await res.json() }));
}

test("wrong token gets turned away", async () => {
  const res = await upload([], "nope");
  assert.equal(res.status, 401);
});

test("saves a batch and skips it when sent again", async () => {
  const batch = [
    { node_id: "soil-001", measured_at: time, moisture_pct: 23.4, temperature_c: 12.1, ph: null },
    { node_id: "soil-002", measured_at: time, moisture_pct: 27.2 },
  ];

  const first = await upload(batch);
  assert.equal(first.status, 200);
  assert.deepEqual(first.body, { saved: 2, duplicates: 0, rejected: [] });

  const again = await upload(batch);
  assert.deepEqual(again.body, { saved: 0, duplicates: 2, rejected: [] });
});

test("node from another gateway gets rejected", async () => {
  const res = await upload([{ node_id: "soil-005", measured_at: time }]);
  assert.equal(res.body.saved, 0);
  assert.equal(res.body.rejected[0].error, "node_id is not on this gateway");
});

test("bad values get rejected and good ones still save", async () => {
  const later = new Date(Date.parse(time) + 60000).toISOString();
  const res = await upload([
    { node_id: "soil-003", measured_at: later, moisture_pct: 150 },
    { node_id: "soil-003", measured_at: "2026-12-01 12:00" },
    { node_id: "soil-003", measured_at: later, ec_us_cm: 410.5 },
    { node_id: "soil-003", measured_at: later, ec_us_cm: 410 },
  ]);

  assert.equal(res.body.saved, 1);
  assert.deepEqual(res.body.rejected.map((r) => r.index), [0, 1, 2]);
});

test("impossible date gets rejected without breaking the batch", async () => {
  const later = new Date(Date.parse(time) + 120000).toISOString();
  const res = await upload([
    { node_id: "soil-003", measured_at: "2026-02-30T00:00:00Z", moisture_pct: 20 },
    { node_id: "soil-003", measured_at: later, moisture_pct: 21 },
  ]);

  assert.equal(res.status, 200);
  assert.equal(res.body.saved, 1);
  assert.deepEqual(res.body.rejected.map((r) => r.index), [0]);
});

test("body without readings is a bad request", async () => {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-gateway-token": tokenA },
    body: JSON.stringify({ hello: "there" }),
  });
  assert.equal(res.status, 400);
});
