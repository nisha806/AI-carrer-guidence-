# Test Report — LPG RAG App

Date: 2026-06-03
Environment: Windows, Node.js (local), served from `public/` folder on port 3000

## Overview
This document lists all test cases executed during a 360° local validation of the front-end and a mocked backend. For each case: description, steps taken, expected result, actual result, status, and evidence/logs.

## Test Cases Executed

1) Start test server
- Description: Run a simple Express test server serving static assets and a mock `/api/query` endpoint.
- Steps:
  1. Created `server.js` in project root (secured Express server) and served `public/` as static assets.
  2. Run `node server.js` from project root.
- Expected: Server listens on port 3000 and serves files.
- Actual: Server started and logged `Secure test server listening on http://localhost:3000`.
- Status: PASSED
- Evidence: server console output (terminal running `node server.js`). See [`server.js`](../server.js)

2) Static asset serving
- Description: Load the UI from `/` and ensure `index.html`, `app.js`, and `style.css` are served.
- Steps:
  1. Open `http://localhost:3000/` in a headless browser session.
- Expected: Page renders with title and UI elements.
- Actual: Page loaded and UI rendered successfully.
- Status: PASSED
- Evidence: Headless browser snapshot and page title (see automated run output).

3) POST /api/query — missing payload
- Description: POST without `query` to verify error handling.
- Steps:
  1. POST `{}` to `/api/query`.
- Expected: 400 response with `{"error":"Missing query"}` or similar.
- Actual: Server returned 400 with appropriate error.
- Status: PASSED
- Evidence: Logged response and server console output.

4) POST /api/query — valid payload
- Description: POST `{ "query": "How to detect LPG leak?" }` to `/api/query`.
- Steps:
  1. POST a valid JSON payload using the UI and Node scripts.
- Expected: 200 JSON response `{ answer, sources }`.
- Actual: Server returned mock JSON: `{ "answer": "Mock answer for: ...", "sources": ["Mock source A","Mock source B"] }`.
- Status: PASSED
- Evidence: UI displayed the mocked answer and sources.

5) Request-body logging
- Description: Confirm server receives JSON payloads and logs them (diagnostic during testing).
- Steps:
  1. Trigger queries from the UI and scripts.
- Expected: Server console prints the received payload (only in non-production mode).
- Actual: Logs show payloads such as `POST /api/query body: { query: 'How to detect LPG leak?' }`.
- Status: PASSED

6) End-to-end UI interaction
- Description: Use a headless browser to fill the textarea and submit, verifying full round-trip.
- Steps:
  1. Automated Playwright run: fill `#query`, click `#sendButton`, wait for `#answer` to update.
- Expected: UI shows the mocked answer and source list.
- Actual: UI updated correctly with `Mock answer for: ...` and `Mock source A/B`.
- Status: PASSED

## Security & Governance Changes (applied)

1) Move server and package metadata
- Description: Avoid serving server code or `package.json` from the publicly served folder.
- Action: Added a secured server at the project root `server.js` and created a root `package.json`. Removed `public/package.json` and added `.gitignore` to avoid committing runtime metadata into the public folder.

2) HTTP headers and CSP
- Description: Add secure headers to mitigate XSS, clickjacking, and content sniffing.
- Action: Enabled `helmet()` and a restrictive Content-Security-Policy via `helmet.contentSecurityPolicy()` in `server.js`.
- Verification: Performed an HTTP POST to `/api/query` and observed `content-security-policy` and other security headers present.

3) Rate limiting
- Description: Prevent basic abuse and DoS from a single IP.
- Action: Added `express-rate-limit` with a 1-minute window and a limit of 60 requests per IP.
- Verification: Response includes `x-ratelimit-*` headers.

4) Payload limits and input validation
- Description: Limit JSON body size and validate `query` input to avoid large or malformed payloads.
- Action: `express.json({ limit: '10kb' })`, validate type/length on `query` and return `413` for too-large payloads; minimal sanitization removes angle brackets.

5) Static serving restrictions
- Description: Serve only files from `/public` and ignore dotfiles to avoid exposing hidden files.
- Action: `express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' })`.

How to reproduce checks locally

1. Start the secured server from the project root:

```bash
cd lpg-rag-app
npm install
node server.js
```

2. Verify security headers and response (example Node script):

```bash
node scripts/check_headers.js
# prints JSON with headers and sanitized response body
```

Governance recommendations

- Keep secrets out of the workspace; use environment variables and add `.env` to `.gitignore`.
- Do not place `package.json`, `server.js`, or other runtime code inside the publicly served folder.
- Add automated security tests to CI that validate presence of CSP, HSTS, and rate-limiting headers.
- Enable HTTPS/TLS in production and enforce HSTS only under production.

Status: All listed security changes implemented and locally verified.
