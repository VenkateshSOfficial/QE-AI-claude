---
artifact: "code-review.md"
feature_id: "EPMEDUAI-2671"
stage: 6
stage_id: "code-review"
stage_name: "Code Review"
generated_by: "code-reviewer"
status: "Approved"
iteration: 1
created_at: "2026-12-19T15:02:05Z"
updated_at: "2026-12-19T15:15:20Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T15:15:20Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T15:02:05Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T15:09:26Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "code-reviewer"
    notes: "Request changes: 2 Major (CR-001 stale 'Added to cart' toast masks errors; CR-002 E2E sign-ups exceed 10/h rate limit), 8 Minor, 8 Nit; 0 Blockers; audits clean"
  - at: "2026-12-19T15:15:20Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
---
# Code Review

> Stage 6 · Produced by `code-reviewer` (peer reviewer persona) · Input: implementation diff + requirements.md

## 1. Review Scope
**Code reviewed:** the application repo `../application`, branch `feature/epmeduai-2671`, diff `d080cf6..d11e5c0` (d080cf6 is the empty initial commit, d11e5c0 is "feat(EPMEDUAI-2671): implementation, iteration 1"). 153 files, +13,177 lines. All paths below are relative to `../application`.

**Inputs read:** [requirements.md](../01-requirements/requirements.md) (iteration 1), [architecture.md](../02-architecture/architecture.md) (iteration 2), [design-review.md](../03-design-review/design-review.md) (DR-001 to DR-021, DD-001 to DD-017), [impl-plan.md](../04-impl-plan/impl-plan.md), [implementation-log.md](../05-implementation/implementation-log.md) (iteration 1, including the 8 deviations in section 4).

**Read line by line:** all of `server/src/**` (including `001_init.sql`, the repositories, migrate, seed), `shared/src/**`, `client/src/**`, `e2e/**`, `server/test/setup/**`, `server/test/fixtures/**`, `tools/secret-scan.test.ts`, `.env.example`, `docker-compose.yml`, `.gitignore` and the package manifests. Test files were sampled by name and by the cases relevant to each AC.

**Commands run (read-only):**
| Command | Result |
|---|---|
| `npm test` (Node 26.14.0) | shared 24 passed; server 103 passed, 20 skipped (`TEST_DATABASE_URL` not set, so the DB suites are **Not Run**); client 61 passed; tools 3 passed. Total **191 passed, 0 failed, 20 Not Run**. Working tree still clean afterwards |
| `npm audit --omit=dev` | `found 0 vulnerabilities` |
| `npm audit` | `found 0 vulnerabilities` |
| `npx eslint .` | 0 errors, 0 warnings |
| `npx tsc -p server/tsconfig.test.json` | no errors |
| `git grep -i -E "checkout\|payment\|place order\|buy now\|/order"` on `client/src server/src shared/src client/index.html` | one hit, a code comment at `client/src/pages/CartPage.tsx:9`. No route, control or text |
| `git grep -i amazon` on `client server shared` | only the deny-list in `server/test/unit/seed-data.test.ts:44` |
| `grep` for `<script`, external `href` and `onload` in `client/public/images/**/*.svg` | no matches |

**Not run:** the PostgreSQL integration suites and the Playwright E2E suite (there is no PostgreSQL or Chromium on this machine). The SQL has never run against a database, so I reviewed it by reading it (below).

