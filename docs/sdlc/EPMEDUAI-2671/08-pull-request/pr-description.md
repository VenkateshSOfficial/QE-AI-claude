---
artifact: "pr-description.md"
feature_id: "EPMEDUAI-2671"
stage: 8
stage_id: "pull-request"
stage_name: "Pull Request"
generated_by: "release-manager"
status: "Approved"
iteration: 1
created_at: "2026-12-19T15:20:15Z"
updated_at: "2026-12-19T15:34:52Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T15:21:56Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T15:20:15Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T15:21:20Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "release-manager"
    notes: "PR description + CHANGELOG composed; draft PR recommended; known limitations VD-001..VD-007; blocked on no git remote and gh not installed"
  - at: "2026-12-19T15:21:56Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
  - at: "2026-12-19T15:34:52Z"
    iteration: 1
    event: "PR merged by human"
    status: "Approved"
    actor: "orchestrator"
    notes: "https://github.com/VenkateshSOfficial/application-project-ai/pull/1 (merge 11ea0f4)"
---
# Pull Request Description

> Stage 8 · Produced by `release-manager` · This body is used verbatim for the PR.

Suggested title: `feat(shop): add basic e-commerce web application [EPMEDUAI-2671]`

**Open as a DRAFT pull request.** Code review ended "Request changes" and verification ended "Not ready"; both were approved by the human with defects still open (see Known Limitations).

## Summary
Adds a basic e-commerce web application (EPMEDUAI-2671): sign-up, login and logout, a home page with categories and a product grid, and a per-user cart with quantity change and remove, backed by PostgreSQL, with no checkout or payment. It is an npm-workspaces monorepo (React + Vite client, Express + PostgreSQL server, shared zod contracts, Playwright E2E). It is **not release-ready**: 2 Major and 5 Minor verification defects are open, 3 acceptance criteria fail, and nothing was run against a real database or browser.

## Changes Made
All 155 files are Added (13,421 insertions) in 3 commits: `d080cf6` (initial, empty), `d11e5c0` (implementation iteration 1, 153 files), `69c3332` (verification tests).

Root and tooling
- `package.json`, `package-lock.json`, `tsconfig.base.json` — Added: npm workspaces (shared, server, client, e2e, tools) and build/test/lint scripts.
- `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.nvmrc`, `.gitignore` — Added: lint, formatting and Node version conventions.
- `.env.example`, `docker-compose.yml` — Added: placeholder environment variable names and a local PostgreSQL service (no real credentials).
- `README.md` — Added: setup and run instructions.
- `tools/secret-scan.test.ts` — Added: test that scans the repo for secret patterns (NFR secrets rule).

Shared contracts (`shared/`)
- `shared/package.json`, `shared/tsconfig.json`, `shared/vitest.config.ts` — Added: workspace config.
- `shared/src/index.ts`, `brand.ts`, `contracts.ts`, `messages.ts` — Added: API types, placeholder brand "ShopEasy Demo", user-facing messages incl. "Not Found".
- `shared/src/schemas/auth.ts`, `cart.ts`, `catalog.ts` — Added: zod validation shared by client and server (FR sign-up/login/cart validation).
- `shared/test/schemas.test.ts` — Added: 24 schema tests.

Server (`server/`)
- `server/package.json`, `tsconfig.json`, `tsconfig.test.json`, `vitest.config.ts` — Added: workspace and test config.
- `server/src/app.ts`, `index.ts`, `server.ts`, `config.ts`, `errors.ts`, `logger.ts`, `staticHost.ts` — Added: app factory, bootstrap, config validation, error types, redacting logger, static hosting.
- `server/src/auth/auth.routes.ts`, `auth.service.ts`, `password.ts` — Added: sign-up, login, logout, session, password hashing.
- `server/src/cart/cart.routes.ts`, `cart.service.ts` — Added: per-user cart endpoints and totals.
- `server/src/catalog/catalog.routes.ts` — Added: categories and products endpoints.
- `server/src/db/migrate.ts`, `migrations/001_init.sql`, `pool.ts`, `seed.ts`, `seed-data.ts` — Added: schema, connection pool, seed of 5 categories with at least 5 products each.
- `server/src/db/repositories/cart.repo.ts`, `catalog.repo.ts`, `session.repo.ts`, `user.repo.ts` — Added: parameterised SQL data access.
- `server/src/middleware/errorHandler.ts`, `rateLimit.ts`, `requestId.ts`, `requireAuth.ts`, `sameOrigin.ts`, `validate.ts` — Added: friendly errors, rate limits (in-memory store), auth guard, same-origin check, input validation.
- `server/test/unit/*.test.ts` (13 files incl. `verification.test.ts`), `server/test/support/fakes.ts`, `server/test/fixtures/index.ts` — Added: DB-free unit and HTTP tests with in-memory fakes.
- `server/test/integration/api.db.test.ts`, `repositories.db.test.ts`, `server/test/setup/globalSetup.ts`, `testDb.ts` — Added: 20 DB-backed tests, skipped (Not Run) without `TEST_DATABASE_URL`.
- `server/.vitest/json/output.json` — Added (generated Vitest report committed by mistake, VD-006).

