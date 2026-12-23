import { load } from "cheerio";
import { PostingError } from "./posting-page";

type JsonObject = Record<string, unknown>;

export interface JobDetails {
  title: string;
  company: string;
  locations: string[];
  team: string;
  description: string;
  sourceUrl: string;
  warnings: string[];
}

function asObject(value: unknown): JsonObject {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as JsonObject;
  }

  return {};
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  return value === undefined ? [] : [value];
}

function text(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const fragment = load(value);
  fragment("script, style, noscript").remove();
  fragment("br").replaceWith("\n");
  fragment("p, li, div").append("\n");

  return fragment.root().text()
    .replace(/[\t \u00a0]+/g, " ")
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    .trim();
}

function namedText(value: unknown): string {
  if (typeof value === "string") {
    return text(value);
  }

  return text(asObject(value).name);
}

// JSON-LD may be an object, an array, or nested inside an @graph.
function findJobPostings(value: unknown, jobs: JsonObject[], depth = 0): void {
  if (depth > 20 || !value || typeof value !== "object") {
    return;
  }

  const object = asObject(value);
  const types = asArray(object["@type"]);

  if (types.some((type) => typeof type === "string" && /(^|\/)JobPosting$/.test(type))) {
    jobs.push(object);
    return;
  }

  for (const child of Object.values(value)) {
    findJobPostings(child, jobs, depth + 1);
  }
}

function locationText(value: unknown): string {
  if (typeof value === "string") {
    return text(value);
  }

  const place = asObject(value);
  const addressValue = place.address || place;

  if (typeof addressValue === "string") {
    return text(addressValue);
  }

  const address = asObject(addressValue);
  const parts = [
    text(address.addressLocality),
    text(address.addressRegion),
    namedText(address.addressCountry),
  ];

  return parts.filter(Boolean).join(", ") || namedText(place);
}

// Apple ships the selected role as a JSON string in the router data.
// Parse the two JSON layers without executing any script from the page.
function appleJob(script: string, pathname: string): JsonObject | undefined {
  const prefix = "window.__staticRouterHydrationData = JSON.parse(";
  if (!script.startsWith(prefix)) return;
  try {
    const literal = script.slice(prefix.length).replace(/\);?\s*$/, "");
    const data = JSON.parse(JSON.parse(literal));
    const job = data?.loaderData?.jobDetails?.jobsData;
    if (!job?.jobNumber || pathname.split("/")[3] !== job.jobNumber) return;
    return {
      title: job.postingTitle,
      hiringOrganization: "Apple",
      description: [text(job.jobSummary), text(job.description)].filter(Boolean).join("\n\n"),
      jobLocation: asArray(job.locations).map(place => {
        const { city, stateProvince, countryName, name } = asObject(place);
        return [city || name, stateProvince, countryName].filter(Boolean).join(", ");
      }),
    };
  } catch {
    return;
  }
}

