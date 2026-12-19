---
artifact: "impl-plan.md"
feature_id: "EPMEDUAI-2671"
stage: 4
stage_id: "impl-plan"
stage_name: "Implementation Planning"
generated_by: "implementation-planner"
status: "Approved"
iteration: 1
created_at: "2026-12-19T14:21:58Z"
updated_at: "2026-12-19T14:31:22Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T14:31:22Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T14:21:58Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T14:24:42Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "implementation-planner"
    notes: "44 tasks (T-01..T-44), 16-task critical path, full FR/NFR coverage; DR-018..DR-020 carried in; versions to be pinned in T-01; DB/E2E suites Not Run without a _test PostgreSQL"
  - at: "2026-12-19T14:31:22Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
---
# Implementation Plan

> Stage 4 · Produced by `implementation-planner` · Input: approved architecture.md (iteration 2) + design-review.md (iteration 1) + requirements.md (iteration 1)

## 1. Overview
**Delivery approach.** The application is built greenfield in `../application` (branch `feature/epmeduai-2671`) as an npm-workspaces monorepo (`shared`, `server`, `client`, plus `e2e` and `tools`). Work goes in four increments, each ending with a green test run:

1. **Foundation (T-01 to T-12, T-26, T-39):** workspace, `shared` contracts and schemas, server config, logging, pool, migration, test-DB helper, password hashing, error handling and the middleware.
2. **Server features (T-13 to T-25):** auth (sign-up, login, logout, me, sessions, rate limit), catalog, cart, static SPA host, bootstrap with graceful shutdown, and the security integration tests.
3. **Client (T-27 to T-38):** SPA scaffold, own SVG assets, `HttpClient`, auth and cart state, the four pages and the shared components, then the responsive and accessibility pass.
4. **End to end and close-out (T-40 to T-44):** Playwright flows, README, `npm audit`, lint and the full run.

Tests are written in the same task as the code they cover. Each task is half a day or less, has one component and one verifiable outcome.

**Definition of "done" for the feature:** every FR and NFR in requirements.md has a passing test or a documented manual check, all four stages before this one stay unchanged, and the DB-backed suites either pass against a real `_test` PostgreSQL or are reported **Not Run** (never passed) per DD-004.

**Design-review implementation notes carried into tasks (DR-018, DR-019, DR-020).**
- DR-018 (scope-guard false positives): in T-42. Match case-insensitive whole-word phrases on visible text and accessible names (`checkout`, `buy now`, `place order`, `proceed to payment`, `payment`, `pay now`), plus the absence of routes `/checkout`, `/payment`, `/order`. No bare substring match on "order" or "buy".
- DR-019 (a) in T-35: the display-only search input is labelled and is not inside a submitting form (or its submit calls `preventDefault`). DR-019 (b) in T-36: the image fallback to `placeholder.svg` is set once only, guarded by a flag, so a failing placeholder cannot loop `onError`.
- DR-020 in T-24 (SIGTERM and SIGINT handler: stop accepting connections, finish in-flight requests, `pool.end()`) and T-43 (README documents `npx playwright install chromium`, `docker compose up` or an existing `TEST_DATABASE_URL`, and the migrate and seed steps for tests).

### Dependency pinning (secure-coding rule)
No registry or network lookup tool is available to the planner, so **no current version number is stated here and none is invented.** Task T-01 must run `npm view <package> version` (and check `npm audit`) for each package below, record the exact version in `package.json` with no `^` or `~`, commit `package-lock.json`, and note the resolved versions in the T-01 commit message. Until then every version below is **Not Found (to be verified in T-01)**. Any package whose latest release shows a high or critical advisory is replaced or pinned to the newest unaffected release.

| Package | Used in | Version | One-line justification |
|---|---|---|---|
| Node.js (Active LTS) | all | Not Found (verify in T-01, record in `.nvmrc` and `engines`) | Constraint C-3, LTS gets security fixes |
| typescript | all | Not Found (verify in T-01) | C-1 and C-3, one compatible version for `tsc -b` across workspaces |
| zod | shared, server, client | Not Found (verify in T-01), one hoisted version | Single rule set for client and server validation (NFR-002) |
| express (v5 line) | server | Not Found (verify in T-01) | C-3, Express 5 forwards async rejections to the error handler |
| pg | server | Not Found (verify in T-01) | Parameterised SQL driver, ADR-004 |
| express-rate-limit | server | Not Found (verify in T-01, must support Express 5) | Throttles login and sign-up before scrypt (DD-001) |
| helmet | server | Not Found (verify in T-01) | Security headers and CSP in one maintained middleware |
| cookie-parser | server | Not Found (verify in T-01) | Avoids hand-written cookie parsing |
| pino | server | Not Found (verify in T-01) | Structured logs with built-in redaction (NFR-001, NFR-004) |
| pino-http | server | Not Found (verify in T-01) | Per-request id and request logging (DR-016) |
| TS dev runner for the server (candidate `tsx`, DD-012) | server (dev only) | Not Found (verify and choose in T-01) | Runs TS in development, production runs compiled JS |
| react, react-dom | client | Not Found (verify in T-01) | Constraint C-1 |
| react-router | client | Not Found (verify in T-01) | Client-side routing and `state.from` |
| vite, @vitejs/plugin-react | client | Not Found (verify in T-01) | Build and dev server with `/api` proxy |
| vitest | all workspaces | Not Found (verify in T-01) | One test runner for shared, server and client |
| supertest, @types/supertest | server (dev) | Not Found (verify in T-01) | Drives the API in integration tests |
| @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, jsdom | client (dev) | Not Found (verify in T-01) | Component tests |
| @playwright/test | e2e (dev) | Not Found (verify in T-01) | E2E, viewport and accessibility runs (NFR-006, NFR-007, NFR-008) |
| @axe-core/playwright | e2e (dev) | Not Found (verify in T-01; MPL-2.0, dev-only, unmodified) | Automated accessibility scan (NFR-007) |
| eslint, typescript-eslint, prettier | root (dev) | Not Found (verify in T-01) | Lint and format gate in the definition of done |
| @types/node, @types/express, @types/pg, @types/cookie-parser, @types/react, @types/react-dom | dev | Not Found (verify in T-01) | Type definitions for strict TS |

