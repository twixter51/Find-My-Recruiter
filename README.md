# Find My Rec

**Turn a job posting into a starting point for finding recruiter contacts.**

Student MVP built with HTML, CSS, TypeScript, Express, Supabase and Serper. Paste a public job link to discover potential recruiters and LinkedIn thank-you posts related to the employer and role. Results are leads, not verified recruiter assignments. The app uses Google search previews through Serper; it does not scrape full LinkedIn posts or send outreach.

## Demo flow

1. Paste a job URL or choose a sample.
2. Sign up or log in. Logged-out previews are placeholder shapes, not fabricated contacts.
3. If confirmation is enabled, confirm your email, then return to the original tab to log in. Check spam if needed.
4. The pending job resumes and automatically runs **one recruiter search, costing one credit**.
5. Additional recruiter pages and offer-post batches each cost one credit, including cached and empty successful results.

New wallets start with **3 credits**. Changing the default does not refill existing wallets. Balances persist across browsers. Resetting browser history does not restore credits. The owner UID configured in `backend/credits.ts` skips account deductions, but still obeys global usage limits.

## Local setup

Use Node.js 24. Run `npm ci`, then `npm start`. Open http://localhost:3000. Use `npm.cmd` if PowerShell blocks `npm.ps1`.

Create `backend/env_var.env` with your actual values, never committed:

```dotenv
SERPER_API_KEY=your_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_secret_key
APP_ORIGIN=http://localhost:3000
SERPER_DAILY_REQUEST_LIMIT=100
```

Apply the local SQL files in order: `database/schema.sql`, `database/auth-credits.sql`, `database/usage-limits.sql`. The `database/` folder is intentionally Git-ignored at the owner's request. A GitHub clone does not include these files; keep a backup or obtain the migrations from the maintainer. Cloning does not create database tables.

| Command | Purpose |
| --- | --- |
| `npm start` | Build frontend/backend and start Express. |
| `npm run build` | Compile both TypeScript projects. |
| `npm run watch` | Watch frontend TypeScript only. |
| `npm test` | Build and run regression tests with mocked providers. |
| `npm audit` | Check dependency advisories. |

Edit `.ts` source, not `dist/*.js`. Restart after backend/environment changes. Reload after HTML/CSS changes. GitHub Actions builds, tests and checks high-severity production advisories on pushes and pull requests.

## Password reset

Select **Forgot password?** on the authentication page. Enter your email, then enter the emailed one-time code and your new password twice. After success, log in again. The pending job URL is preserved.

**Required dashboard change:** in Supabase Authentication email templates, replace the **Reset Password** template with:

```html
<h2>Reset your Find My Rec password</h2>
<p>Enter this one-time code on the password reset page:</p>
<p><strong>{{ .Token }}</strong></p>
<p>Use the latest code. Never share it with anyone.</p>
<p>If you did not request this, ignore this email.</p>
```

Keep the signup-confirmation template separate. Recovery expects a numeric code, not the default recovery link. Supabase verifies the code as `recovery`; only the resulting server-held session authorizes the password update. No tokens or passwords are stored in browser localStorage. Supabase controls expiry and single use. If verification consumes a code but the update fails, request a new code.

Email requests use a generic success response to avoid revealing whether an account exists. Limits: 3 sends/address/hour, 100 sends globally/day, 5 verification attempts/address/15 minutes, and 500 verification attempts globally/day. Failures count. Existing access tokens can remain valid until expiry; app session cookies last at most an hour. Password reset does not promise immediate revocation of every previously issued JWT.

## SMTP and CAPTCHA

SMTP credentials belong in Supabase, not this app. Keep Confirm email enabled for public use. Verify the Brevo sender and actual inbox delivery. An authenticated sender domain improves deliverability. Brevo IP restrictions must allow Supabase's SMTP traffic.

Optional hCaptcha support is implemented for signup, login and reset-email requests:

1. Create an hCaptcha site with your app's hostnames.
2. Enable hCaptcha in Supabase Auth's CAPTCHA settings and add its secret there.
3. Set the matching public `HCAPTCHA_SITE_KEY` in Render/local environment and restart.
4. Configure both sides together and test on the deployed hostname.

The backend forwards the challenge token to Supabase for verification. Without a configured site key, the widget is disabled. CAPTCHA reduces bots; it does not prove that one person owns only one email. The shared provider budget still bounds spending across accounts.

## Usage, privacy and retention

- Live Serper requests default to **100 per 24-hour window**, beginning with the first reservation, not midnight. Set `SERPER_DAILY_REQUEST_LIMIT` consistently across instances.
- Ten-minute in-memory cached results do not consume the provider budget but still cost an account credit. Server instances do not share that cache.
- PostgreSQL counters survive restarts and coordinate instances. Failed provider attempts are not refunded from the global allowance because they may still cost money.
- Search routes share 20 requests/account/minute. API writes share 60 requests/IP/minute in the database, plus a secondary in-memory throttle.
- Proxy trust is off by default. Configure `TRUSTED_PROXY_CIDRS` only for verified hosting proxy networks. Never blindly trust forwarded headers. Until configured, users behind the same proxy can share an allowance.
- Job URL/title/company/timestamp persist privately in `job_searches`. The public history endpoint has been removed. Avoid submitting private URLs or links containing secrets.
- Wallet row locks prevent concurrent overspending. Completed request IDs replay saved results without charging again. Normal failed searches refund once. Interrupted pending ledger entries require manual review, not blind automatic refunds. The owner exemption bypasses the credit ledger and its replay handling.
- Browser history is separated by account and search criteria. It hides repeats in that browser, not across every device. Clearing it permits old results again.
- Optional `database/maintenance.sql` prepares a retention function: delete job history older than 30 days and expired rate counters older than 7 days. Review and schedule it daily in Supabase Cron. It is **not installed or scheduled automatically**. Wallets and credit ledgers are retained to preserve billing/retry integrity.

