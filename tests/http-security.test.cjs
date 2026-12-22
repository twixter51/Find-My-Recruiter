const { test } = require("node:test");
const assert = require("node:assert/strict");
const { gzipSync } = require("node:zlib");

process.env.NODE_ENV = "test";
process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY = "test-secret";
process.env.SUPABASE_PUBLISHABLE_KEY = "test-public";
const { app } = require("../backend/dist/server");

test("Google sign-in flow, cookies, headers and unsafe requests", async () => {
  const realFetch = global.fetch;
  const calls = [];
  let exchange;
  const user = { id: "user", email_confirmed_at: "2026-01-01", identities: [{ provider: "email" }] };
  global.fetch = async (url, options) => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (path.endsWith("/token")) {
      exchange = { grant: new URL(url).search, ...JSON.parse(options.body) };
      return { ok: true, json: async () => ({ access_token: "session-token", expires_in: 3600, user }) };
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
    let response = await post("/api/auth/google", {}, { Origin: "https://evil.example" });
    assert.equal(response.status, 403);
    assert.equal(calls.length, 0);
    for (const route of ["signup", "login", "forgot-password", "reset-password"]) {
      assert.equal((await post("/api/auth/" + route, {})).status, 404);
    }
    response = await post("/api/auth/google", {});
    assert.equal(response.status, 200);
    const url = new URL((await response.json()).url);
    assert.equal(url.origin + url.pathname, process.env.SUPABASE_URL + "/auth/v1/authorize");
    assert.equal(url.searchParams.get("provider"), "google");
    assert.equal(url.searchParams.get("redirect_to"), origin + "/api/auth/callback");
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly; SameSite=Lax/);
    const verifier = cookie.split(";")[0].split("=")[1];
    assert.equal(url.searchParams.get("code_challenge"), require("node:crypto").createHash("sha256").update(verifier).digest("base64url"));
    const callback = (query, Cookie = cookie.split(";")[0]) => realFetch(origin + "/api/auth/callback?" + query, {
      redirect: "manual", headers: { Cookie },
    });
    for (const attempt of [() => callback("error=access_denied"), () => callback("code=abc", ""), () => callback("code=abc")]) {
      response = await attempt();
      assert.equal(response.headers.get("location"), "/auth.html?result=failed");
      assert.doesNotMatch(response.headers.get("set-cookie"), /fmr_session/);
    }
    assert.equal(calls.filter(path => path.endsWith("/token")).length, 1);
    user.identities.push({ provider: "google" });
    response = await callback("code=xyz");
    assert.deepEqual(exchange, { grant: "?grant_type=pkce", auth_code: "xyz", code_verifier: verifier });
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("location"), "/auth.html?result=success");
    assert.match(response.headers.get("set-cookie"), /fmr_verifier=;/);
    assert.match(response.headers.get("set-cookie"), /fmr_session=session-token.*HttpOnly; SameSite=Strict/);
    assert.match((await post("/api/auth/logout", {})).headers.get("set-cookie"), /fmr_session=;/);
    response = await realFetch(origin + "/auth.html");
    assert.match(await response.text(), /Continue with Google/);
    assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal((await realFetch(origin + "/api/recent-searches")).status, 404);
    response = await realFetch(origin + "/api/auth/google", {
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
