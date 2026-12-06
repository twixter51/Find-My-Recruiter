interface CaptchaApi {
  render(container: string, options: { sitekey: string; theme: string }): string;
  getResponse(widget: string): string;
  reset(widget: string): void;
}

let captchaWidget: string | undefined;
let captchaApi: CaptchaApi | undefined;

const captchaReady = (async () => {
  const response = await fetch("/api/auth/config");
  if (!response.ok) {
    throw new Error("Unable to load verification settings. Reload the page.");
  }
  const settings = await response.json();
  if (!settings.captchaSiteKey) {
    return;
  }

  const container = document.querySelector<HTMLElement>("#captcha");
  if (!container) {
    throw new Error("Verification form is missing.");
  }
  container.hidden = false;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = setTimeout(() => reject(new Error("Verification did not load. Reload and try again.")), 15000);
    const globals = window as unknown as { captchaLoaded: () => void; hcaptcha: CaptchaApi };
    globals.captchaLoaded = () => {
      clearTimeout(timeout);
      captchaApi = globals.hcaptcha;
      captchaWidget = captchaApi.render("captcha", { sitekey: settings.captchaSiteKey, theme: "dark" });
      resolve();
    };
    script.src = "https://js.hcaptcha.com/1/api.js?onload=captchaLoaded&render=explicit";
    script.onerror = () => {
      clearTimeout(timeout);
      reject(new Error("Verification could not load. Reload and try again."));
    };
    document.head.append(script);
  });
})();

// Handle loading failures now, then show them when the user submits.
void captchaReady.catch(() => {});

async function captchaToken(): Promise<string> {
  await captchaReady;
  if (!captchaApi || captchaWidget === undefined) {
    return "";
  }
  const token = captchaApi.getResponse(captchaWidget);
  if (!token) {
    throw new Error("Complete the verification challenge first.");
  }
  return token;
}

function resetCaptcha(): void {
  if (captchaApi && captchaWidget !== undefined) {
    captchaApi.reset(captchaWidget);
  }
}