**SQL read-through (never executed):**
- `server/src/db/migrations/001_init.sql`: types, keys and checks match architecture §8.5 and DR-006, DR-007, DR-017 (`products.slug UNIQUE`, `sessions(expires_at)` index, `quantity BETWEEN 1 AND 99`, `token_hash char(64)` for hex SHA-256). `gen_random_uuid()` needs PostgreSQL 13 or later; compose uses `postgres:17`. Every statement is allowed inside the transaction that `migrate.ts:40-43` opens.
- `cart.repo.ts:70-81` conditional upsert: `ON CONFLICT (user_id, product_id) DO UPDATE ... WHERE cart_items.quantity < $3 RETURNING quantity` returns no row when the WHERE is false. The code maps that to `null`, and the service turns it into 409 `QUANTITY_LIMIT`. An unknown product raises FK violation 23503 on the insert path, which becomes 404 (`cart.service.ts:19-21`). The semantics are correct.
- `cart.repo.ts:51-67`: `price_minor::bigint * quantity` and `COALESCE(SUM(...),0)` follow DD-010. The two separate statements are a consistency gap (CR-008).
- `session.repo.ts:19-43`: `expires_at` is written once (`now() + interval '1 hour'`), `findLive` uses `> now()` and `purgeExpired` uses `<= now()`. Both use database time, so the checks agree. No statement updates `expires_at` (FR-035, no sliding renewal).
- `seed.ts:11-31`: idempotent upserts on `slug` for categories and products. `testDb.ts:53-59` deletes rows in FK-safe order. `expireSession` (`testDb.ts:62-75`) is parameterised.
- Every statement uses `$n` parameters. No string interpolation into SQL anywhere (NFR-002).

**Risk of the 8 approved deviations (implementation-log §4):**
| # | Deviation | Risk assessment |
|---|---|---|
| 1 | TypeScript 6.0.3 instead of 7.x | Low. Build and dev-time only; audit clean |
| 2 | Extra dev dependencies | Low. Dev only, exact pins, audit clean |
| 3 | `DELETE FROM` instead of `TRUNCATE` in `resetData` | Low. FK-safe order, test DB only, `_test` guard in front (`testDb.ts:27-32`) |
| 4 | In-memory HTTP suite and `createApp` test seams | Low for production: the seams can't be reached through env. **Residual risk:** this suite proves routing, cookies, CSRF and limits, not SQL. Verification must still run the DB suites |
| 5 | Two react-hooks lint rules disabled for the whole client | Low to Medium. Turning them off client-wide also hides future misuse. Prefer per-line disables (see section 4) |
| 6 | `@shop/shared` aliased to `src` in tests | Low. Tests could pass while `shared/dist` is stale, but `npm run build` rebuilds shared first |
| 7 | Login limiter counts every status of 400 or above | Low. Empty-field 400s are blocked on the client first. Matches DD-001's intent |
| 8 | Prettier ignores `*.md` | None |