No other runtime dependency is allowed without a new justification line in this table.

## 2. Work Breakdown
Estimates: S is up to 2 hours, M is up to 4 hours (half a day). No task is larger than M.

| Task ID | Task | Component | Depends On | Priority | Estimate | Req / AC IDs | Status |
|---|---|---|---|---|---|---|---|
| T-01 | Scaffold the `../application` workspace: root `package.json` (npm workspaces, ESM, scripts), `tsconfig.base.json`, `.nvmrc`, `.gitignore`, `.env.example` (names and `example-` placeholders only), eslint and prettier, commit `package-lock.json`. Verify and pin every dependency in the Overview table with exact versions | Workspace root | — | P1 | M | NFR-004, NFR-008, FR-034 | Planned |
| T-02 | Create the `shared` package (composite TS project, `exports` and `types` to `dist`): `contracts.ts` (DTOs, `ErrorCode`, `MAX_LINE_QUANTITY = 99`), `messages.ts` (all user-facing strings), `brand.ts` (generic working `BRAND_NAME`, logo path). `tsc -b` builds | shared/contracts | T-01 | P1 | S | FR-034, FR-014, NFR-009, NFR-002 | Planned |
| T-03 | Implement the zod schemas (`signupSchema`, `loginSchema`, `emailSchema` trim and lowercase, `addToCartSchema`, `updateQuantitySchema` 1 to 99, `productIdParam`, `categoryQuerySchema`) with unit tests | shared/schemas | T-02 | P1 | M | FR-004, FR-007, FR-009, NFR-002, AC-005, AC-021, AC-033 | Planned |
| T-04 | Create the `server` package and implement `loadConfig` (required `DATABASE_URL`, `PORT`, `NODE_ENV`, `APP_ORIGIN`, `LOG_LEVEL`, integer-only `TRUST_PROXY`, `SERVE_CLIENT`; error names the variable, never the value) with unit tests | server/Config | T-02 | P1 | M | NFR-004, NFR-009 | Planned |
| T-05 | Implement the pino `Logger` with redaction (`*.password`, `*.confirmPassword`, `req.headers.cookie`, `res.headers["set-cookie"]`) and the `requestId` middleware (pino-http, server-generated UUID, `X-Request-Id`, client ids ignored) with tests | server/Logger | T-04 | P1 | S | NFR-001, NFR-004, AC-018 | Planned |
| T-06 | Implement `DbPool` (`max` 10, `connectionTimeoutMillis` 3000, `statement_timeout` 5000, `idleTimeoutMillis` 30000, `pool.on('error')` that logs and never exits) with a unit test that an idle-client error does not exit the process | server/DbPool | T-04, T-05 | P1 | S | NFR-009, AC-035 | Planned |
| T-07 | Write `001_init.sql` (users, sessions with `expires_at` index, categories, products with `slug` UNIQUE, cart_items with composite PK and CHECK, schema_migrations) and the `migrate` script (one transaction per file, names the failing file, exit 1) | server/migrate | T-06 | P1 | M | FR-025, FR-026, FR-010, FR-019, NFR-002 | Planned |
| T-08 | Implement the `testDb` helper: `TEST_DATABASE_URL`, refuse unless the database name ends in `_test`, run migrations, truncate between suites, `expireSession()`, report DB-backed suites **Not Run** when the variable is missing. Configure Vitest global setup | server/test/setup | T-07 | P1 | M | NFR-008, FR-035, AC-032 | Planned |
| T-09 | Implement `PasswordHasher` (scrypt N=2^16, r=8, p=2, `maxmem` 128 MiB, 16-byte salt, 64-byte key, `scrypt$N$r$p$salt$hash`, `timingSafeEqual`) with a unit test using the **production** parameters and a wrong-password case | server/PasswordHasher | T-04 | P1 | S | NFR-001, AC-018 | Planned |
| T-10 | Implement `AppError` and `errorHandler` (AppError, validation, `entity.parse.failed` to 400, `entity.too.large` to 413, pg `23505` to 409, connectivity errors to 503 `SERVICE_UNAVAILABLE`, unknown to 500; fixed messages only; pg errors logged as `code`, `constraint`, `table` only) with unit tests | server/errorHandler | T-02, T-05 | P1 | M | NFR-009, NFR-002, FR-010, AC-035 | Planned |
| T-11 | Implement `sameOrigin` (Origin required on every non-GET/HEAD, missing Origin rejected, JSON content type only when a body is present, 403 `FORBIDDEN_ORIGIN`) and `validate` (writes `req.valid`, never `req.query`) with tests | server/middleware | T-03, T-10 | P1 | M | NFR-002, NFR-003, AC-033 | Planned |
| T-12 | Implement `authRateLimiter` (login 10 failed per 15 min per IP with `skipSuccessfulRequests`, sign-up 10 per hour per IP, 429 `RATE_LIMITED`, `Retry-After`, logs `auth.rate_limited` without identifier, limits overridable through `createApp(deps)`, `TRUST_PROXY` hop count) with unit tests | server/authRateLimiter | T-04, T-10 | P1 | M | NFR-003, NFR-009 | Planned |
| T-13 | Implement `UserRepository` and `SessionRepository` (parameterised SQL only, fixed `expires_at = now() + 1 hour` written once, find live by token hash, delete by hash, purge expired) with integration tests | server/repositories | T-08 | P1 | M | NFR-002, NFR-003, FR-021, FR-035 | Planned |
| T-14 | Implement `AuthService` (sign-up with normalised email, login with dummy-hash timing equalisation, delete any presented session before creating a new one, logout current session only, `me`; logs `auth.login.success`, `auth.login.failure`, `auth.logout`) with unit tests on fake repos | server/AuthService | T-03, T-05, T-09, T-13 | P1 | M | FR-005, FR-006, FR-007, FR-010, FR-011, FR-021, NFR-001, AC-007, AC-019 | Planned |
| T-15 | Implement the `createApp(deps)` skeleton: helmet (CSP), requestId, `express.json` 10 kb, cookie-parser, sameOrigin, router mount points, `GET /api/health` (`SELECT 1` on the shared pool), `/api` 404 JSON, errorHandler. Integration test with an injected failing pool returns 503 | server/createApp | T-05, T-06, T-08, T-10, T-11, T-12 | P1 | M | NFR-009, NFR-003, AC-035 | Planned |
| T-16 | Implement `requireAuth` and the auth routes (`signup`, `login`, `logout`, `me`, cookie `sid` HttpOnly SameSite=Strict Max-Age 3600, `Secure` only in production) with integration tests: signup 201, duplicate 409 including a race, login success and failure with the same message, logout, me 401 | server/auth routes | T-14, T-15 | P1 | M | FR-005, FR-006, FR-010, FR-011, FR-021, FR-022, AC-003, AC-004, AC-006, AC-007, AC-016, AC-019 | Planned |
| T-17 | Write auth hardening integration tests: expiry through `expireSession` returns 401 and clears the cookie, `expires_at` unchanged after several requests (no sliding), a presented session is deleted at login, 429 on login and sign-up with `Retry-After`, wrong-origin and missing-Origin 403 | server/test/integration | T-16 | P1 | M | FR-035, NFR-003, AC-032 | Planned |
| T-18 | Implement `seed-data.ts` and the idempotent `seed` script: exactly 5 categories (Mobiles, Laptops, TVs, Headphones, Watches) and at least 5 **complete** fictional products each, upserted on `slug`, prices in paise, image paths of original SVGs. Test: run twice, counts unchanged and every category has at least 5 | server/seed | T-07, T-08 | P1 | M | FR-015, FR-019, AC-024, AC-028, FR-034 | Planned |
| T-19 | Create the test fixtures in `server/test/fixtures/` (null-rating product, null-image product, missing-image-file product, empty sixth category, 100-product dataset), loadable by the integration and E2E global setups | server/test/fixtures | T-08 | P1 | S | NFR-010, NFR-005, AC-009, AC-036 | Planned |
| T-20 | Implement `CatalogRepository` (mappers: `rating` string to `number or null`), catalog routes (`GET /api/categories`, `GET /api/products?category=`) with unit mapper tests and integration tests (filter, All, empty category, unknown slug gives `[]`, 401 without session, 100-product timing under 3 s) | server/catalog | T-16, T-18, T-19 | P1 | M | FR-015, FR-016, FR-017, FR-020, NFR-005, NFR-010, AC-008, AC-009, AC-025, AC-036 | Planned |
| T-21 | Implement `CartRepository` (every query has `user_id`, conditional upsert with `WHERE quantity < $max RETURNING quantity`, `price_minor::bigint * quantity`, `COALESCE(SUM(...), 0)`, `Number()` mappers) with mapper unit tests (string to number, empty cart, max price times 99) and integration tests | server/CartRepository | T-08, T-19 | P1 | M | FR-025, FR-026, FR-028, FR-029, NFR-002, AC-011 | Planned |
| T-22 | Implement `CartService` and cart routes (`GET /api/cart`, `POST /api/cart/items`, `PATCH` and `DELETE /api/cart/items/:productId`) with integration tests: add, increment to one line, 409 `QUANTITY_LIMIT` at 99, 404 unknown product, 404 other user's line, two-user isolation, cart persists across logout and login, Add to Cart under 1 s | server/CartService | T-16, T-18, T-21 | P1 | M | FR-023, FR-024, FR-025, FR-026, FR-030, NFR-003, NFR-005, AC-010, AC-011, AC-012, AC-013, AC-014, AC-029, AC-034 | Planned |
| T-23 | Implement the static SPA host (`SERVE_CLIENT` auto, true, false; Express 5 `/{*splat}` fallback for non-`/api` GET; true aborts startup if `client/dist` is missing) with tests using a temporary dist folder | server/StaticHost | T-15 | P1 | S | FR-001, NFR-009 | Planned |
| T-24 | Implement the server bootstrap `index.ts`: loadConfig, pool, startup DB check (exit 1 without printing the URL), createApp, listen, and the graceful shutdown handler for SIGTERM and SIGINT (DR-020) with a test | server/bootstrap | T-15, T-23 | P1 | S | NFR-004, NFR-009 | Planned |
| T-25 | Write security integration tests: the plain-text test password appears 0 times in the users table, responses and captured logs; the `DATABASE_URL` value appears 0 times in logs; SQL-injection strings in login and sign-up are treated as data; malformed JSON gives 400 and a body over 10 kb gives 413; no stack, SQL or paths in any error body | server/test/integration | T-16, T-22 | P1 | M | NFR-001, NFR-002, NFR-004, NFR-009, AC-018, AC-033 | Planned |
| T-26 | Implement the dependency-free `tools/secret-scan.test.ts` over `git ls-files` run through `execFile` (credential-bearing connection strings not starting `example-`, `PRIVATE KEY` blocks, literal `password=` and `token=` assignments; `.env.example` allowed only with `example-` placeholders), wired into the root `test` script | tools/secret-scan | T-01 | P1 | S | NFR-004 | Planned |
| T-27 | Create the `client` package (Vite, React, TS strict, CSS Modules, `/api` dev proxy, React Testing Library and jsdom config, `global.css`) | client/scaffold | T-02 | P1 | S | NFR-008, NFR-006 | Planned |
| T-28 | Create original SVG assets in `client/public/images/` (`logo.svg`, `banner.svg`, `placeholder.svg`, one SVG per seeded product path from T-18) and `README.md` recording the source of each. No Amazon or manufacturer marks | client/assets | T-18, T-27 | P1 | M | FR-034, FR-018, NFR-010, NFR-007, AC-027, AC-031 | Planned |
| T-29 | Implement `HttpClient` and the `api/` modules: JSON with credentials, 10 s timeout, `ApiError`, redirect only on `UNAUTHENTICATED` and never for the login call or the initial `/api/auth/me` probe (`authRedirect: false`), `session-expired` reason, 429 shows the `RATE_LIMITED` message, generic message for 5xx and network errors, with tests | client/HttpClient | T-02, T-27 | P1 | M | NFR-009, FR-006, FR-035, AC-007, AC-032, AC-035 | Planned |
| T-30 | Implement `formatInr`, `FormField` (label bound to input), `Toast` and `ErrorBanner` (`aria-live`, Retry button) with tests | client/components | T-02, T-27 | P1 | S | FR-017, NFR-007, NFR-009, AC-026 | Planned |
| T-31 | Implement `AuthContext`, `ProtectedRoute` and `AppRouter` (`state.from` return-to for internal paths only, session-expired info message only after a prior session, unknown route to `/`) with tests | client/auth routing | T-29 | P1 | M | FR-001, FR-021, FR-022, FR-035, AC-001, AC-016, AC-017, AC-032 | Planned |
| T-32 | Implement `LoginPage` (label "Username", masked password, "This field is required", "Invalid username or password", "Too many attempts" message, "New user? Sign up" link, expired-session message) with tests | client/LoginPage | T-03, T-30, T-31 | P1 | M | FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, AC-001, AC-002, AC-005, AC-007, AC-019 | Planned |
| T-33 | Implement `SignupPage` (five fields, per-field messages from `signupSchema`, 409 message, redirect to `/login` with "Account created. Please log in.", "Already have an account? Log in" link) with tests | client/SignupPage | T-03, T-30, T-31 | P1 | M | FR-008, FR-009, FR-010, FR-011, FR-012, AC-003, AC-004, AC-005, AC-020, AC-021, AC-022 | Planned |
| T-34 | Implement `CartContext`: at most one mutation in flight per line, global sequence number, apply only the highest-numbered response, reconcile with one `GET /api/cart` after discarded responses, per-line in-flight flags, with tests of rapid clicks and out-of-order responses | client/CartContext | T-29 | P1 | M | FR-023, FR-024, FR-025, FR-030, AC-010, AC-029 | Planned |
| T-35 | Implement `Header` (brand from `shared/brand.ts`, display-only labelled search not in a submitting form per DR-019, "Hello, <First Name>", cart icon count, Logout), `CategoryBar` (All plus database categories, keyboard accessible) and `Banner`, with tests including typing in search changes nothing | client/Header and CategoryBar | T-28, T-30, T-31, T-34 | P1 | M | FR-013, FR-014, FR-015, FR-018, FR-021, FR-027, AC-006, AC-023, AC-024, AC-027 | Planned |
| T-36 | Implement `ProductCard` (image or `placeholder.svg` with fallback set once only per DR-019, "Not Found" rating, INR price, Add to Cart disabled while in flight), `ProductGrid` and `HomePage` ("No products found in this category", error banner, no reload on category change), with tests | client/HomePage | T-30, T-34, T-35 | P1 | M | FR-016, FR-017, FR-020, FR-023, FR-024, NFR-009, NFR-010, AC-008, AC-009, AC-010, AC-025, AC-026, AC-035, AC-036 | Planned |
| T-37 | Implement `CartLine` (+ disabled at 99, - disabled at 1, Remove, all disabled while in flight) and `CartPage` (lines, line totals, total items equal to the header count, INR total, "Your cart is empty", Continue Shopping link, no checkout or payment control) with tests | client/CartPage | T-30, T-34, T-35 | P1 | M | FR-028, FR-029, FR-030, FR-031, FR-032, FR-033, AC-012, AC-013, AC-015, AC-029, AC-030 | Planned |
| T-38 | Finish responsive layout and accessibility: CSS Grid product grid, wrapping header, category bar scrolling inside its container, no page-level horizontal scroll at 360 px and 1280 px, visible focus, alt text on every image, labels on every input | client/styles | T-32, T-33, T-36, T-37 | P1 | M | NFR-006, NFR-007, FR-017, AC-026 | Planned |
| T-39 | Add `docker-compose.yml` (official postgres image, `POSTGRES_PASSWORD` from the environment, no committed default) and complete `.env.example` with `TEST_DATABASE_URL`, `TRUST_PROXY`, `SERVE_CLIENT` | Local DB tooling | T-01 | P2 | S | NFR-004, NFR-008 | Planned |
| T-40 | Create the Playwright config and `global-setup.ts`: `webServer` runs the built client through Express with `NODE_ENV=test`, `SERVE_CLIENT=true`, `APP_ORIGIN` equal to `baseURL`, `DATABASE_URL` from `TEST_DATABASE_URL`; waits on `/api/health`; uses the `testDb` guard, migrate and fixtures; viewports 1280 and 360 | e2e/config | T-19, T-24, T-38, T-39 | P1 | M | NFR-008, NFR-006 | Planned |
| T-41 | Write `shopper-flow.spec.ts` (sign-up, login, add to cart, cart page) and `session.spec.ts` (logout, deep-link redirect, expiry via `expireSession` shows "Your session has expired. Please log in again." and returns to the requested route, cart persists across logout and login) | e2e/flows | T-40 | P1 | M | NFR-008, FR-001, FR-021, FR-022, FR-026, FR-035, AC-006, AC-014, AC-016, AC-017, AC-032 | Planned |
| T-42 | Write `a11y.spec.ts` (axe on Login, Sign-up, Home, Cart: 0 critical or serious), `responsive.spec.ts` (no horizontal scroll at 360 and 1280) and `scope-guard.spec.ts` (DR-018 whole-word phrases on visible text and accessible names, and no `/checkout`, `/payment`, `/order` routes) | e2e/quality | T-40 | P1 | M | NFR-006, NFR-007, FR-033, FR-034, AC-015, AC-031 | Planned |
| T-43 | Write `README.md`: env var names, install, migrate and seed, run, test, `npx playwright install chromium`, `docker compose up` or an existing `TEST_DATABASE_URL`, the Not Run rule, the brand-name placeholder and the in-memory rate-limit note (DR-020, DD-004) | Documentation | T-41, T-42 | P2 | S | NFR-008, NFR-004 | Planned |
| T-44 | Close-out: run lint, build order (shared, server, client), all unit and integration suites, E2E, `npm audit --omit=dev` (0 high or critical), and a requirement-to-test check; fix any gap found | Release readiness | T-17, T-20, T-25, T-26, T-43 | P1 | M | NFR-004, NFR-008, NFR-001, NFR-002, NFR-003 | Planned |

