const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

test("reset form preserves job intent, rejects mismatches and clears secrets after success", async () => {
  const nodes = new Map();
  const selectors = ["#reset-request", "#reset-confirm", "#reset-email", "#reset-code", "#reset-password", "#reset-repeat", "#reset-message", "#reset-login"];
  for (const selector of selectors) {
    nodes.set(selector, { value: "", hidden: false, listeners: {}, addEventListener(event, handler) { this.listeners[event] = handler; }, focus() {} });
  }
  nodes.get("#reset-confirm").hidden = true;
  const requests = [];
  const context = {
    document: { querySelector: (selector) => nodes.get(selector), querySelectorAll: () => [] },
    location: { search: "?jobUrl=https%3A%2F%2Fexample.com%2Fjob" },
    URLSearchParams, AbortSignal,
    captchaToken: async () => "",
    resetCaptcha() {},
    fetch: async (url, options) => {
      requests.push({ url, body: JSON.parse(options.body) });
      return { ok: true, json: async () => ({ message: "Success" }) };
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../frontend/dist/reset-password.js"), "utf8"), context);
  const event = { preventDefault() {} };
  nodes.get("#reset-email").value = "test@example.com";
  await nodes.get("#reset-request").listeners.submit(event);
  assert.equal(nodes.get("#reset-confirm").hidden, false);
  assert.match(nodes.get("#reset-login").href, /jobUrl=/);
  nodes.get("#reset-password").value = "long-new-password";
  nodes.get("#reset-repeat").value = "different-password";
  await nodes.get("#reset-confirm").listeners.submit(event);
  assert.equal(requests.length, 1);
  assert.match(nodes.get("#reset-message").textContent, /do not match/);
  nodes.get("#reset-repeat").value = "long-new-password";
  nodes.get("#reset-code").value = "12345678";
  await nodes.get("#reset-confirm").listeners.submit(event);
  assert.equal(requests[1].url, "/api/auth/reset-password");
  assert.equal(nodes.get("#reset-password").value, "");
  assert.equal(nodes.get("#reset-code").value, "");
  assert.equal(nodes.get("#reset-confirm").hidden, true);
});
