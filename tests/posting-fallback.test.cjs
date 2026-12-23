const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadForm(status, data = { error: "The job site returned HTTP 429." }) {
  const nodes = {};
  let destination;
  const document = {
    querySelectorAll: () => [],
    querySelector: key => nodes[key] ??= {
      hidden: true,
      querySelector: () => null,
      addEventListener(event, fn) { this[event] = fn; },
      setCustomValidity() {},
    },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve("../frontend/dist/main.js"), "utf8"), {
    document, URL, URLSearchParams, AbortSignal,
    window: { location: { search: "", assign(url) { destination = url; } } },
    updateAccount: async () => true,
    fetch: async () => ({ ok: status === 200, status, json: async () => data }),
  });
  return {
    nodes,
    async submit(url) {
      nodes["#job-url"].value = url;
      await nodes["#job-form"].submit({ preventDefault() {} });
      return destination;
    },
  };
}

test("blocked Workday pages offer editable hints without launching a paid search", async () => {
  const { nodes, submit } = loadForm(502);
  const link = nodes["#manual-search"];
  for (const [url, company, title] of [
    ["https://nvidia.wd5.myworkdayjobs.com/en-US/NVIDIAExternalCareerSite/job/Software-Engineer--Platform-Engineering_JR2031609?source=test&auto=1", "nvidia", "Software Engineer Platform Engineering"],
    ["https://workday.wd5.myworkdayjobs.com/en-US/Workday/job/USA-CA-Pleasanton/Software-Engineer--Workday-Orchestrate-Platform_JR-0112007-1", "workday", "Software Engineer Workday Orchestrate Platform"],
    ["https://example.wd1.myworkdayjobs.com/Careers/job/Remote/Data-Analyst_R123/apply", "example", "Data Analyst"],
  ]) {
    assert.equal(await submit(url), undefined);
    assert.equal(link.hidden, false);
    assert.equal(link.href, "recruiters.html?" + new URLSearchParams({ manual: "1", company, title }));
    assert.match(nodes["#search-status"].textContent, /No credit used/);
    nodes["#job-url"].input();
    assert.equal(link.hidden, true);
  }
});

test("other unreadable sites allow manual entry and account errors stay separate", async () => {
  const url = "https://example.wd1.myworkdayjobs.com.other.com/jobs";
  for (const status of [422, 504, 401, 402, 429]) {
    const { nodes, submit } = loadForm(status);
    await submit(url);
    const link = nodes["#manual-search"];
    assert.equal(link.hidden, ![422, 504].includes(status));
    if (!link.hidden) assert.equal(link.href, "recruiters.html?manual=1");
  }
});

test("blocked board links suggest editable fields and discard unrelated parameters", async () => {
  for (const [url, company, role] of [
    ["https://jobs.gem.com/Example/xyz?auto=1", "Example", null],
    ["https://jobs.dayforcehcm.com/en-US/Example/jobs/123", "Example", null],
    ["https://jobs.ashbyhq.com/Example/xyz", "Example", null],
    ["https://jobs.lever.co/Example/xyz/apply", "Example", null],
    ["https://jobs.smartrecruiters.com/Example/123-sales-associate", "Example", "sales associate"],
    ["https://in.linkedin.com/jobs/view/data-scientist-at-Example-123", "Example", "data scientist"],
    ["https://job-boards.greenhouse.io/Example/jobs/123", "Example", null],
    ["https://org.fa.oraclecloud.com/sites/CX/job/123", "org", null],
  ]) {
    const { nodes, submit } = loadForm(502);
    await submit(url);
    const params = new URL(nodes["#manual-search"].href, "https://app.example").searchParams;
    assert.equal(params.get("company"), company);
    assert.equal(params.get("title"), role);
    assert.equal(params.get("manual"), "1");
    assert.equal(params.has("auto"), false);
  }
});

test("only parsed jobs with a company start a recruiter search automatically", async () => {
  for (const company of ["", "Example"]) {
    const { submit } = loadForm(200, { job: { title: "Analyst", team: "Data", company, warnings: [] } });
    const result = new URL(await submit("https://example.com/jobs/1"), "https://app.example");
    assert.equal(result.searchParams.get("title"), "Analyst");
    assert.equal(result.searchParams.get("team"), "Data");
    assert.equal(result.searchParams.has("auto"), Boolean(company));
    assert.equal(result.searchParams.has("manual"), !company);
  }
});
