import type { Request, Response, NextFunction } from "express";
import { PostingError } from "./posting-page";
import { createHash, randomBytes } from "node:crypto";

const cookieName = "fmr_session";

function appOrigin() {
  return process.env.APP_ORIGIN || "http://localhost:3000";
}

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new PostingError("Account setup is not configured yet.", 503);
  }

  return { url, key };
}

async function authRequest(route: string, body?: unknown, token?: string) {
  const settings = config();
  const headers: Record<string, string> = {
    apikey: settings.key,
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const method = body === undefined ? "GET" : "POST";
  let response: globalThis.Response;

  try {
    response = await fetch(new URL(`/auth/v1/${route}`, settings.url), {
      method,
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
  } catch {
    throw new PostingError("Account service is unavailable. Please try again.", 503);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new PostingError("Too many attempts. Please wait before trying again.", 429);
    }
    if (response.status >= 500) {
      throw new PostingError("Account service is unavailable. Please try again.", 503);
    }
    throw new PostingError("Please sign in with Google again.", 401);
  }

  return response.json();
}

function readCookie(req: Request, cookieName: string): string {
  const cookies = req.headers.cookie || "";

  for (const cookie of cookies.split(";")) {
    const [name, ...value] = cookie.trim().split("=");

    if (name === cookieName) {
      return value.join("=");
    }
  }

  return "";
}

export function setSession(res: Response, token: string, expires: number): void {
  // HttpOnly prevents scripts reading the access token. SameSite blocks cross-site use.
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: Math.min(expires, 3600) * 1000,
  });
}

export function clearSession(res: Response): void {
  res.clearCookie(cookieName, { path: "/", sameSite: "strict", secure: process.env.NODE_ENV === "production" });
}

function verifiedGoogleUser(user: { email_confirmed_at?: string; identities?: { provider: string }[] }) {
  return user?.email_confirmed_at && user.identities?.some(identity => identity.provider === "google");
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const token = readCookie(req, cookieName);

  if (!token) {
    throw new PostingError("Sign in with Google to search.", 401);
  }

  // Validate against Supabase, never trust a browser-supplied user ID or balance.
  const user = await authRequest("user", undefined, token);

  if (!user?.id || !verifiedGoogleUser(user)) {
    throw new PostingError("Sign in with a verified Google account.", 403);
  }

  res.locals.user = { id: user.id, email: user.email };
  next();
}

export function sameOrigin(req: Request, _res: Response, next: NextFunction): void {
  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = appOrigin();

    if (req.headers.origin !== origin) {
      throw new PostingError("Request origin is not allowed.", 403);
    }
  }

  next();
}

export const callbackPath = "/api/auth/callback";

function verifierOptions() {
  // The top-level redirect from Supabase needs Lax. Keep the session Strict.
  return { path: callbackPath, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const };
}

export function startGoogle(_req: Request, res: Response) {
  const verifier = randomBytes(32).toString("base64url");
  const authorize = new URL("/auth/v1/authorize", config().url);
  authorize.searchParams.set("provider", "google");
  authorize.searchParams.set("redirect_to", new URL(callbackPath, appOrigin()).href);
  authorize.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
  authorize.searchParams.set("code_challenge_method", "s256");
  res.cookie("fmr_verifier", verifier, { ...verifierOptions(), maxAge: 600000 });
  res.json({ url: authorize.href });
}

export async function finishGoogle(req: Request, res: Response) {
  const verifier = readCookie(req, "fmr_verifier");
  res.clearCookie("fmr_verifier", verifierOptions());
  const code = req.query.code;
  const failure = "/auth.html?result=failed";
  if (!/^[A-Za-z0-9_-]{43}$/.test(verifier) || typeof code !== "string" || !code || code.length > 2048 || req.query.error) {
    return res.redirect(303, failure);
  }

  try {
    const session = await authRequest("token?grant_type=pkce", { auth_code: code, code_verifier: verifier });
    // Linked accounts can still list email as their original provider.
    if (!verifiedGoogleUser(session.user) || !session.access_token || !(session.expires_in > 0)) {
      return res.redirect(303, failure);
    }
    setSession(res, session.access_token, session.expires_in);
    return res.redirect(303, "/auth.html?result=success");
  } catch {
    return res.redirect(303, failure);
  }
}

// Bounded, per-server throttle. Supabase also applies its own auth limits.
const attempts = new Map<string, { count: number; until: number }>();
export function throttle(req: Request, _res: Response, next: NextFunction): void {
  const key = `${req.ip}:${req.path}`;
  const now = Date.now();

  for (const [id, entry] of attempts) {
    if (entry.until <= now) {
      attempts.delete(id);
    }
  }

  let entry = attempts.get(key);

  if (!entry) {
    if (attempts.size >= 5000) {
      throw new PostingError("Server busy. Try again later.", 429);
    }

    entry = { count: 0, until: now + 60000 };
    attempts.set(key, entry);
  }

  entry.count += 1;

  if (entry.count > 10) {
    throw new PostingError("Too many requests. Please wait a minute.", 429);
  }

  next();
}