Requirement coverage check (every FR and NFR has at least one task): FR-001 T-23, T-31, T-41. FR-002, FR-003 T-32. FR-004 T-03, T-32. FR-005, FR-006 T-14, T-16, T-32. FR-007 T-03, T-14. FR-008 T-33. FR-009 T-03, T-33. FR-010, FR-011 T-16, T-33. FR-012 T-33. FR-013, FR-014 T-35. FR-015 T-18, T-20, T-35. FR-016, FR-017 T-20, T-36. FR-018 T-35. FR-019 T-18. FR-020 T-36. FR-021, FR-022 T-16, T-31. FR-023 T-22, T-36. FR-024, FR-025 T-21, T-22, T-34. FR-026 T-22. FR-027 T-35. FR-028 to FR-032 T-37. FR-033 T-37, T-42. FR-034 T-28, T-42. FR-035 T-17, T-31. NFR-001 T-09, T-25. NFR-002 T-03, T-11, T-25. NFR-003 T-12, T-16, T-17, T-22. NFR-004 T-01, T-04, T-25, T-26. NFR-005 T-20, T-22. NFR-006 T-38, T-42. NFR-007 T-38, T-42. NFR-008 T-08, T-41. NFR-009 T-06, T-10, T-15. NFR-010 T-19, T-20, T-36. Requirements with no task: none.