## 2. Checklist Results
| Review Area | Review Question | Result (Pass / Partial / Fail) | Evidence (file:line) |
|---|---|---|---|
| Correctness | Does each component behave as specified in requirements.md? | Partial | Mapped and passing: FR-001/FR-022 (`client/src/routes/ProtectedRoute.tsx:12-19`, test "redirects an unauthenticated visit to / to /login..."); FR-006/AC-019 same 401 with dummy-hash timing (`server/src/auth/auth.service.ts:34-41`, test "gives the same 401 for wrong password and unknown user"); FR-010 normalised email plus 23505 race (`auth.service.ts:20-28`); FR-025 atomic upsert (`cart.repo.ts:70-81`); FR-033 scope guard (grep clean, test "returns JSON 404 for unknown API routes, and has no checkout, order or payment routes"); FR-035 fixed expiry (`session.repo.ts:19-24`, test "an expired session returns 401 and clears the cookie; expiry is fixed, not sliding"). Gaps: INR format differs from the architecture (CR-003), labels differ from FR-008/AC-020 (CR-004), a superseded add shows no confirmation (CR-007). SQL semantics are read only, never executed |
| Security | Are secrets excluded from output? Is user input validated? | Partial | scrypt `maxmem` 128 MiB (`server/src/auth/password.ts:4`), stored-parameter bounds (`password.ts:30-40`); rate limits 10/15 min login (failures only) and 10/h sign-up, mounted before `validate` (`server/src/config.ts:41-46`, `server/src/auth/auth.routes.ts:21,30`); `TRUST_PROXY` integer only (`config.ts:97-104`); Origin required on every non-GET/HEAD/OPTIONS request, JSON required when a body is present (`server/src/middleware/sameOrigin.ts:16-26`); cookie `httpOnly`, `SameSite=Strict`, `Max-Age` 3600 (`server/src/middleware/requireAuth.ts:18-20`, `auth.routes.ts:37-40`); cart user id only from `req.auth` (`server/src/cart/cart.routes.ts:13-56`); log redaction (`server/src/logger.ts:5-12`), request log keeps only id, method and URL without query (`server/src/middleware/requestId.ts:18-25`), pg errors logged as code, constraint and table only (`server/src/middleware/errorHandler.ts:61,70-72`), auth events log `userId`, never the email (`auth.service.ts:39,46`); `.env.example` uses only `example-` placeholders; secret-scan test passes. Gap: unbounded `productId` reaches PostgreSQL and returns 500 instead of 400 (CR-005) |
| Error Handling | Are all API failures, missing files, and empty repos handled gracefully? | Partial | Pool `error` listener logs the code only and never exits, plus timeouts (`server/src/db/pool.ts:14-31`); connectivity errors mapped to 503 (`errorHandler.ts:13-31,65-68`); malformed JSON gives 400 and an oversized body gives 413 (`errorHandler.ts:52-59`); client 10 s timeout and generic 5xx and network messages (`client/src/api/http.ts:36-47,55-73`); fail-fast config and startup that never prints the URL (`server/src/index.ts:22-33`, `server/src/server.ts:26-31`). **Gap (Major):** a stale "Added to cart" toast hides a later Add-to-Cart failure (CR-001). Also 23505 is always mapped to EMAIL_EXISTS (CR-006), and startup and migration failures don't show their cause (CR-010) |
| Test Coverage | Do tests cover the happy path AND the 'Not Found' / missing-field edge cases? | Partial | 191 passed, 0 failed (see the scope table). "Not Found" cases are covered: `client/test/components.test.tsx` "shows the literal "Not Found" for a null rating", "uses the placeholder with "image Not Found" alt text when the image is null", `server/test/unit/mappers.test.ts` (null rating, null image, empty cart). Missing fields: `shared/test/schemas.test.ts`, test "shows "This field is required" for empty fields and sends no request (AC-005)". Gaps: the 20 DB tests and all E2E specs are **Not Run**. **The E2E suite as written will hit the sign-up rate limit and fail (CR-002, Major).** No page-level test covers an Add-to-Cart failure after a success (CR-001) |
| Code Clarity | Are function names self-explanatory? Is logic easy to follow without comments? | Pass | Small single-purpose modules (largest source file `client/src/state/CartContext.tsx`, 149 lines, with the race strategy documented at `:34-40`). Clear names (`isConnectivityError`, `safeReturnPath`, `mountStaticHost`, `assertTestDatabase`). Nesting is 2 levels or fewer in the server code. Nits only: CR-016, CR-017 |
| DRY Principle | Is there duplicated logic that can be refactored into a shared function? | Partial | try/catch and `next(err)` repeated in 9 handlers although Express 5 forwards rejected promises (`auth.routes.ts:22-27,31-44,48-55,59-63`, `cart.routes.ts`, `catalog.routes.ts`, `server/src/app.ts:78-85`); image-fallback logic duplicated (`client/src/components/ProductCard.tsx:13-24`, `client/src/components/CartLine.tsx:14-28`); `e instanceof ApiError ? e.message : MESSAGES.GENERIC_ERROR` appears 5 times; product upsert SQL duplicated between `server/src/db/seed.ts:20-27` and `server/test/fixtures/index.ts:40-47`; line-total SQL duplicated (`cart.repo.ts:54,62`, CR-008). See section 4 |
| Dependency Safety | Are any known-vulnerable package versions used? | Pass | `npm audit --omit=dev`: found 0 vulnerabilities. `npm audit`: found 0 vulnerabilities. All versions exact-pinned (no `^`/`~`) in `package.json`, `server/package.json`, `client/package.json`, `shared/package.json`, `e2e/package.json`; `package-lock.json` committed. One runtime addition beyond the base stack, `express-rate-limit` 8.7.6, was approved in DD-001 |

