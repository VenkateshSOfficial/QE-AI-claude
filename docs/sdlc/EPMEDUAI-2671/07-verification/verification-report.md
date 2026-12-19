---
artifact: "verification-report.md"
feature_id: "EPMEDUAI-2671"
stage: 7
stage_id: "verification"
stage_name: "Verification"
generated_by: "qa-verifier"
status: "Approved"
iteration: 1
created_at: "2026-12-19T15:15:20Z"
updated_at: "2026-12-19T15:20:10Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T15:20:10Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T15:15:20Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T15:19:20Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "qa-verifier"
    notes: "Not ready: 201 pass/0 fail/20 DB Not Run/5 expected-fail; AC 32 Pass, 3 Fail (AC-020, AC-026, AC-035), 1 Not Run; VD-001/VD-002 Major; E2E Not Run; lint fails (CR-009)"
  - at: "2026-12-19T15:20:10Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
---
# Verification Report

> Stage 7 · Produced by `qa-verifier` · Verifies the code AND the output document

## 1. Scope
Feature EPMEDUAI-2671 (Basic E-Commerce Web Application), verification iteration 1. Code under test: `../application`, branch `feature/epmeduai-2671`, HEAD `d11e5c0` (implementation iteration 1) plus two new uncommitted verification test files added in this stage:

- `client/test/verification.test.tsx` (11 tests: scope guard, failure handling, and four open defects pinned with `it.fails`)
- `server/test/unit/verification.test.ts` (4 tests: null and wrong-type payloads, empty cart, secrets scan, and one open defect pinned with `it.fails`)

No production code was changed. Inputs: [requirements.md](../01-requirements/requirements.md) (AC-001 to AC-036), [impl-plan.md](../04-impl-plan/impl-plan.md), [implementation-log.md](../05-implementation/implementation-log.md) and [code-review.md](../06-code-review/code-review.md). The code review was approved by the human with CR-001 and CR-002 (Major) and CR-003 to CR-018 still open; this report treats them as open and re-checks them.

**What could not be run (reported as Not Run, never as passed):**
- The 20 DB-backed tests (`server/test/integration/api.db.test.ts`, `repositories.db.test.ts`): `TEST_DATABASE_URL` is not set in the environment and no credentials were available, so the suites are skipped by design.
- The Playwright E2E suite (`e2e/tests/*.spec.ts`, 5 spec files): it needs `TEST_DATABASE_URL` and Chromium, and Chromium is not installed. It would also fail on the sign-up rate limit even with both (CR-002, see VD-002).
- Consequently no acceptance criterion was verified against a real PostgreSQL database or a real browser. NFR-005 (timing), NFR-006 (responsive widths), the NFR-007 automated accessibility scan and NFR-008 (one E2E flow) are Not Run.

## 2. Test Environment
| Item | Value |
|---|---|
| Runtime | Node v26.14.0, npm 12.2.3, Windows 11 |
| Test runner | Vitest 5.1.2 (jsdom + Testing Library for the client, supertest for the server) |
| Database | PostgreSQL 17 is installed and listening on localhost:5432, but `TEST_DATABASE_URL` is unset, so the DB suites are skipped (Not Run) |
| Browser | None. Playwright Chromium is not installed (not downloaded) |
| Commands | `npm test`, `npm run lint`, `npm run build`, `npm audit` (run from `../application`) |

## 3. Unit Test Results
Baseline run at HEAD `d11e5c0` before adding any test (`npm test`, exit 0):

```text
shared:  Test Files  1 passed (1)            Tests  24 passed (24)                    Duration  243ms
server:  Test Files  12 passed | 2 skipped (14)   Tests  103 passed | 20 skipped (123)  Duration  5.59s
client:  Test Files  4 passed (4)            Tests  61 passed (61)                    Duration  6.06s
tools:   Test Files  1 passed (1)            Tests  3 passed (3)                     Duration  249ms
[testDb] TEST_DATABASE_URL is not set: DB-backed suites will be reported as Not Run (skipped), not passed.
```