Client (`client/`)
- `client/package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` — Added: workspace and Vite config.
- `client/src/main.tsx`, `App.tsx`, `routes/ProtectedRoute.tsx` — Added: entry, routing, redirect of unauthenticated users to login.
- `client/src/api/auth.ts`, `cart.ts`, `catalog.ts`, `http.ts` — Added: typed API client.
- `client/src/state/AuthContext.tsx`, `CartContext.tsx` — Added: session and cart state.
- `client/src/pages/LoginPage.tsx`, `SignupPage.tsx`, `HomePage.tsx`, `CartPage.tsx` — Added: the four pages.
- `client/src/components/Banner.tsx`, `CartLine.tsx`, `CategoryBar.tsx`, `ErrorBanner.tsx`, `FormField.tsx`, `Header.tsx`, `ProductCard.tsx`, `ProductGrid.tsx`, `Toast.tsx` — Added: UI components.
- `client/src/lib/formatInr.ts` — Added: INR price formatting (renders "₹18,999.00", VD-003).
- `client/src/styles/*.css` (6 files) — Added: CSS modules and global styles.
- `client/public/images/` (banner, logo, placeholder SVGs, README, 25 product images) — Added: original placeholder artwork, no third-party branding.
- `client/test/*.test.ts(x)`, `mockApi.ts`, `setup.ts` (7 files incl. `verification.test.tsx`) — Added: component and app tests; 4 `it.fails` tests pin open defects.
- `client/.vitest/json/output.json` — Added (generated Vitest report committed by mistake, records a stale failing run, VD-006).

End-to-end (`e2e/`)
- `e2e/package.json`, `tsconfig.json`, `playwright.config.ts`, `global-setup.ts` — Added: Playwright setup (not run; blocked by VD-002).
- `e2e/tests/a11y.spec.ts`, `responsive.spec.ts`, `scope-guard.spec.ts`, `session.spec.ts`, `shopper-flow.spec.ts`, `helpers.ts` — Added: 5 specs (NFR-005/006/007/008), Not Run.

Application repo, outside the diff
- `CHANGELOG.md` — Added (uncommitted, created in this stage): Keep a Changelog entry under `[Unreleased]`.

## Test Evidence
Source: [verification-report.md](../07-verification/verification-report.md) §3 and §4 (verbatim). Verdict there: **Not ready**.

```text
shared:  Test Files  1 passed (1)
              Tests  24 passed (24)
           Duration  249ms
server:  [testDb] TEST_DATABASE_URL is not set: DB-backed suites will be reported as Not Run (skipped), not passed.
         Test Files  13 passed | 2 skipped (15)
              Tests  106 passed | 1 expected fail | 20 skipped (127)
           Duration  6.22s
client:  Test Files  5 passed (5)
              Tests  68 passed | 4 expected fail (72)
           Duration  7.61s
tools:   Test Files  1 passed (1)
              Tests  3 passed (3)
           Duration  247ms

Totals: 201 passed, 0 failed, 20 skipped (Not Run, DB), 5 expected failures (it.fails pinning VD-001, VD-003, VD-004 x2, VD-005).

$ npm run lint
Checking formatting...
[warn] client/.vitest/json/output.json
[warn] server/.vitest/json/output.json
[warn] Code style issues found in 2 files. Run Prettier with --write to fix.
exit 1   (ESLint itself reported no problems; prettier --check fails on the two committed Vitest report files, CR-009 / VD-006)

$ npm run build
tsc -b (shared, server) ... vite v8.4.4 building client environment for production...
✓ 221 modules transformed.   ✓ built in 256ms
exit 0

$ npm audit
found 0 vulnerabilities
exit 0

DB-backed integration suites (server/test/integration/api.db.test.ts, repositories.db.test.ts):
  20 tests skipped: Not Run (no TEST_DATABASE_URL). Not passed, not failed.

Playwright E2E (e2e/tests: a11y, responsive, scope-guard, session, shopper-flow):
  Not Run (no TEST_DATABASE_URL, Chromium not installed). Would fail on rate limit regardless (CR-002 / VD-002).
```

Acceptance criteria: 36 total, **32 Pass** (none against a real database or browser), **3 Fail** (AC-020, AC-026, AC-035), **1 Not Run** (AC-018). Coverage percentage: Not Found (no coverage run).