## 3. Findings
| ID | Severity | Area | File:Line | Issue | Suggested fix |
|---|---|---|---|---|---|
| CR-001 | Major | Error Handling | `client/src/pages/HomePage.tsx:41-46` | `const message = toast ?? cartError;` gives the success toast priority, and the toast is never cleared before the next add and never auto-dismissed. After one successful add, any later failure (409 `QUANTITY_LIMIT`, 503, network or timeout) keeps showing **"Added to cart"**, so the user is told the add worked when it failed. This breaks AC-035 ("I see a short error message") and NFR-009. The failure message exists in `CartContext` but isn't shown, and no page-level test covers success followed by failure | In `onAdd`, call `setToast(null)` before `addOne`. Show `cartError` in preference to the toast (or render them separately: error in `ErrorBanner`, success in `Toast`). Auto-dismiss the toast after about 3 s. Add an `app.test.tsx` case: add succeeds, then the next add returns 503 or 409, and assert the error text is visible and "Added to cart" is not |
| CR-002 | Major | Test Coverage | `e2e/playwright.config.ts:18-35`; `server/src/config.ts:41-46,119`; `e2e/tests/*.spec.ts` | The E2E suite makes **12 sign-ups per project × 2 projects = 24 sign-ups** from one IP against one server process (a11y 1, responsive 1, scope-guard 2, session 4, shopper-flow 4). The production sign-up limit is 10 per hour per IP, and the spawned server can't override it (`rateLimits` comes only from `DEFAULT_RATE_LIMITS`; the overrides exist only through `createApp(deps)`). From the 11th sign-up the server returns 429, and `signUp()` (`e2e/tests/helpers.ts:127`) times out waiting for "Account created". The NFR-008 end-to-end check can't pass as written, and verification would fail for a test-harness reason | Preferred: create the E2E users in `e2e/global-setup.ts` (insert with `hashPassword` through `UserRepository`) and have most specs **log in**. Keep real UI sign-ups to the 1 or 2 specs that test sign-up. Alternative: a test-only override (for example `RATE_LIMIT_SIGNUP_MAX`) honoured only when `NODE_ENV=test`, set in `webServer.env` and documented. Don't change the production defaults |
| CR-003 | Minor | Correctness | `client/src/lib/formatInr.ts:1-7`; `client/test/components.test.tsx:16-18` | Prices render as "₹18,999.00". Architecture §5 (`formatInr` row) and §7 (Money) specify `maximumFractionDigits: 0` ("₹24,999", the FR-017/AC-026 example). This deviation isn't recorded in implementation-log §4, and the unit test pins the `.00` format | Use `{ style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }` (seed prices are whole rupees) and update the tests. Or record it as a deviation for the human to approve |
| CR-004 | Minor | Correctness | `client/src/pages/SignupPage.tsx:60,75-77`; `client/src/pages/LoginPage.tsx:86-88` | Visible labels differ from the requirement wording: "Email" vs "Email ID" (FR-008, AC-020), a "Sign up" button vs "Submit" (FR-008, AC-003, AC-020, architecture §13 "Five inputs and Submit"), and "Log in" vs a "Login" button (FR-002). Verification tests written from the ACs may not find these controls | Align the labels with the approved wording (and update `e2e/tests/helpers.ts` and the client tests), or get the human to accept the wording as a deviation |
| CR-005 | Minor | Security | `shared/src/schemas/cart.ts:5-10` | `addToCartSchema.productId` has no upper bound. A value above 2,147,483,647 passes validation and PostgreSQL raises 22003 (integer out of range), which `errorHandler` turns into 500 `INTERNAL_ERROR`. AC-033 requires a bypassing request to be "rejected with a validation error". There is no leak, but the status and code are wrong. `productIdParam` already caps at int4 max (`:28`) | Add `.max(2147483647, MESSAGES.VALIDATION_ERROR)` to `positiveInt` and add a schema test and an `api.memory` test for a huge id giving 400 |
| CR-006 | Minor | Error Handling | `server/src/middleware/errorHandler.ts:60-63` | Every 23505 unique violation becomes 409 `EMAIL_EXISTS` with "An account with this email already exists", whatever the constraint. Today only `users.email` can realistically hit it, but any future unique key, or a `sessions` PK collision, would show a misleading message | Map to `EMAIL_EXISTS` only when `err.constraint === 'users_email_key'` (or catch it in `UserRepository.create` or `AuthService.signup`). Otherwise fall through to the 500 path |
| CR-007 | Minor | Correctness | `client/src/state/CartContext.tsx:101,112`; `client/src/pages/HomePage.tsx:42-43` | `mutate` returns the result of `apply()`, which means "this response was applied", not "the request succeeded". When two different products are added quickly and their responses arrive out of order, the older successful add returns `false`, and the shopper gets no "Added to cart" confirmation for an item that was added (FR-024) | Return `true` for any 2xx response and keep the stale-or-applied decision internal. Add a test with out-of-order responses for two products that asserts both confirmations |
| CR-008 | Minor | Correctness | `server/src/db/repositories/cart.repo.ts:51-67` | `getCart` runs the items query and the totals query as two separate statements with no transaction and repeats the line-total expression. A concurrent mutation (for example a second tab) between them can return totals that don't match the listed lines (FR-029: the total equals the header count) | Compute `totalQuantity` and `totalAmountMinor` in `mapCart` from the item rows (one query, values stay below 2^53), or use one statement with window aggregates |
| CR-009 | Minor | Code Clarity | `client/.vitest/json/output.json`, `server/.vitest/json/output.json`, `.gitignore` | Generated Vitest JSON reports are committed. The client one records a **failing** run (`"success":false`, 1 failed test), which contradicts the reported results and could mislead verification. `.vitest/` isn't ignored | Remove both files and add `.vitest/` to `.gitignore` |
| CR-010 | Minor | Error Handling | `server/src/index.ts:29-31`; `server/src/db/migrate.ts:70` | Unexpected startup failures (for example `EADDRINUSE` from `listen`) print only "Server failed to start", and a failed migration prints only the file name, dropping the SQL error. Operators can't tell what went wrong. The messages are safe but hard to act on | Also print `err.code` for unknown startup errors. For a `MigrationError`, print the cause's pg `code` and `message`. DDL errors carry no credentials. Still never print `DATABASE_URL` |
| CR-011 | Nit | Correctness | `server/src/staticHost.ts:39-42` | The SPA fallback returns `index.html` with 200 for missing static files (for example `/images/products/missing.svg`), a soft 404. The image `onError` still fires, so the UI copes, but logs and caches see a 200 | Skip the fallback when the path has a file extension (or is under `/images` or `/assets`) and let it fall through to the 404 handler |
| CR-012 | Nit | Security | `server/src/auth/auth.routes.ts:50`; `server/src/auth/auth.service.ts:51-53` | `logout(token)` is called without a user id, so the `auth.logout` audit event (DR-016) always logs `userId: undefined` | Look up the session (or delete with `RETURNING user_id`) and log that id |
| CR-013 | Nit | Correctness | `server/src/auth/auth.service.ts:32` | The presented session is deleted before the credentials are verified, so a failed login also logs that browser out. This follows DR-017's wording, but it is surprising | Delete the presented session after a successful verification, just before creating the new one |
| CR-014 | Nit | Code Clarity | `shared/src/schemas/auth.ts:47-48` | An overlong login email or password shows "This field is required" | Use a neutral message (for example `INVALID_CREDENTIALS` on submit, or `EMAIL_INVALID`) |
| CR-015 | Nit | Error Handling | `server/src/index.ts:14-19`; `server/src/server.ts:38-49` | Graceful shutdown has no deadline. A hung in-flight request blocks exit, and a second signal does nothing | Force `server.closeAllConnections()` and `process.exit(1)` after about 10 s, or on a second signal |
| CR-016 | Nit | Code Clarity | `client/src/pages/HomePage.tsx:26` | Categories are fetched again on every category click | Load categories once on mount. Only products depend on `selected` |
| CR-017 | Nit | Code Clarity | `client/src/components/Header.tsx:25-26` | The logo `alt` repeats the visible brand text, so the link's accessible name is "ShopEasy Demo ShopEasy Demo" | Use `alt=""` on the logo, since the adjacent text names the link |
| CR-018 | Nit | Security | `server/src/middleware/requireAuth.ts:18-20` | The cookie `Secure` flag is tied only to `NODE_ENV=production` (per DD-009). An HTTPS deployment with `NODE_ENV` unset gets a non-Secure cookie | Also set `secure` when `APP_ORIGIN` starts with `https:` |

