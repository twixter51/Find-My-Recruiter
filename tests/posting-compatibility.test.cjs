const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Readable } = require("node:stream");
const { gzipSync, brotliCompressSync, deflateSync } = require("node:zlib");
const { readHtml } = require("../backend/dist/posting-page");
const { parseJobPosting } = require("../backend/dist/job-parser");

const description = "Create and maintain data pipelines. Work closely with business partners to deliver reliable reports.";
const url = "https://example.org/jobs/123";
const job = { "@type": "JobPosting", title: "Analyst", hiringOrganization: { name: "Company" }, description };
const metadata = value => '<script type="Application/LD+JSON; charset=utf-8">' + JSON.stringify(value) + "</script>";

function body(bytes, encoding) {
  const stream = Readable.from([bytes.subarray(0, 3), bytes.subarray(3)]);
  stream.headers = { "content-encoding": encoding };
  return readHtml(stream, AbortSignal.timeout(3000));
}

test("reader decodes chunked identity, gzip, deflate and Brotli responses", async () => {
  const html = metadata({ ...job, title: "Analyst – Zürich" });
  for (const [encoding, compress] of Object.entries({ identity: Buffer.from, gzip: gzipSync, deflate: deflateSync, br: brotliCompressSync })) {
    const decoded = await body(compress(Buffer.from(html)), encoding);
    assert.equal(decoded, html);
    assert.equal(parseJobPosting(decoded, url).title, "Analyst – Zürich");
  }
});

test("compressed and raw HTML have size limits and broken data fails closed", async () => {
  const big = Buffer.alloc(2_000_001);
  await assert.rejects(body(big, "identity"), /too large/);
  await assert.rejects(body(gzipSync(big), "gzip"), /too large/);
  await assert.rejects(body(Buffer.from("bad"), "gzip"));
  await assert.rejects(body(Buffer.from("bad"), "other"), /Unsupported/);
});

test("Greenhouse extracts full descriptions and handles whitespace, titles containing at and ambiguous boards", () => {
  const html = '<title>Job Application for Lead at HQ  at Example Labs</title><h1>Lead at HQ </h1>' +
    '<div class="job__location">New York</div><div class="job__description">' + description + "</div>";
  for (const host of ["job-boards.greenhouse.io", "job-boards.eu.greenhouse.io"]) {
    const link = "https://" + host + "/example/jobs/123";
    const result = parseJobPosting(html, link);
    assert.equal(result.company, "Example Labs");
    assert.deepEqual(result.locations, ["New York"]);
    assert.equal(result.description, description);
    const alternate = html.replace(/<title>.*<\/title>/, '<title>page_title</title><div class="image-container"><img alt="Example Labs Logo"></div>');
    assert.equal(parseJobPosting(alternate, link).company, "Example Labs");
    assert.equal(parseJobPosting(html.replace("Example Labs", "Summer Intern Program"), link).company, "");
  }
  assert.throws(() => parseJobPosting(html, url));
});

test("Apple data must be JSON and match the role in the URL", () => {
  const jobsData = { jobNumber: "123-4", postingTitle: "Engineer", description, locations: [{ city: "Sunnyvale", stateProvince: "CA" }] };
  const literal = JSON.stringify(JSON.stringify({ loaderData: { jobDetails: { jobsData } } }));
  const html = '<script>window.__staticRouterHydrationData = JSON.parse(' + literal + ');</script>';
  const link = "https://jobs.apple.com/en-us/details/123-4/engineer";
  const result = parseJobPosting(html, link);
  assert.equal(result.company, "Apple");
  assert.deepEqual(result.locations, ["Sunnyvale, CA"]);
  assert.throws(() => parseJobPosting(html, link.replace("123-4", "999")));
  assert.throws(() => parseJobPosting(html.replace(literal, "unknown()"), link));
  assert.throws(() => parseJobPosting(html, link.replace("apple.com", "apple.com.example.org")));
});

test("filled jobs, stale metadata and generic results pages cannot start paid searches", () => {
  for (const html of [
    "<h2>This job has expired</h2>" + metadata(job),
    "<h1>We're sorry… the job you are trying to apply for has been filled.</h1>" + metadata(job),
    "<p id='closing_date'>This job is now closed</p>" + metadata(job),
    metadata({ ...job, validThrough: "2020-01-01" }),
    '<h1>Careers</h1><a>Apply now</a><meta name="description" content="' + description + '">',
    '<h1>Vancouver</h1><div>Required Qualifications</div><meta name="description" content="' + description + '">',
  ]) assert.throws(() => parseJobPosting(html, url), { status: 422 });
  assert.equal(parseJobPosting(metadata({ ...job, validThrough: "2099-01-01" }), url).title, job.title);
});

test("selection from multiple job entries respects IDs in query strings", () => {
  const html = metadata({ "@graph": [
    { ...job, title: "One", url: "/view?id=1" },
    { ...job, title: "Two", url: "/view?id=2" },
  ] });
  assert.equal(parseJobPosting(html, "https://example.org/view/?id=2&utm_source=email").title, "Two");
  assert.throws(() => parseJobPosting(html, "https://example.org/view?id=3"), /multiple jobs/);
  assert.throws(() => parseJobPosting('<div itemtype="https://schema.org/JobPosting"></div>'.repeat(2), url), /multiple jobs/);
});

test("nested microdata supplies SmartRecruiters location", () => {
  const html = '<div itemtype="https://schema.org/JobPosting"><meta itemprop="title" content="Analyst">' +
    '<div itemprop="jobLocation"><meta itemprop="addressLocality" content="Lima"><meta itemprop="addressCountry" content="Peru"></div>' +
    '<div itemprop="description">' + description + '</div></div>';
  assert.deepEqual(parseJobPosting(html, url).locations, ["Lima, Peru"]);
});

test("Gem and Oracle previews preserve roles for review without assuming an employer", () => {
  const html = '<meta property="og:title" content="Analyst"><meta property="og:description" content="' + description + '">';
  for (const link of ["https://jobs.gem.com/company/abc", "https://org.fa.oraclecloud.com/sites/CX/job/123"]) {
    const result = parseJobPosting(html, link);
    assert.equal(result.title, "Analyst");
    assert.equal(result.company, "");
  }
  assert.throws(() => parseJobPosting(html, url));
});