## Search behavior

Job extraction uses structured JobPosting data and generic page fields. Basic job evidence, a title and a usable description are required. JavaScript-only pages, bot protection, sign-in requirements and expired links remain limitations.

Recruiter searches support 15 pages. Thank-you phrases live in `backend/offer-phrases.ts`; queries adapt to the actual job role. `offer-contacts.ts` extracts possible names with supporting snippet text. Missing @ symbols do not exclude posts. Names and current recruiting assignments remain unverified.

**Find more** advances and appends unseen results. **Refresh results** bypasses the app cache for the next page/batch and replaces the list. **Reset history** clears local progress only. Unique results are not guaranteed because Google can repeat or exhaust results.

## Code map

| Area | Files |
| --- | --- |
| Routes, headers, configuration | `backend/server.ts` |
| Supabase Auth, cookies, origin checks | `backend/auth.ts` |
| Recovery email and password update | `backend/password-reset.ts` |
| Wallet authorization and retries | `backend/credits.ts` |
| Persistent limits and global count | `backend/usage-limits.ts` |
| URL validation and public-IP fetching | `backend/posting-page.ts` |
| Generic job parsing | `backend/job-parser.ts` |
| Search, phrases, contact heuristics | `backend/serper.ts`, `offer-phrases.ts`, `offer-contacts.ts` |
| Forms, results, CAPTCHA, styling | `frontend/*.html`, matching `.ts`, `styles.css` |
| Regression tests and CI | `tests/`, `.github/workflows/ci.yml` |

## API

Writes require the configured Origin and uncompressed JSON. Searches require a verified Supabase session in an HttpOnly cookie. Browser-supplied balances or user IDs never authorize spending.

| Method / route | Purpose |
| --- | --- |
| POST `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | Account/session flow. |
| GET `/api/auth/me`, `/api/auth/config` | Balance and public CAPTCHA configuration. |
| POST `/api/auth/forgot-password` | Request recovery code. |
| POST `/api/auth/reset-password` | Verify code and update password. |
| POST `/api/search` | Parse job URL; no account-credit deduction yet. |
| POST `/api/recruiters`, `/api/offer-posts` | Credit-backed search with UUID request ID. |
| GET `/api/usage` | Global aggregate count only. |

## Presentation and deployment checklist

- Configure environment variables in Render. Set `NODE_ENV=production` and `APP_ORIGIN=https://find-my-recruiter.onrender.com` without a trailing slash. Production rejects invalid origins. Express binds `0.0.0.0` using the host's `PORT`.
- Apply pending migrations and the reset-email template. New recovery/IP guards reuse the existing `reserve_usage` function; no extra table migration is needed when it is already installed.
- Keep email confirmation enabled. Test SMTP, spam handling and CAPTCHA configuration before broad promotion.
- Rotate/revoke all previously exposed credentials in provider dashboards, replace local/Render values and restart. Code changes cannot revoke provider credentials.
- Push, check CI, deploy, then test normal-account signup, email confirmation, login and one job search. Expect 2 of 3 credits left and the same balance in a second browser.
- Test actual reset email arrival, invalid code rejection, successful reset, and login with the new password. Automated tests do not send emails or spend Serper credits.
- Check zero-credit blocking, mobile layout and the global usage display. Review interrupted pending charges manually.

## Roadmap and security status

| Previously discussed work | Status |
| --- | --- |
| Thank-you phrase storage and role-specific queries | Implemented. |
| Pagination, refresh, cache display, deduplication and reset | Implemented; unique results are best-effort. |
| Simple UI and loading states | Implemented; continue refining from feedback. |
| Accounts, three-credit wallets and private persistence | Implemented; no public personal-history feature. |
| Password reset | Implemented; reset-email template and live delivery test required. |
| Persistent account/IP limits and spending cap | Implemented; hosting proxy networks need verification. |
| Multi-account credit abuse | CAPTCHA integration and global cap implemented; activation and human multi-account detection remain operational work. |
| Database spam and retention | Request limits implemented; retention function prepared, not scheduled. |
| History privacy | Public endpoint removed; supplied RLS restricts direct table access. Verify deployed policies. |
| SSRF defenses | Public-IP pinning, redirect revalidation, 15-second timeout and 2 MB cap. Tests cover unsafe URL/address classes. Full hostile DNS/redirect integration testing remains. |
| Job validation across employers | Basic checks and generic parser tested; more employer fixtures and rendered-page support remain improvements. |
| Contact relevance | Snippet heuristics with evidence implemented; identity/employment verification remains out of scope. |
| Credential rotation | Dashboard action still required; not asserted by this repository. |
| Continuous integration | Workflow added; hosted run occurs after push. |

Other protections include HttpOnly/SameSite cookies, Secure cookies and HSTS in production, exact-origin checks, CSP, frame blocking, no-referrer policy, safe text rendering, sanitized provider errors and bounded JSON bodies. Passing tests and a clean dependency audit do not constitute a complete security audit or proof of live configuration.
