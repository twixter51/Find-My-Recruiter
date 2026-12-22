function initializeAuth(): void {
  const button = document.querySelector<HTMLButtonElement>("#auth-submit");
  const message = document.querySelector<HTMLElement>("#auth-message");
  if (!button || !message) return;

  const params = new URLSearchParams(location.search);
  const result = params.get("result");
  const pendingKey = "fmr_pending_job";
  let jobUrl = params.get("jobUrl");

  if (result) {
    jobUrl = sessionStorage.getItem(pendingKey);
    sessionStorage.removeItem(pendingKey);
    const query = jobUrl ? new URLSearchParams({ jobUrl }) : "";
    if (result === "success") {
      location.replace(jobUrl ? "index.html?resume=1&" + query : "index.html");
      return;
    }
    history.replaceState(null, "", jobUrl ? "auth.html?" + query : "auth.html");
    message.textContent = "Google sign-in was canceled or could not finish. Please try again.";
  }

  const preview = document.querySelector<HTMLElement>("#locked-preview");
  const consent = document.querySelector<HTMLElement>("#credit-consent");
  if (preview) preview.hidden = !jobUrl;
  if (!jobUrl && consent) {
    consent.textContent = "Each recruiter page or offer-post batch costs 1 credit, including refreshes.";
  }

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      button.disabled = false;
      message.textContent = "";
    }
  });

  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    message.textContent = "Connecting to Google...";
    try {
      // Keep the job URL in this tab and out of the OAuth redirect.
      if (jobUrl) sessionStorage.setItem(pendingKey, jobUrl);
      else sessionStorage.removeItem(pendingKey);

      const response = await fetch("/api/auth/google", { method: "POST" });
      const data = await response.json();
      if (!response.ok || !data.url) {
        message.textContent = data.error || "Could not start Google sign-in.";
        button.disabled = false;
        return;
      }
      location.assign(data.url);
    } catch {
      message.textContent = "Could not start Google sign-in. Please try again.";
      button.disabled = false;
    }
  });
}

initializeAuth();