## 3. Dependency Graph
```mermaid
flowchart LR
  T01[T-01 Scaffold workspace] --> T02[T-02 shared contracts]
  T01 --> T26[T-26 secret-scan test]
  T01 --> T39[T-39 docker-compose]
  T02 --> T03[T-03 zod schemas]
  T02 --> T04[T-04 server Config]
  T02 --> T10[T-10 errorHandler]
  T02 --> T27[T-27 client scaffold]
  T02 --> T29[T-29 HttpClient]
  T02 --> T30[T-30 formatInr and components]
  T03 --> T11[T-11 sameOrigin and validate]
  T03 --> T14[T-14 AuthService]
  T03 --> T32[T-32 LoginPage]
  T03 --> T33[T-33 SignupPage]
  T04 --> T05[T-05 Logger and requestId]
  T04 --> T06[T-06 DbPool]
  T04 --> T09[T-09 PasswordHasher]
  T04 --> T12[T-12 authRateLimiter]
  T05 --> T06
  T05 --> T10
  T05 --> T14
  T05 --> T15[T-15 createApp skeleton]
  T06 --> T07[T-07 migration and migrate]
  T06 --> T15
  T07 --> T08[T-08 testDb helper]
  T07 --> T18[T-18 seed]
  T08 --> T13[T-13 User and Session repos]
  T08 --> T15
  T08 --> T18
  T08 --> T19[T-19 test fixtures]
  T08 --> T21[T-21 CartRepository]
  T09 --> T14
  T10 --> T11
  T10 --> T12
  T10 --> T15
  T11 --> T15
  T12 --> T15
  T13 --> T14
  T14 --> T16[T-16 requireAuth and auth routes]
  T15 --> T16
  T15 --> T23[T-23 static SPA host]
  T15 --> T24[T-24 bootstrap and shutdown]
  T16 --> T17[T-17 auth hardening tests]
  T16 --> T20[T-20 catalog]
  T16 --> T22[T-22 CartService and routes]
  T18 --> T20
  T18 --> T22
  T18 --> T28[T-28 SVG assets]
  T19 --> T20
  T19 --> T21
  T19 --> T40[T-40 Playwright config]
  T21 --> T22
  T22 --> T25[T-25 security integration tests]
  T16 --> T25
  T23 --> T24
  T24 --> T40
  T27 --> T28
  T27 --> T29
  T27 --> T30
  T29 --> T31[T-31 AuthContext and routing]
  T29 --> T34[T-34 CartContext]
  T30 --> T32
  T30 --> T33
  T30 --> T35[T-35 Header CategoryBar Banner]
  T30 --> T36[T-36 HomePage and ProductCard]
  T30 --> T37[T-37 CartPage]
  T31 --> T32
  T31 --> T33
  T31 --> T35
  T34 --> T35
  T34 --> T36
  T34 --> T37
  T28 --> T35
  T35 --> T36
  T35 --> T37
  T32 --> T38[T-38 responsive and a11y]
  T33 --> T38
  T36 --> T38
  T37 --> T38
  T38 --> T40
  T39 --> T40
  T40 --> T41[T-41 shopper-flow and session specs]
  T40 --> T42[T-42 a11y responsive scope-guard]
  T41 --> T43[T-43 README]
  T42 --> T43
  T43 --> T44[T-44 close-out]
  T17 --> T44
  T20 --> T44
  T25 --> T44
  T26 --> T44
```

