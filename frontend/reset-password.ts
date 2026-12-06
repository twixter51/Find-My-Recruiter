function initializePasswordReset(): void {
  const requestForm = document.querySelector<HTMLFormElement>("#reset-request")!;
  const confirmForm = document.querySelector<HTMLFormElement>("#reset-confirm")!;
  const email = document.querySelector<HTMLInputElement>("#reset-email")!;
  const code = document.querySelector<HTMLInputElement>("#reset-code")!;
  const password = document.querySelector<HTMLInputElement>("#reset-password")!;
  const repeat = document.querySelector<HTMLInputElement>("#reset-repeat")!;
  const message = document.querySelector<HTMLElement>("#reset-message")!;
  const login = document.querySelector<HTMLAnchorElement>("#reset-login")!;
  let busy = false;
  let requestedEmail = "";
  const jobUrl = new URLSearchParams(location.search).get("jobUrl");
  const loginParameters = new URLSearchParams({ mode: "login" });

  if (jobUrl) {
    loginParameters.set("jobUrl", jobUrl);
  }

  login.href = `auth.html?${loginParameters}`;

  async function submit(endpoint: string, body: Record<string, string>): Promise<boolean> {
    if (busy) {
      return false;
    }

    busy = true;
    document.querySelectorAll<HTMLButtonElement>("button").forEach((button) => { button.disabled = true; });
    message.textContent = "Please wait...";

    try {
      if (endpoint === "/api/auth/forgot-password") {
        body.captchaToken = await captchaToken();
      }
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to reset your password.");
      }

      message.textContent = data.message;
      return true;
    } catch (error) {
      message.textContent = "Unable to connect. Please try again.";

      if (error instanceof Error) {
        message.textContent = error.message;
      }

      return false;
    } finally {
      if (endpoint === "/api/auth/forgot-password") {
        resetCaptcha();
      }
      busy = false;
      document.querySelectorAll<HTMLButtonElement>("button").forEach((button) => { button.disabled = false; });
    }
  }

  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submittedEmail = email.value.trim();

    if (await submit("/api/auth/forgot-password", { email: submittedEmail })) {
      requestedEmail = submittedEmail;
      confirmForm.hidden = false;
      code.focus();
    }
  });

  confirmForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (password.value !== repeat.value) {
      message.textContent = "The passwords do not match.";
      return;
    }

    if (await submit("/api/auth/reset-password", { email: requestedEmail, code: code.value, password: password.value })) {
      password.value = "";
      repeat.value = "";
      code.value = "";
      confirmForm.hidden = true;
      requestForm.hidden = true;
      login.focus();
    }
  });
}

initializePasswordReset();
