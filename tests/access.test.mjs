// signs in as each seed account and checks what it can see
import { test } from "node:test";
import assert from "node:assert/strict";

const api = "http://127.0.0.1:54321";
const key = process.env.SUPABASE_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
const password = "local-test-password";

async function signIn(email) {
  const res = await fetch(`${api}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  assert.equal(res.status, 200, `sign-in failed for ${email}: ${JSON.stringify(body)}`);
  return body.access_token;
}

async function nodeIds(token) {
  const headers = { apikey: key };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${api}/rest/v1/nodes?select=id&order=id`, { headers });
  return (await res.json()).map((node) => node.id);
}

test("admin sees every node", async () => {
  const ids = await nodeIds(await signIn("admin@example.com"));
  assert.deepEqual(ids, ["soil-001", "soil-002", "soil-003", "soil-004", "soil-005"]);
});

test("farmer only sees their own nodes", async () => {
  const ids = await nodeIds(await signIn("farmer@example.com"));
  assert.deepEqual(ids, ["soil-001", "soil-002", "soil-003"]);
});

test("new user sees nothing yet", async () => {
  const ids = await nodeIds(await signIn("newbie@example.com"));
  assert.deepEqual(ids, []);
});

test("not signed in sees nothing", async () => {
  assert.deepEqual(await nodeIds(null), []);
});

test("new user can't give themselves a node", async () => {
  const token = await signIn("newbie@example.com");
  const res = await fetch(`${api}/rest/v1/node_access`, {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ user_id: "00000000-0000-0000-0000-0000000000f2", node_id: "soil-004" }),
  });
  assert.equal(res.status, 403);
});