## 4. Execution Order
1. T-01 first: nothing else can be built without the workspace and the verified dependency pins.
2. T-02: `shared` contracts are needed by both tiers.
3. T-03: shared schemas (needs T-02).
4. T-26: secret-scan test (needs only T-01, early so later commits are scanned).
5. T-39: docker-compose and `.env.example` (needs only T-01).
6. T-04: server package and Config (needs T-02).
7. T-27: client scaffold (needs T-02).
8. T-05: Logger and requestId (needs T-04).
9. T-09: PasswordHasher (needs T-04).
10. T-10: errorHandler (needs T-02, T-05).
11. T-12: authRateLimiter (needs T-04, T-10).
12. T-06: DbPool (needs T-04, T-05).
13. T-11: sameOrigin and validate (needs T-03, T-10).
14. T-07: migration and migrate script (needs T-06).
15. T-08: testDb helper (needs T-07).
16. T-13: User and Session repositories (needs T-08).
17. T-14: AuthService (needs T-03, T-05, T-09, T-13).
18. T-15: createApp skeleton (needs T-05, T-06, T-08, T-10, T-11, T-12).
19. T-16: requireAuth and auth routes (needs T-14, T-15).
20. T-17: auth hardening tests (needs T-16).
21. T-18: seed (needs T-07, T-08).
22. T-19: test fixtures (needs T-08).
23. T-21: CartRepository (needs T-08, T-19).
24. T-20: catalog (needs T-16, T-18, T-19).
25. T-22: CartService and routes (needs T-16, T-18, T-21).
26. T-23: static SPA host (needs T-15).
27. T-24: bootstrap and graceful shutdown (needs T-15, T-23).
28. T-25: security integration tests (needs T-16, T-22).
29. T-29: HttpClient (needs T-02, T-27).
30. T-30: formatInr and base components (needs T-02, T-27).
31. T-34: CartContext (needs T-29).
32. T-31: AuthContext and routing (needs T-29).
33. T-32: LoginPage (needs T-03, T-30, T-31).
34. T-33: SignupPage (needs T-03, T-30, T-31).
35. T-28: SVG assets (needs T-18 for the product list and T-27).
36. T-35: Header, CategoryBar, Banner (needs T-28, T-30, T-31, T-34).
37. T-36: HomePage and ProductCard (needs T-30, T-34, T-35).
38. T-37: CartPage (needs T-30, T-34, T-35).
39. T-38: responsive and accessibility pass (needs T-32, T-33, T-36, T-37).
40. T-40: Playwright config (needs T-19, T-24, T-38, T-39).
41. T-41: shopper-flow and session specs (needs T-40).
42. T-42: a11y, responsive and scope-guard specs (needs T-40).
43. T-43: README (needs T-41, T-42).
44. T-44: close-out (needs T-17, T-20, T-25, T-26, T-43).

