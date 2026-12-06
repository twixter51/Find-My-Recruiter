const { test } = require("node:test");
const assert = require("node:assert/strict");
const { isPublicAddress, validatePostingUrl, readPostingPage } = require("../backend/dist/posting-page");
const { parseJobPosting } = require("../backend/dist/job-parser");

test("SSRF range checks block private, metadata, loopback and IPv6 equivalents", () => {
  for (const address of ["127.0.0.1", "10.0.0.1", "172.16.0.1", "192.168.1.1", "169.254.169.254", "0.0.0.0", "100.64.0.1", "::1", "::", "fc00::1", "fe80::1", "::ffff:127.0.0.1", "::ffff:169.254.169.254"]) {
    assert.equal(isPublicAddress(address), false, address);
  }
  assert.equal(isPublicAddress("8.8.8.8"), true);
});

test("job URL validation rejects credentials, schemes and custom ports", () => {
  for (const url of ["file:///etc/passwd", "ftp://example.com/job", "https://user:password@example.com", "https://example.com:8443/job"]) {
    assert.throws(() => validatePostingUrl(url));
  }
  assert.equal(validatePostingUrl("https://example.com/job#fragment").hash, "");
});

test("fetcher rejects a literal local address before making an HTTP request", async () => {
  await assert.rejects(readPostingPage("http://127.0.0.1/"), /publicly accessible/);
  await assert.rejects(readPostingPage("http://[::1]/"), /publicly accessible/);
});

test("parser rejects unrelated pages and parses generic structured job listings", () => {
  assert.throws(() => parseJobPosting("<h1>Welcome</h1><p>Our company website</p>", "https://example.com"));
  const job = { "@type": "JobPosting", title: "Data Analyst", description: "Analyze business data and communicate findings to the team. Responsibilities include reporting and testing.", hiringOrganization: { name: "Example" } };
  const result = parseJobPosting(`<script type="application/ld+json">${JSON.stringify(job)}</script>`, "https://example.com/job");
  assert.equal(result.title, "Data Analyst");
  assert.equal(result.company, "Example");
});
