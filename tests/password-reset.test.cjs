const { test } = require("node:test");
const assert = require("node:assert/strict");
const { requestPasswordReset, resetPassword } = require("../backend/dist/password-reset");

process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY = "test-secret";
process.env.SUPABASE_PUBLISHABLE_KEY = "test-public";

test("password reset verifies recovery code before password update and keeps tokens server-side", async () => {
  const original = global.fetch;
  const calls = [];
  global.fetch = async (url, options) => {
    const path = new URL(url).pathname;
    const body = JSON.parse(options.body);
    calls.push({ path, body, method: options.method, headers: options.headers });
    let data = true;
    if (path.endsWith("/verify")) {
      data = { access_token: "recovery-only", user: { email: "person@example.com" } };
    }
    return { ok: true, json: async () => data };
  };
  try {
    const result = await resetPassword({ email: "person@example.com", code: "12345678", password: "new-password-123", access_token: "attacker-token" });
    assert.equal(result, undefined);
    const verify = calls.find((call) => call.path.endsWith("/verify"));
    assert.deepEqual(verify.body, { email: "person@example.com", token: "12345678", type: "recovery" });
    const update = calls.find((call) => call.path.endsWith("/user"));
    assert.equal(update.method, "PUT");
    assert.equal(update.headers.Authorization, "Bearer recovery-only");
    assert.deepEqual(update.body, { password: "new-password-123" });
  } finally {
    global.fetch = original;
  }
});

test("expired codes and wrong-account sessions never update passwords", async () => {
  const original = global.fetch;
  let updates = 0;
  let expired = true;
  global.fetch = async (url) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/user")) updates += 1;
    if (path.endsWith("/verify")) {
      if (expired) return { ok: false, status: 403, json: async () => ({ code: "otp_expired" }) };
      return { ok: true, json: async () => ({ access_token: "bad", user: { email: "someone-else@example.com" } }) };
    }
    return { ok: true, json: async () => true };
  };
  try {
    const input = { email: "person@example.com", code: "123456", password: "valid-password" };
    await assert.rejects(resetPassword(input), /expired/);
    expired = false;
    await assert.rejects(resetPassword(input), /could not be verified/);
    assert.equal(updates, 0);
    await assert.rejects(resetPassword({ ...input, code: "not-a-code" }), /numeric code/);
    await assert.rejects(resetPassword({ ...input, password: "short" }), /password/);
  } finally {
    global.fetch = original;
  }
});

test("reset email requests are bounded and do not disclose missing accounts", async () => {
  const original = global.fetch;
  let allow = true;
  let mailCalls = 0;
  global.fetch = async (url) => {
    if (new URL(url).pathname.endsWith("/recover")) {
      mailCalls += 1;
      return { ok: false, status: 400, json: async () => ({ code: "user_not_found" }) };
    }
    return { ok: true, json: async () => allow };
  };
  try {
    await requestPasswordReset("person@example.com");
    allow = false;
    await assert.rejects(requestPasswordReset("person@example.com"), (error) => error.status === 429);
    assert.equal(mailCalls, 1);
  } finally {
    global.fetch = original;
  }
});