**Critical path (16 tasks):** T-01 → T-02 → T-04 → T-05 → T-06 → T-07 → T-08 → T-18 → T-28 → T-35 → T-36 → T-38 → T-40 → T-41 → T-43 → T-44.

Parallel lanes once T-02 is done: the server foundation (T-04 onward) and the client scaffold and components (T-27, T-29, T-30) do not depend on each other.

## 5. Blocked Tasks
| Task ID | Blocked by | Reason | Unblock condition |
|---|---|---|---|
| T-01 | External: `../application` repository (branch `feature/epmeduai-2671`) | The application folder does not exist yet and only the orchestrator creates the repo | Orchestrator creates `../application` and the branch |
| T-01 | External: npm registry access | Exact dependency versions cannot be verified by the planner. T-01 must verify them (`npm view`, `npm audit`) | The developer can reach the npm registry. If not, record the version as Not Found and ask the human |
| T-08, T-13, T-15 (integration test), T-17, T-18 (seed test), T-19, T-20, T-21, T-22, T-25 | External: a real PostgreSQL reachable at `TEST_DATABASE_URL` with a name ending in `_test` | DB-backed suites need it (DD-004). The code can be written without it, but the tests cannot pass | A database is provisioned (T-39 `docker compose up`, or an existing instance). Otherwise these suites are reported **Not Run**, never passed |
| T-40, T-41, T-42 | External: `TEST_DATABASE_URL` and the Playwright Chromium browser (`npx playwright install chromium`) | E2E needs both (DD-004, DR-020) | Database provisioned and browser installed. Otherwise E2E is reported **Not Run** |
| T-44 | T-17, T-20, T-25, T-26, T-43 and the two external items above | Close-out includes the full run and `npm audit` | All dependencies done. If no database exists, T-44 completes with DB-backed and E2E suites marked **Not Run** and says so |
| T-02 (`brand.ts`), T-35 | Human decision: real brand name (DD-003, DR-021) | The requirements list the brand as Not Found | **Not blocking.** A generic working name is used and changed in one place when the human supplies a name |

