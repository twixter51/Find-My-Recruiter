const { test } = require("node:test");
const assert = require("node:assert/strict");
const { gzipSync } = require("node:zlib");

process.env.NODE_ENV = "test";
process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY = "test-secret";
process.env.SUPABASE_PUBLISHABLE_KEY = "test-public";
delete process.env.HCAPTCHA_SITE_KEY;
const { app } = require("../backend/dist/server");

test("HTTP recovery flow, cookies, headers and unsafe requests", async () => {
  const realFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, options) => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (path.endsWith("/verify")) {
      return { ok: true, json: async () => ({ access_token: "reset-token", user: { email: "test@example.com" } }) };
    }
    return { ok: true, json: async () => true };
  };
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  process.env.APP_ORIGIN = origin;
  const post = (route, body, headers = {}) => realFetch(origin + route, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  try {
    let response = await post("/api/auth/forgot-password", { email: "test@example.com" }, { Origin: "https://evil.example" });
    assert.equal(response.status, 403);
    assert.equal(calls.length, 0);
    response = await post("/api/auth/forgot-password", { email: "test@example.com" });
    assert.equal(response.status, 200);
    assert.match((await response.json()).message, /If an account exists/);
    response = await post("/api/auth/reset-password", { email: "test@example.com", code: "12345678", password: "new-password123" });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("set-cookie"), /fmr_session=;/);
    assert.match((await response.json()).message, /Password updated/);
    assert.equal(calls.filter((path) => path.endsWith("/user")).length, 1);
    response = await realFetch(origin + "/reset-password.html");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal((await realFetch(origin + "/api/recent-searches")).status, 404);
    response = await realFetch(origin + "/api/auth/login", {
      method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "Content-Encoding": "gzip" }, body: gzipSync("{}"),
    });
    assert.equal(response.status, 415);
    response = await post("/api/recruiters", { company: "Example" });
    assert.equal(response.status, 401);
  } finally {
    global.fetch = realFetch;
    await new Promise((resolve) => server.close(resolve));
  }
});