## Known Limitations
This PR is not ready to merge as is. The human approved code-review (Request changes) and verification (Not ready) with these items still open.

Open verification defects
- **VD-001 (Major)**: the stale "Added to cart" toast masks later failures after one successful add (`client/src/pages/HomePage.tsx:41-46`, CR-001). Fails AC-035 and NFR-009.
- **VD-002 (Major)**: the E2E suite makes 24 sign-ups from one IP against a 10 per hour sign-up limit, so it cannot pass (CR-002). NFR-008 is unverified.
- VD-003 (Minor): price renders "₹18,999.00" instead of "₹24,999" (CR-003). Fails AC-026.
- VD-004 (Minor): labels read "Email", "Sign up" and "Log in" instead of "Email ID", "Submit" and "Login" (CR-004). Fails AC-020.
- VD-005 (Minor): `addToCartSchema.productId` has no int4 upper bound, so a huge id can become a 500 instead of a 400 (CR-005).
- VD-006 (Minor): `npm run lint` exits 1 because two generated `.vitest/json/output.json` files are committed (CR-009).
- VD-007 (Minor, environment): no DB or browser evidence. The 20 DB tests and the E2E suite are Not Run; NFR-005 (timing), NFR-006 (responsive), the NFR-007 automated accessibility scan and NFR-008 are Not Run.

Other open code-review findings (still open per code-review.md)
- CR-006, CR-007 (out-of-order add confirmations), CR-008 (non-transactional cart totals), CR-010 (Minor), and CR-011 to CR-018 (Nit). CR-007 and CR-008 were not re-tested and could affect FR-024 and FR-029 under concurrency.

Acceptance criteria
- Failing: AC-020, AC-026, AC-035. Not Run: AC-018 (inspection of the real `users` table).
- The 32 passing ACs rest on jsdom and in-memory fakes only; the matching DB-backed tests are Not Run.

Other
- Brand is the placeholder "ShopEasy Demo"; a final brand is Not Found.
- The rate-limit store is in-memory: limits reset on restart and are not shared across instances.
- Out of scope by design: checkout, orders and payments; the search box is display only.
- Code coverage figure: Not Found.

## Reviewer Checklist
- [ ] Open defects VD-001 and VD-002 (Major) are fixed, or the human explicitly accepts shipping with them
- [ ] Failing ACs AC-020, AC-026 and AC-035 are fixed or explicitly waived (VD-001, VD-003, VD-004)
- [ ] VD-005 (productId int4 bound) and VD-006 (lint exit 1, committed `.vitest` output) are fixed or accepted
- [ ] Remaining CR-006 to CR-018 are triaged (fix, defer or wontfix)
- [ ] Verification re-run with `TEST_DATABASE_URL` set: 20 DB tests and AC-018 pass (VD-007)
- [ ] E2E suite run with Chromium installed and passing, after the rate-limit issue is resolved (VD-002, NFR-008)
- [ ] The `it.fails` tests are flipped to normal tests once their defects are fixed
- [ ] Requirements in requirements.md are met (see verification-report.md §7)
- [ ] Architecture and design-review decisions are respected
- [ ] No secrets in code, logs or generated output (only `.env.example` placeholders)
- [ ] Error handling shows friendly messages for API failures, empty cart and empty category
- [ ] Placeholder brand "ShopEasy Demo" and the in-memory rate-limit store are acceptable for this release
- [ ] CHANGELOG entry is accurate
- [ ] PR is opened as a draft

## Changelog Entry
```markdown
## [Unreleased]
### Added
- Basic e-commerce web application: sign-up, login and logout, home page with categories and product grid, and a per-user shopping cart with quantity change and remove, backed by PostgreSQL, with no checkout or payment (EPMEDUAI-2671)
- Unit, component, DB-backed integration and Playwright E2E test suites (DB-backed and E2E suites not yet run) (EPMEDUAI-2671)
### Security
- Passwords are hashed, sessions use an expiring cookie, sign-up and login are rate limited, and SQL uses parameterised queries (EPMEDUAI-2671)
### Known Issues
- Two Major defects, three failing acceptance criteria and a failing lint step are open; see the pull request for details (EPMEDUAI-2671)
```

## Linked Artifacts
- [requirements.md](../01-requirements/requirements.md) · [architecture.md](../02-architecture/architecture.md) · [design-review.md](../03-design-review/design-review.md) · [impl-plan.md](../04-impl-plan/impl-plan.md) · [implementation-log.md](../05-implementation/implementation-log.md) · [code-review.md](../06-code-review/code-review.md) · [verification-report.md](../07-verification/verification-report.md)