**Count:** Blocker 0 · Major 2 (CR-001, CR-002) · Minor 8 (CR-003 to CR-010) · Nit 8 (CR-011 to CR-018).

## 4. Refactoring Suggestions
- **Drop the try/catch boilerplate in route handlers.** Express 5 forwards rejected promises to the error handler, so the 9 `try { ... } catch (err) { next(err); }` blocks in `auth.routes.ts`, `cart.routes.ts`, `catalog.routes.ts` and the `/api/health` handler in `app.ts` can become plain `async` handlers (about 40 lines removed, same behaviour).
- **One image-with-fallback component.** `ProductCard.tsx:13-24` and `CartLine.tsx:14-28` duplicate the `failed` state, the `fellBack` ref, the placeholder swap and the "(image Not Found)" alt text. Extract a `<ProductImage src alt name />` or a `useImageFallback()` hook.
- **One error-message helper.** `e instanceof ApiError ? e.message : MESSAGES.GENERIC_ERROR` appears in `CartContext.tsx:75,104`, `HomePage.tsx:32`, `LoginPage.tsx:40` and `SignupPage.tsx:40`. Export `toUserMessage(e)` from `client/src/api/http.ts`.
- **Share the seed upserts with the fixtures.** Export `upsertCategory` and `upsertProduct` from `server/src/db/seed.ts` and reuse them in `server/test/fixtures/index.ts:15-48`. The fixture copy also doesn't update `category_id` on conflict, unlike the seed.
- **One product query.** `catalog.repo.ts:54-65` repeats the column list in two branches. A single statement with `WHERE ($1::text IS NULL OR c.slug = $1)` and one `ORDER BY` removes the duplication.
- **Compute cart totals once** (see CR-008). That also removes the duplicated `price_minor::bigint * quantity` expression.
- **Pool creation in the CLIs.** `migrate.ts:58` and `seed.ts:37` build the same short-lived pool. A small `createCliPool()` helper (with the error listener from `pool.ts`) keeps them consistent.
- **Narrow the disabled lint rules (deviation 5).** Replace the client-wide `react-hooks/set-state-in-effect` and `react-hooks/globals` disables with per-line `eslint-disable-next-line` comments at the intentional sites (HomePage load, CartContext reconcile, the one test probe).

## 5. Verdict
**Request changes** — 2 Major findings remain. CR-001: a stale "Added to cart" toast hides Add-to-Cart failures (AC-035, NFR-009). CR-002: the E2E suite will hit the 10-per-hour sign-up limit, so NFR-008 can't pass. Fix both and add their tests. The Minors (CR-003 to CR-010) are recommended in the same pass. Security, SQL parameterisation, session handling, the scope guard and dependencies are otherwise in good shape. The SQL reads correctly but must still be executed in verification (DB suites and E2E are Not Run).