export function parseJobPosting(html: string, sourceUrl: string): JobDetails {
  const $ = load(html);
  const jobs: JsonObject[] = [];

  const url = new URL(sourceUrl);
  $('script[type]').each((_index, element) => {
    const type = $(element).attr("type")?.split(";")[0].trim().toLowerCase();
    if (type !== "application/ld+json") return;
    try {
      findJobPostings(JSON.parse($(element).text()), jobs);
    } catch {
      // A malformed metadata block shouldn't prevent HTML fallbacks.
    }
  });

  let structured: JsonObject = jobs[0] || {};
  if (!jobs.length && url.hostname === "jobs.apple.com" && /^\/[^/]+\/details\//.test(url.pathname)) {
    for (const script of $("script").toArray()) {
      const apple = appleJob($(script).text().trim(), url.pathname);
      if (apple) {
        structured = apple;
        break;
      }
    }
  }

  if (jobs.length > 1) {
    const matches = jobs.filter((job) => {
      const link = job.url || asObject(job.mainEntityOfPage)["@id"];

      try {
        const candidate = new URL(String(link), sourceUrl);
        const current = new URL(sourceUrl);
        return Boolean(link) && candidate.origin === current.origin
          && candidate.pathname.replace(/\/$/, "") === current.pathname.replace(/\/$/, "")
          && [...candidate.searchParams].every(([key, value]) => current.searchParams.getAll(key).includes(value));
      } catch {
        return false;
      }
    });

    if (matches.length !== 1) {
      throw new PostingError("This page lists multiple jobs. Paste a link to one specific posting.", 422);
    }

    structured = matches[0];
  }

  $("script, style, noscript, nav, footer, template, [hidden]").remove();
  const headings = $("h1,h2,h3,[role=alert],#closing_date").map((_i, el) => $(el).text().trim()).get();
  const closed = /(?:this (?:job|position|posting)|the job you.{0,40}) (?:has (?:expired|been filled)|is (?:(?:now )?closed|(?:not|no longer) available))/i;
  if (headings.some(value => closed.test(value))) {
    throw new PostingError("This job is no longer available. Try an active posting or search by company.", 422);
  }
  if (typeof structured.validThrough === "string") {
    const date = structured.validThrough;
    const expiry = Date.parse(/^\d{4}-\d\d-\d\d$/.test(date) ? date + "T23:59:59.999Z" : date);
    if (expiry < Date.now()) throw new PostingError("This posting is past its closing date. Try a newer link.", 422);
  }

  // Prefer standard microdata if present; otherwise use page-wide fallbacks.
  const scopes = $('[itemtype$="/JobPosting"]');
  if (!jobs.length && scopes.length > 1) {
    throw new PostingError("This page lists multiple jobs. Paste a link to one specific posting.", 422);
  }
  const jobScope = scopes.first();
  const scope = jobScope.length ? jobScope : $("html");

  function field(selector: string): string {
    const element = scope.find(selector).first();
    return text(element.attr("content") || element.html() || "");
  }

  function meta(name: string): string {
    return text($(`meta[property="${name}"], meta[name="${name}"]`).first().attr("content"));
  }

  function labeledValue(label: RegExp): string {
    let result = "";

    scope.find("dt, p, li").each((_index, element) => {
      const node = $(element);
      const value = node.text().trim();
      const match = value.match(label);

      if (!result && match) {
        result = match[1]?.trim() || text(node.next("dd").html() || "");
        if (result) return false;
      }
    });

    return result;
  }

  function descriptionSection(): string {
    let result = "";

    scope.find("h2, h3").each((_index, element) => {
      if (result || !/^(job description|description|about (the|this) (job|role)|the role)$/i.test($(element).text().trim())) {
        return;
      }

      const siblings = $(element).nextUntil("h1, h2, h3");
      result = siblings.map((_i, sibling) => text($(sibling).html() || "")).get().join("\n\n");
    });

    return result;
  }

  const title = text(structured.title)
    || field('[itemprop="title"]')
    || field("h1")
    || meta("og:title");

  const pageTitle = $("title").first().text().replace(/\s+/g, " ").trim();
  const greenhouse = /^(?:job-boards(?:\.eu)?|boards)\.greenhouse\.io$/.test(url.hostname)
    && $(".job__description").length === 1;
  const airbnb = url.hostname === "careers.airbnb.com" && $(".job-detail.active").length === 1;
  const walmart = url.hostname === "careers.walmart.com" && /\/jobs\/[^/]+\/?$/.test(url.pathname)
    && pageTitle.endsWith(" - Walmart Careers");
  const snap = url.hostname === "careers.snap.com" && url.pathname === "/job" && url.searchParams.has("id");
  let siteCompany = "";
  const prefix = "Job Application for " + title.replace(/\s+/g, " ") + " at ";
  if (greenhouse) {
    const logo = $('.image-container img[alt$=" Logo"]').first().attr("alt");
    const board = pageTitle.startsWith(prefix) ? pageTitle.slice(prefix.length).trim() : logo?.slice(0, -5).trim() || "";
    if (!/\b(?:intern|internship|graduate) program\b/i.test(board)) siteCompany = board;
  }
  if (airbnb) siteCompany = "Airbnb";
  if (walmart) siteCompany = "Walmart";
  if (snap) siteCompany = "Snap";
  if (/\.jobs\.personio\.(?:de|com)$/.test(url.hostname)) siteCompany = pageTitle.split(" | Jobs at ")[1]?.trim() || "";

  const company = asArray(structured.hiringOrganization).map(namedText).find(Boolean)
    || field('[itemprop="hiringOrganization"] [itemprop="name"]')
    || field('[itemprop="hiringOrganization"]')
    || siteCompany
    || labeledValue(/^(?:company|employer)(?:\s*:\s*(.*)|\s*)$/i)
    || labeledValue(/^Job (?:ID|number):\s*[^|\n]+\|\s*(.+)$/i);

  const description = text(structured.description)
    || field('[itemprop="description"]')
    || (greenhouse && field(".job__description"))
    || (airbnb && field(".job-detail.active"))
    || descriptionSection()
    || meta("og:description")
    || meta("description");

  let locations = asArray(structured.jobLocation).map(locationText).filter(Boolean);

  if (!locations.length) {
    locations = scope.find('[itemprop="jobLocation"]')
      .map((_index, element) => {
        const place = $(element);
        const address = ["addressLocality", "addressRegion", "addressCountry"]
          .map(key => place.find('[itemprop="' + key + '"]').first().attr("content"))
          .filter(Boolean).join(", ");
        return text(place.attr("content") || address || place.html() || "");
      })
      .get()
      .filter(Boolean);
  }

  if (!locations.length && greenhouse) {
    const location = field(".job__location");
    if (location) locations.push(location);
  }

  if (!locations.length) {
    // Accessibility labels are useful across differently styled websites.
    locations = scope.find('[aria-label="location"], [aria-label="Location"]')
      .parent().find("li")
      .map((_index, element) => text($(element).html() || ""))
      .get().filter(Boolean);
  }

  if (!locations.length) {
    const location = labeledValue(/^(?:location|locations|job location)(?:\s*:\s*(.*)|\s*)$/i);

    if (location) {
      locations.push(location);
    }
  }

  if (structured.jobLocationType === "TELECOMMUTE") {
    locations.unshift("Remote");
  }

  const team = namedText(structured.employmentUnit)
    || field('[itemprop="employmentUnit"]')
    || labeledValue(/^(?:team|department)(?:\s*:\s*(.*)|\s*)$/i)
    || text(scope.find('[aria-label="team"], [aria-label="Team"]').parent().find("a").first().html() || "");

  // Gem and Oracle often serve only a public preview. Leave the employer
  // empty so these pages open for review instead of triggering a paid query.
  const preview = (url.hostname === "jobs.gem.com" && /^\/[^/]+\/[^/]+\/?$/.test(url.pathname))
    || (url.hostname.endsWith(".oraclecloud.com") && /\/job\/\d+\/?$/.test(url.pathname));
  const pageText = $.root().text();
  const hasJobEvidence = jobs.length > 0 || jobScope.length > 0 || structured.title
    || greenhouse || airbnb || (preview && meta("og:title") && meta("og:description"))
    || /job (id|description)/i.test(pageText)
    || headings.some(value => /^(?:minimum|required|preferred) qualifications/i.test(value))
    || (company && /qualifications|responsibilities|apply (now|for|to)/i.test(pageText));

  if (!hasJobEvidence || !title || description.length < 80) {
    throw new PostingError("Couldn't extract a job posting from this page. It may require JavaScript, sign-in, or a different posting link.", 422);
  }

  const warnings: string[] = [];

  if (!jobs.length) {
    warnings.push("Read from page content; review the extracted details.");
  }

  if (!company || !locations.length) {
    warnings.push("Some details weren't explicitly provided and are shown as Not listed.");
  }

  return {
    title,
    company,
    locations: [...new Set(locations)],
    team,
    description,
    sourceUrl,
    warnings,
  };
}