Final run after adding the verification tests (`npm test`), per workspace:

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
```

Totals: 201 passed, 0 failed, 20 skipped (Not Run, DB), 5 expected failures. The "expected fail" tests use Vitest `it.fails`: each one asserts the behaviour the requirements demand and currently fails because of an open defect (VD-001, VD-003, VD-004 x2, VD-005). They are not passes. When a defect is fixed its test will turn red and `.fails` must then be removed.

Other commands:

```text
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
```

## 4. Integration Test Results
```text
DB-backed integration suites (server/test/integration/api.db.test.ts, repositories.db.test.ts):
  20 tests skipped: Not Run (no TEST_DATABASE_URL). Not passed, not failed.

Playwright E2E (e2e/tests: a11y, responsive, scope-guard, session, shopper-flow):
  Not Run (no TEST_DATABASE_URL, Chromium not installed). Would fail on rate limit regardless (CR-002 / VD-002).

DB-free HTTP integration through createApp with in-memory repositories (server/test/unit/api.memory.test.ts
and the new server/test/unit/verification.test.ts): included in the server totals above, 106 passed, 1 expected fail.
These do not replace the DB-backed suites.
```

## 5. Coverage
| Metric | Value | Target |
|---|---|---|
| Lines | Not Found (no coverage run was configured or executed in this stage) | Not Found (impl-plan sets no numeric target; NFR-008 requires component, API and one E2E test) |
| Tests per layer | shared 24, server 106 (+20 skipped), client 68, tools 3, E2E 0 run | n/a |

## 6. Output Document Quality Check
The "output document" of this feature is the running application's user-facing content (labels, messages, price format, empty and error states). It was checked by rendering every page in jsdom (client tests) and by static search of the source. It was not checked in a real browser.

| Check | Result | Notes |
|---|---|---|
| All required sections present | Partial / Fail | Login (username, masked password, Login button, "New user? Sign up"), Sign-up (5 fields), Home (header, search, categories, banner, grid) and Cart pages all exist. Wording deviates from the requirements: "Email" instead of "Email ID", "Sign up" button instead of "Submit", "Log in" button instead of "Login" (VD-004). |
| Price shown as INR with no decimals (FR-017 example "₹24,999") | Fail | Renders "₹18,999.00" (VD-003). |
| Missing data rendered as "Not Found" (never blank / invented) | Pass | Null rating shows "Not Found", null image shows the placeholder with "image Not Found" alt text, non-finite price shows "Not Found". Three sources in code (`formatInr.ts`, `messages.ts` x2), proven by tests in `components.test.tsx` and `app.test.tsx`. Empty category and empty cart show their messages. |
| Error messages are friendly (no stack, SQL or paths) | Partial | A first failure and a network loss show a generic message (new tests, Pass). After an earlier success, a later failure still displays "Added to cart" (VD-001, Fail). |
| No checkout, buy, order or payment wording | Pass | New tests scan the rendered Login, Sign-up, Home and Cart pages for checkout, buy now, place order, proceed to payment, payment: 0 hits. Source grep: 1 hit in a code comment only (`CartPage.tsx:9`, "no checkout ... control"). |
| No Amazon branding | Pass | 0 hits for "amazon" in `client/src`, `client/public`, `shared/src`, `server/src`; rendered Home text has 0 hits; brand is the placeholder "ShopEasy Demo". |
| No leftover template placeholders or blank text | Pass | None found in rendered pages or `client/index.html`. |
| No secrets or tokens | Pass | Secret grep (`ghp_`, `github_pat_`, `AKIA`, private key headers) over source, e2e, tools and `.env.example`: 0 hits. `tools/secret-scan.test.ts` passes. New tests show the password and session cookie value appear 0 times in response bodies and log lines. |
| Relative links / routes resolve | Pass (jsdom only) | Sign up / Log in / Continue Shopping / Cart links route correctly in client tests. Not checked in a browser. |
| Images have alt text | Pass | Every image on Home and Cart has an alt attribute (new test). |

## 7. Acceptance Criteria Verification
Evidence key: "client" = Vitest + Testing Library in jsdom (`client/test/*`); "api" = supertest over `createApp` with in-memory repositories (`server/test/unit/*`); "shared" = zod schema tests; "ver-c" / "ver-s" = the new `verification.test.tsx` / `verification.test.ts`. Rows marked "(DB-free)" are proven only against fakes; the matching DB-backed test exists but is Not Run.

| AC ID | Verified by (test / manual step) | Result |
|---|---|---|
| AC-001 | client app.test "redirects an unauthenticated visit to / to /login ... shows the login form". Content present; the button reads "Log in" not "Login" (VD-004) | Pass |
| AC-002 | client app.test routing and login; client-side router (no reload) at component level. E2E Not Run | Pass |
| AC-003 | client app.test "redirects to /login with 'Account created. Please log in.'"; api "signs up (201)" (DB-free). Button reads "Sign up" not "Submit" (VD-004) | Pass |
| AC-004 | client app.test duplicate email message; api "rejects a duplicate (409)" (DB-free); repositories.db Not Run | Pass |
| AC-005 | client app.test "shows 'This field is required' ... sends no request"; api "rejects empty login fields with 400" | Pass |
| AC-006 | client app.test "logs in and shows the home page with 'Hello, <First Name>'"; api login test | Pass |
| AC-007 | client app.test wrong credentials; api "same 401 for wrong password and unknown user" | Pass |
| AC-008 | client app.test category switch; api catalog category filter (DB-free) | Pass |
| AC-009 | client app.test "No products found in this category"; ver-c "empty product list shows the empty message"; api empty category | Pass |
| AC-010 | client app.test "Add to Cart updates the header count and shows a confirmation"; cartContext test sum of quantities. Confirmation can be stale (CR-007 untested, VD-001 for later failures) | Pass |
| AC-011 | api "adds, increments one line" (DB-free); atomic upsert is in the DB suite, Not Run | Pass |
| AC-012 | client app.test "lists lines with totals that match the header count"; api cart totals | Pass |
| AC-013 | client app.test "shows 'Your cart is empty' with a Continue Shopping link"; ver-s "empty cart GET returns an empty valid document" | Pass |
| AC-014 | api "isolates carts between users and persists across logout and login" (DB-free). Real PostgreSQL persistence Not Run | Pass |
| AC-015 | client app.test cart page scan; ver-c scans Login, Sign-up, Home and Cart for payment wording (0 hits); api unknown payment routes 404 | Pass |
| AC-016 | client app.test Logout; api "logout clears the cookie, deletes the session" | Pass |
| AC-017 | client app.test unauthenticated redirect; api "me: 401 without a session", catalog and cart "requires a session" | Pass |
| AC-018 | api "plain-text password appears 0 times in responses, stored data and logs" (in-memory fake). Inspection of the real `users` table (repositories.db) is Not Run | Not Run |
| AC-019 | client app.test and api same 401 for unknown user and wrong password | Pass |
| AC-020 | ver-c it.fails "Sign-up page shows an 'Email ID' field and a 'Submit' button": the page has "Email" and "Sign up". Five inputs exist but two labels differ from the AC | Fail |
| AC-021 | client app.test per-field messages and nothing sent; shared schemas test; api 400 on invalid sign-up | Pass |
| AC-022 | client app.test sign-up page link back to log in | Pass |
| AC-023 | client app.test "shows header elements ..." and "search box is display only" | Pass |
| AC-024 | client app.test category bar from the API; seed-data.test "exactly the 5 categories in the agreed order". DB read Not Run | Pass |
| AC-025 | client app.test "switching category ... click All" | Pass |
| AC-026 | components.test pins "₹18,999.00"; ver-c it.fails expects "₹24,999". Image, name, rating and button are present; price format deviates (VD-003) | Fail |
| AC-027 | client app.test banner shown on Home | Pass |
| AC-028 | seed-data.test "at least 5 complete products per category". Seeded rows in a real database Not Run | Pass |
| AC-029 | client components CartLine, app.test "+ and - change quantity and Remove deletes the line", cartContext, api validation 0 and 100 rejected | Pass |
| AC-030 | client app.test cart page Continue Shopping | Pass |
| AC-031 | ver-c 0 "amazon" hits in rendered Home; source grep 0 hits; seed-data.test "no real manufacturer or marketplace names" | Pass |
| AC-032 | api "an expired session returns 401 ... expiry is fixed, not sliding" (DB-free); client app.test session expiry message. Session store DB test Not Run | Pass |
| AC-033 | api "400 with field messages for invalid sign-up and never writes", "SQL-injection style input is treated as data"; ver-s null and wrong-type payload gives 400 and no account. (Related cart gap: VD-005) | Pass |
| AC-034 | api "isolates carts between users" (DB-free); api.db suite Not Run | Pass |
| AC-035 | ver-c first failure shows a generic message with no SQL or path text (Pass); ver-c it.fails CR-001 repro: after one successful add, a later failed add still shows "Added to cart" and no error (VD-001) | Fail |
| AC-036 | client components "Not Found for a null rating", "placeholder ... image Not Found alt text"; app.test and api mappers | Pass |

AC totals: 36 ACs. **Pass 32** (all with the evidence limits stated above: none was run against a real database or browser), **Fail 3** (AC-020, AC-026, AC-035), **Not Run 1** (AC-018 real database inspection).

## 8. Defects
Severity follows the code-review rubric. VD ids map to the open code-review findings that were re-confirmed here; none of them were fixed.

| ID | Severity | Description | Status |
|---|---|---|---|
| VD-001 | Major | (CR-001) `client/src/pages/HomePage.tsx:41-46`: the success toast has priority over `cartError` and is never cleared, so after one successful Add to Cart any later failure keeps showing "Added to cart". Reproduced by the ver-c it.fails test. Fails AC-035 and NFR-009. | Open |
| VD-002 | Major | (CR-002) The Playwright suite makes 24 sign-ups from one IP against a 10 per hour sign-up limit that the spawned server cannot override, so the E2E flow (NFR-008) cannot pass. Not executed here (no database, no browser); confirmed by reading `e2e/playwright.config.ts` and the config rate limits. NFR-008 is unverified. | Open |
| VD-003 | Minor | (CR-003) `client/src/lib/formatInr.ts` renders "₹18,999.00" instead of "₹24,999" style (architecture and FR-017 example). Fails AC-026. | Open |
| VD-004 | Minor | (CR-004) Labels differ from approved wording: "Email" vs "Email ID", "Sign up" button vs "Submit", "Log in" button vs "Login". Fails AC-020. | Open |
| VD-005 | Minor | (CR-005) `addToCartSchema.productId` has no int4 upper bound, so a huge id reaches PostgreSQL and becomes a 500 instead of a 400. Reproduced by the ver-s it.fails test (an in-memory fake returns 404, not 400, so the validation gap is confirmed). The real 500 needs the DB. | Open |
| VD-006 | Minor | (CR-009) `npm run lint` exits 1: `prettier --check` fails on the committed `client/.vitest/json/output.json` and `server/.vitest/json/output.json`. The client file also records a stale failing run. | Open |
| VD-007 | Minor | Environment gap, not a code defect: 20 DB tests, the E2E suite, NFR-005, NFR-006 and the NFR-007 automated scan are Not Run, so no AC has real-database or real-browser evidence. Needs `TEST_DATABASE_URL` and `npx playwright install chromium`, then a re-run. | Open |

Open code-review findings not re-tested here: CR-006, CR-007, CR-008, CR-010 (Minor) and CR-011 to CR-018 (Nit). They are still open as reported in code-review.md; CR-007 (out-of-order add confirmations) and CR-008 (non-transactional cart totals) could affect FR-024 and FR-029 under concurrency and need a DB or a purpose-built test.

## 9. Verdict
**Not ready** for PR. Two Major defects are open (VD-001 stale "Added to cart" toast masking failures, AC-035 / NFR-009; VD-002 E2E suite cannot pass, NFR-008), which blocks a Ready for PR verdict under the stage rule. In addition, three Must acceptance criteria fail (AC-020 labels, AC-026 price format, AC-035 error message), AC-018 is Not Run, and 20 DB tests, the E2E suite and the NFR-005/006/007 checks are Not Run because no database credentials or browser are available. What does hold: 201 unit and DB-free integration tests pass with 0 failures, the build succeeds, `npm audit` reports 0 vulnerabilities, and the app shows no checkout or payment wording, no Amazon branding, and uses "Not Found" for missing rating and image. Recommended next step: fix VD-001 to VD-006, set `TEST_DATABASE_URL` for a test database, install Chromium, then re-run verification.
