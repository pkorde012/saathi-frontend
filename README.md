# Saathi AI public frontend

English-first, responsive React 18 PWA for explaining documents, checking messages, and asking everyday questions. This is an interactive frontend demo: MSW intercepts every API and upload request in both development and production. No real backend, OCR, AI, authentication service, analytics, staff console, or third-party integration is connected. Voice is disabled.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open `http://localhost:5174` or `http://127.0.0.1:5174`. On PowerShell systems that block `npm.ps1`, use `npm.cmd` in place of `npm`.

## Port forwarding

Forward **5174**, the port used by `npm run dev`. Vite listens on IPv4 and IPv6 and refuses to silently choose a different port. Port 5173 is published by the separate `kpms-frontend-1` Docker container on this machine; forwarding that port can reach KPMS instead of Saathi and return HTML for `/src/main.jsx`.

Run `npm run check:dev` while the dev server is running to verify the entry module and Vite client return JavaScript on `localhost`, IPv4, and IPv6. Serve development through Vite, rather than a static file server or Live Server. The raw JSX entry needs Vite's transform.

If a forwarding service preserves an external hostname and Vite reports a blocked host, add that exact hostname with `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` before starting Vite. Keep host validation enabled. For a built preview, use port 4173 after running the build.

```sh
npm run build
npm run preview
```

The production build is written to `dist/`. Serve it over HTTPS or localhost; Service Workers cannot run from `file://`. A static deployment must rewrite non-file routes to `index.html`.

## Journeys

- `/`: Home and the consent overlay before the first task.
- `/document` and `/document/review`: local image/PDF capture, validation, crop, rotate, replacement, page order, and approval.
- `/message`: message paste or screenshot, credential warning, and protected preview.
- `/ask`: guided questions and free text.
- `/task/:id`: processing, errors, document results, message assessments, or answers based on task kind and state.
- `/task/:id/source`: anchored sample excerpts, with a device-image fallback.
- `/privacy`, `/help`, `/accessibility`: consent information, clear session, simulated correction/deletion requests, help, text size, and contrast.

Document sample scenarios include missing dates, ambiguous amounts, medical vocabulary, quoted malicious instructions, rejected files, and recoverable/permanent failures. Message samples include caution, benign reminders, OTP exposure, insufficient evidence, and threats. Ask samples cover standard guidance, clarification, medical referral, and eligibility without a verified jurisdiction source.

All results are explicitly labelled as samples. User uploads are not actually read by OCR or an LLM. The sample document used for the result can differ from a user-supplied upload.

## Structure and contracts

- `src/components`: shared controls, app shell, consent, file input, feedback.
- `src/pages`: public task and support screens.
- `src/lib`: API client, Query client, session store, input protection, file validation and local PDF/image processing.
- `src/mocks`: all REST handlers and deterministic fixtures. Scenario metadata reconstructs mock results after reload; private text and file bytes are never persisted.
- `src/i18n`: centralized copy and ICU message infrastructure. English is the only enabled locale. Draft HI/BN resources are retained for later review and rollout.
- `tailwind.config.js`: shared colour, typography, radius, and shadow tokens.

Requests follow the Handbook's public `/v1` contracts, including a mock signed upload `PUT`, session ownership checks, idempotency keys, feedback and simplification. Document, message, and answer fixture field names follow the supplied response shapes.

The task lifecycle advances from created through scanning, queued, extracting, analysing, and validating to a terminal state. TanStack Query polls every 2 seconds, switching to 5 seconds after 30 seconds, and stops at terminal states.

## Privacy and offline behavior

Session tokens live in memory and `sessionStorage`. A separate session-storage record contains only synthetic scenario metadata, upload metadata, and feedback flags so sample results survive refresh. It contains no user message, question, filename, document bytes, or thumbnail. Clear session removes these records, local previews, drafts, and Query data. Sessions expire after 60 minutes of inactivity or 24 hours. The mock server repeats ownership and expiry checks.

The production worker combines MSW with Workbox precaching in a single Service Worker. It caches bundled assets and the navigation shell. It never caches `/v1` responses or upload bodies. After an initial online visit, Home, Help, Privacy, and Accessibility remain readable offline. Tasks require a connection. A small uncached static connection probe handles browsers that report a connected network even when the site is unreachable. Development uses the plain MSW worker; test offline behavior against the production preview.

## Verification

```sh
npm run lint
npm test
npm run build
npm run test:e2e
```

Playwright uses installed Google Chrome and starts the production preview at `http://127.0.0.1:4174`. Run the build before E2E tests. Browser tests cover consent, source links, simplify, feedback, session clearing, missing/ambiguous fields, credential protection, message/referral states, file limits, PDF page counting, recovery, responsive layouts, and offline caching. Axe checks are included; a full assistive-technology audit is still needed before a real launch.

Successful browser runs save screenshots under `artifacts/`. The original landing-page implementation is retained under `src/Landing/` for reference and is no longer routed.