## 6. Test Strategy
DB-backed suites need a real PostgreSQL at `TEST_DATABASE_URL`. The `testDb` guard refuses any database whose name does not end in `_test`. If the variable is missing, those suites are reported **Not Run** (never passed), and so is E2E. There is deliberately no production TTL override: session expiry is tested with `expireSession()`.

| Level | Scope | Tooling | Owner task |
|---|---|---|---|
| Unit (no DB) | Shared zod schemas, messages and constants | Vitest | T-03 |
| Unit (no DB) | `loadConfig`, logger redaction, request id, `DbPool` error listener | Vitest | T-04, T-05, T-06 |
| Unit (no DB) | `PasswordHasher` with the **production** scrypt parameters (hash, verify, wrong password) | Vitest | T-09 |
| Unit (no DB) | `errorHandler` mappings (400, 413, 409, 503, 500), `sameOrigin`, `validate`, `authRateLimiter` | Vitest, Supertest on a bare Express app | T-10, T-11, T-12 |
| Unit (no DB) | `AuthService` with fake repositories, repository mappers (string to number, null rating, empty cart, max price times 99) | Vitest | T-14, T-20, T-21 |
| Unit (no DB) | Client: `HttpClient` (redirect only on `UNAUTHENTICATED`), `CartContext` (rapid clicks, out-of-order responses), `ProtectedRoute` return-to, pages and components | Vitest, React Testing Library, jsdom | T-29 to T-37 |
| Unit (no DB) | Secret scan over git-tracked files | Vitest, `execFile` | T-26 |
| Integration (real `_test` PostgreSQL) | Migration, repositories, seed idempotency (AC-028), auth flows, fixed expiry and no sliding renewal, session replacement, rate limit 429, own-cart isolation (AC-034), cart cap 409, persistence across logout (AC-014), failing-pool 503 | Vitest, Supertest, `testDb` helper | T-07, T-08, T-13, T-15, T-16, T-17, T-18, T-20, T-21, T-22 |
| Integration (real `_test` PostgreSQL) | Security scans: plain-text password and `DATABASE_URL` absent from DB, responses and logs, injection strings, malformed JSON, oversize body | Vitest, Supertest | T-25 |
| Integration (real `_test` PostgreSQL) | Performance: Home products within 3 s with 100 products, Add to Cart within 1 s | Vitest, Supertest, 100-product fixture | T-20, T-22 |
| E2E (real `_test` PostgreSQL and Chromium) | Sign-up, login, add to cart, cart page; logout, deep-link redirect, expiry message and return-to | Playwright | T-41 |
| E2E (real `_test` PostgreSQL and Chromium) | Accessibility (0 critical or serious axe violations), responsive at 360 and 1280 px, scope guard | Playwright, @axe-core/playwright | T-42 |
| Non-test gate | `npm audit --omit=dev` shows 0 high or critical, lint passes, build order shared, server, client | npm, eslint, `tsc -b`, vite | T-44 |

