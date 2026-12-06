const { test } = require("node:test");
const assert = require("node:assert/strict");
const { captchaFields } = require("../backend/dist/auth");

test("configured CAPTCHA requires a token and forwards only the expected field", () => {
  const old = process.env.HCAPTCHA_SITE_KEY;
  try {
    delete process.env.HCAPTCHA_SITE_KEY;
    assert.deepEqual(captchaFields(undefined), {});
    process.env.HCAPTCHA_SITE_KEY = "test-site";
    assert.throws(() => captchaFields(undefined));
    assert.throws(() => captchaFields({ token: "forged" }));
    assert.deepEqual(captchaFields("challenge-token"), { gotrue_meta_security: { captcha_token: "challenge-token" } });
  } finally {
    if (old === undefined) delete process.env.HCAPTCHA_SITE_KEY;
    else process.env.HCAPTCHA_SITE_KEY = old;
  }
});
