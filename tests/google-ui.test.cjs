const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

test("Google sign-in keeps a pending job in the tab through cancellation and resumes it once", async () => {
  const source = fs.readFileSync(require.resolve("../frontend/dist/auth.js"), "utf8");
  const storage = new Map();
  const jobUrl = "https://example.com/jobs?id=1&team=engineering";
  const pending = "?" + new URLSearchParams({ jobUrl });
  let target;
  const navigate = url => { target = url; };
  function load(search) {
    const button = { addEventListener(name, handler) { this[name] = handler; } };
    const message = {};
    vm.runInNewContext(source, {
      URLSearchParams,
      location: { search, replace: navigate, assign: navigate },
      history: { replaceState: (_, __, url) => navigate(url) },
      sessionStorage: {
        getItem: key => storage.get(key),
        setItem: (key, value) => storage.set(key, value),
        removeItem: key => storage.delete(key),
      },
      document: { querySelector: selector => selector === "#auth-submit" ? button : message },
      window: { addEventListener() {} },
      fetch: async (url, options) => {
        assert.equal(url, "/api/auth/google");
        assert.equal(options.method, "POST");
        assert.equal(options.body, undefined);
        return { ok: true, json: async () => ({ url: "https://example.supabase.co/auth/v1/authorize" }) };
      },
    });
    return { button, message };
  }

  await load(pending).button.click();
  assert.equal(target, "https://example.supabase.co/auth/v1/authorize");
  const retry = load("?result=failed");
  assert.equal(target, "auth.html" + pending);
  assert.match(retry.message.textContent, /try again/);
  await retry.button.click();
  load("?result=success");
  assert.equal(target, "index.html?resume=1&" + pending.slice(1));
  load("?result=success");
  assert.equal(target, "index.html");
});