## 7. Definition of Done
- [ ] All tasks T-01 to T-44 complete and traced to Req/AC IDs; every FR and NFR has a passing test or a documented manual check
- [ ] Unit tests pass. Integration and E2E suites pass against a real `_test` PostgreSQL, **or** are explicitly reported **Not Run** with the reason. A Not Run suite is never counted as passed
- [ ] Edge cases covered: "Not Found" rating, null and missing image placeholder, empty category, empty cart (totals 0, never null), quantity 1 and 99 limits, expired session, malformed and oversized bodies, database outage (503)
- [ ] No secrets in code, tests, documents or logs; `.env.example` holds only `example-` placeholders; secret-scan test passes; all external input validated with the shared schemas
- [ ] Every dependency pinned to an exact verified version with the lockfile committed and `npm audit --omit=dev` reporting 0 high or critical findings
- [ ] Scope: no checkout, buy, order or payment route, component or text anywhere (FR-033); no Amazon branding (FR-034)
- [ ] DR-018, DR-019 and DR-020 notes implemented (T-42, T-35 and T-36, T-24 and T-43)
- [ ] README lets a new developer provision the database, install Chromium, migrate, seed, run and test
- [ ] Brand name still the working placeholder is listed as an open item for the human, not as a defect

## 8. Risks
- **Dependency versions unverified in this plan.** Mitigation: T-01 verifies and pins every package and runs `npm audit`; any unverifiable version is recorded as Not Found and raised to the human.
- **No PostgreSQL or Docker in the build or verification environment.** Mitigation: T-39 provides docker-compose, T-08 reports Not Run when `TEST_DATABASE_URL` is missing, and the verification stage must not count those suites as passed (DD-004).
- **Express 5 and ESM tooling friction** (`/{*splat}` wildcard, read-only `req.query`, `shared` must be built before the server runs). Mitigation: `req.valid` in T-11, `/{*splat}` in T-23, and the fixed build order in T-01.
- **scrypt at 64 MiB per hash slows tests and bounds login throughput.** Mitigation: T-09 tests use the production parameters in a few calls only, other tests use fake hashers or a single pre-hashed fixture user, and T-12 caps abuse.
- **Rate-limit state is in memory and shared across integration tests.** Mitigation: limits are overridden through `createApp(deps)`, each test creates its own app, and only T-17 uses low limits.
- **Client race conditions in the cart (AC-029 rapid clicks).** Mitigation: T-34 is its own task with explicit rapid-click and out-of-order tests before any page uses it.
- **Original SVG artwork takes longer than estimated.** Mitigation: simple geometric illustrations are acceptable (FR-034 only requires original assets), recorded in the images README.
- **Brand name arrives late.** Mitigation: one `BRAND_NAME` constant in `shared/brand.ts`, so a rename is a one-line change plus a rebuild.
- **Playwright flakiness from the 1-hour session.** Mitigation: expiry is simulated with `expireSession()` and never waited for, and no production TTL override exists.
