import { createHash } from "node:crypto";
import { authRequest, credentials, captchaFields } from "./auth";
import { reserveUsage } from "./usage-limits";
import { PostingError } from "./posting-page";

function readEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new PostingError("Enter a valid email address.", 400);
  }

  const email = value.trim().toLowerCase();

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new PostingError("Enter a valid email address.", 400);
  }

  return email;
}

function emailBucket(email: string): string {
  // Avoid storing raw email addresses in the abuse counters.
  return createHash("sha256").update(email).digest("hex");
}

export async function requestPasswordReset(value: unknown, captchaToken?: unknown): Promise<void> {
  const email = readEmail(value);
  const security = captchaFields(captchaToken);
  await reserveUsage(`recovery-send:${emailBucket(email)}`, 3, 3600);
  await reserveUsage("recovery-send:daily", 100, 86400);

  try {
    await authRequest("recover", { email, ...security });
  } catch (error) {
    // Do not reveal whether an email has an account. Operational failures remain visible.
    if (!(error instanceof PostingError) || error.status !== 401) {
      throw error;
    }
  }
}

export async function resetPassword(body: unknown): Promise<void> {
  const input = body as { email?: unknown; code?: unknown; password?: unknown };
  const email = readEmail(input?.email);
  const { password } = credentials({ email, password: input?.password });

  if (typeof input.code !== "string" || !/^\d{6,10}$/.test(input.code.trim())) {
    throw new PostingError("Enter the numeric code from your latest reset email.", 400);
  }

  // Both counters are persistent. Changing IP or restarting cannot reset guesses.
  await reserveUsage(`recovery-verify:${emailBucket(email)}`, 5, 900);
  await reserveUsage("recovery-verify:daily", 500, 86400);
  const session = await authRequest("verify", { email, token: input.code.trim(), type: "recovery" });

  if (!session.access_token || session.user?.email?.toLowerCase() !== email) {
    throw new PostingError("That reset code could not be verified. Request a new code.", 400);
  }

  // Only a recovery session returned by Supabase can authorize this update.
  // Never accept an access token or user ID from the browser.
  await authRequest("user", { password }, session.access_token, "PUT");
}
