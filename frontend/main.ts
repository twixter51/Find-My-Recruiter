const form = document.querySelector<HTMLFormElement>("#job-form");
const jobInput = document.querySelector<HTMLInputElement>("#job-url");
const statusMessage = document.querySelector<HTMLParagraphElement>("#search-status");
const manualSearch = document.querySelector<HTMLAnchorElement>("#manual-search");

// Board names and job slugs are hints only. Never auto-submit them.
function manualSearchLink(url: URL, title = "", team = ""): string {
  const params = new URLSearchParams({ manual: "1" });
  const tenant = url.hostname.match(/^([a-z0-9-]+)\.wd\d+\.myworkdayjobs\.com$/i);
  const path = url.pathname.split("/").filter(Boolean);
  let company = "";
  let role = "";
  if (tenant) {
    company = tenant[1];
    role = url.pathname.match(/\/job\/(?:[^/]+\/)?([^/]+)_[^/]+(?:\/apply)?\/?$/i)?.[1] || "";
  } else if (/^(?:jobs(?:\.eu)?\.lever\.co|jobs\.ashbyhq\.com|jobs\.gem\.com|apply\.workable\.com|job-boards(?:\.eu)?\.greenhouse\.io)$/.test(url.hostname) && path.length >= 2) {
    company = path[0];
  } else if (url.hostname === "jobs.smartrecruiters.com" && path.length === 2) {
    company = path[0];
    role = path[1].replace(/^\d+-?/, "");
  } else if (url.hostname.endsWith(".oraclecloud.com") && path.includes("job")) {
    company = url.hostname.split(".")[0];
  } else if (url.hostname === "jobs.dayforcehcm.com" && path.includes("jobs")) {
    company = path[/^[a-z]{2}-[a-z]{2}$/i.test(path[0]) ? 1 : 0];
  } else if (url.hostname.endsWith(".linkedin.com") && path[0] === "jobs" && path[1] === "view") {
    const match = path[2]?.match(/^(.+)-at-(.+)-\d+$/);
    if (match) [, role, company] = match;
  }

  function hint(slug: string): string {
    try {
      return decodeURIComponent(slug).replace(/[-_\s]+/g, " ").trim().slice(0, 200);
    } catch {
      return "";
    }
  }
  const employer = hint(company);
  if (employer) params.set("company", employer);
  if (!title) title = hint(role);
  if (title) params.set("title", title.slice(0, 200));
  if (team) params.set("team", team.slice(0, 200));
  return "recruiters.html?" + params;
}

interface JobDetails {
  title: string;
  company: string;
  locations: string[];
  team: string;
  description: string;
  sourceUrl: string;
  warnings: string[];
}

let inputVersion = 0;

document.querySelectorAll<HTMLButtonElement>("[data-sample-action]").forEach((button) => {
  button.addEventListener("click", async () => {
    const link = button.closest("li")?.querySelector<HTMLAnchorElement>("a");
    const feedback = document.querySelector<HTMLElement>("#sample-status");

    if (!link || !jobInput || !feedback) {
      return;
    }

    if (button.dataset.sampleAction === "copy") {
      try {
        await navigator.clipboard.writeText(link.href);
        feedback.textContent = "Job link copied.";
        return;
      } catch {
        feedback.textContent = "Copy isn't available. The link is selected in the form so you can copy it manually.";
      }
    } else {
      feedback.textContent = "Sample ready. Select Find contacts.";
    }

    jobInput.value = link.href;
    jobInput.dispatchEvent(new Event("input", { bubbles: true }));
    jobInput.focus();
    jobInput.select();
  });
});

if (!form || !jobInput || !statusMessage) {
  throw new Error("The job search form is missing required elements.");
}

// Clear old feedback when the user changes the link.
jobInput.addEventListener("input", () => {
  inputVersion += 1;
  if (manualSearch) manualSearch.hidden = true;
  jobInput.setCustomValidity("");
  statusMessage.textContent = "";
});

form.addEventListener("submit", async (event) => {
  // Keep the browser on this page instead of submitting and reloading it.
  event.preventDefault();

  const value = jobInput.value.trim();
  let jobUrl: URL;

  try {
    jobUrl = new URL(value);

    if (jobUrl.protocol !== "https:" && jobUrl.protocol !== "http:") {
      throw new Error("Only web links are supported.");
    }
  } catch {
    statusMessage.textContent = "";
    jobInput.setCustomValidity(
      "Enter a complete job URL starting with https:// or http://."
    );
    jobInput.reportValidity();
    return;
  }

  const button = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]'
  );

  if (button?.disabled) {
    return;
  }

  if (button) {
    button.disabled = true;
  }

  const submittedVersion = inputVersion;
  if (manualSearch) manualSearch.hidden = true;

  statusMessage.textContent = "Reading job posting...";

  try {
    // Preserve the intended job and show locked placeholders before any API search.
    if (!await updateAccount()) {
      const pending = new URLSearchParams({ jobUrl: jobUrl.href });
      window.location.assign(`auth.html?${pending}`);
      return;
    }

    const response = await fetch("/api/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jobUrl: jobUrl.href,
      }),
      signal: AbortSignal.timeout(30000),
    });

    const data: {
      message?: string;
      error?: string;
      job?: JobDetails;
      saved?: boolean;
      recruiterSearch?: { company: string; team: string };
    } = await response.json();

    if (data.saved) {
      document.dispatchEvent(new Event("search-saved"));
    }

    if (submittedVersion !== inputVersion) {
      return;
    }

    if (!response.ok) {
      if (manualSearch && [422, 502, 504].includes(response.status)) {
        manualSearch.href = manualSearchLink(jobUrl);
        manualSearch.hidden = false;
        statusMessage.textContent = (data.error || "Couldn't read this posting.") + " No credit used.";
        return;
      }
      throw new Error(
        data.error || "The server couldn't accept this link."
      );
    }

    if (!data.job) {
      throw new Error("The server didn't return job details. Please try another posting.");
    }

    const company = data.recruiterSearch?.company ?? data.job.company;
    if (!company.trim() || company.length > 200 || data.job.team.length > 200) {
      window.location.assign(manualSearchLink(jobUrl, data.job.title, data.job.team));
      return;
    }

    const parameters = new URLSearchParams({
      auto: "1",
      title: data.job.title,
      company,
      team: data.recruiterSearch?.team ?? data.job.team,
    });

    if (data.job.warnings.length) {
      parameters.set("notice", data.job.warnings.join(" "));
    }

    window.location.assign(`recruiters.html?${parameters.toString()}`);
  } catch (error) {
    if (submittedVersion !== inputVersion) {
      return;
    }

    if (error instanceof TypeError) {
      statusMessage.textContent =
        "Couldn't reach the server. Start it with npm start and open http://localhost:3000.";
    } else if (error instanceof Error) {
      statusMessage.textContent = error.message;
    } else {
      statusMessage.textContent = "Something went wrong. Please try again.";
    }
  } finally {
    if (button) {
      button.disabled = false;
    }
  }
});


// Returning from login resumes the job once. Remove the flag before submission
// so reloading cannot accidentally repeat the automatic search.
const resumeParameters = new URLSearchParams(window.location.search);

if (resumeParameters.get("resume") === "1" && resumeParameters.get("jobUrl")) {
  jobInput.value = resumeParameters.get("jobUrl") || "";
  history.replaceState(null, "", "index.html");
  form.requestSubmit();
}
