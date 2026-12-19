---
artifact: "architecture.md"
feature_id: "EPMEDUAI-2671"
stage: 2
stage_id: "architecture"
stage_name: "Architecture"
generated_by: "solution-architect"
status: "Approved"
iteration: 2
created_at: "2026-12-19T13:57:54Z"
updated_at: "2026-12-19T14:21:57Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T14:21:57Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T13:57:54Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T14:03:01Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "solution-architect"
    notes: "npm-workspaces monorepo (shared/server/client), Express 5 + pg + Vite React; opaque-token httpOnly session in PG, fixed 1h; scrypt; 7 ADRs; full FR/NFR traceability"
  - at: "2026-12-19T14:03:58Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
  - at: "2026-12-19T14:09:51Z"
    iteration: 2
    event: "reopened as iteration 2"
    status: "Draft"
    actor: "orchestrator"
    notes: "Design review DR-001..DR-017, DR-021 (High: DR-001 rate limiting, DR-002 pg pool errors/timeouts, DR-003 scrypt maxmem) (previous version saved to docs/sdlc/EPMEDUAI-2671/02-architecture/history/architecture.v1.md)"
  - at: "2026-12-19T14:15:22Z"
    iteration: 2
    event: "submitted for human review (iteration 2)"
    status: "Draft"
    actor: "solution-architect"
    notes: "Iteration 2: applied design review DR-001..DR-017, DR-021 (rate limiting, pg pool resilience, scrypt maxmem, client auth/cart fixes, test-DB guard); ADR-008 added"
  - at: "2026-12-19T14:21:57Z"
    iteration: 2
    event: "approved (iteration 2)"
    status: "Approved"
    actor: "Venkatesh S (human)"
---
# Architecture

> Stage 2 · Produced by `solution-architect` · Input: approved requirements.md · Iteration 2 applies the changes required by [design-review.md](../03-design-review/design-review.md) iteration 1 (section 6).

**Revision log, iteration 2.** Only the changes the review agreed on are applied. Each changed section cites its finding (DR) and decision (DD) ids.

| Finding | Change applied | Sections changed |
|---|---|---|
| DR-001 (High) / DD-001, DD-014 | Added `express-rate-limit` on login (10 failed attempts per 15 min per IP) and sign-up (10 per hour per IP), mounted before `validate` and hashing. Added the 429 `RATE_LIMITED` code and message, the `TRUST_PROXY` env var, a §10 row and an ADR-008 for the in-memory store. Risk row 1 is now mitigated | §2, §4, §5, §6a, §7, §8.2, §8.3, §9, §10, §11, §12 |
| DR-002 (High) / DD-008, DD-015 | Pool config: `connectionTimeoutMillis` 3000, `statement_timeout` 5000, `idleTimeoutMillis` 30000, `max` 10, and `pool.on('error')` that logs and does not exit. Connectivity errors map to 503, `/api/health` runs `SELECT 1` on the same pool, and a failing-pool integration test was added | §2, §5, §6b, §8.3, §10, ADR-004 |
| DR-003 (High) / DD-007 | Explicit scrypt `maxmem` of 128 MiB, plus a unit test that uses the production parameters | §7, §9, ADR-005 |
| DR-004 | The `HttpClient` redirect fires only on `UNAUTHENTICATED`, and never for the login call or the initial `/api/auth/me` probe | §5, §6 F3, §10 |
| DR-005 / DD-011 | `CartContext` serialises mutations per line, applies only the latest response and reconciles with one `GET /api/cart` afterwards. Add to Cart is disabled while its request is in flight | §5, §6 steps 5 and 6 |
| DR-006 / DD-010 | `bigint` line totals, `COALESCE(SUM(...), 0)`, explicit `Number()` conversion in mappers, `rating` mapped to `number or null`, and mapper tests | §8.3, §8.5, ADR-006 |
| DR-007 / DD-016 | Added `products.slug UNIQUE`. The seed upserts on slugs and holds 5 categories with at least 5 complete products each. Test fixtures are now separate from the seed | §5, §8.1, §8.5, §13 |
| DR-008 / DD-004, DD-005 | Tests use `TEST_DATABASE_URL` with a `_test` name guard, global migrate and fixtures, and truncation between runs. Added the `expireSession` helper and a no-sliding assertion. No production TTL override | §7, §8.1, §8.2 |
| DR-009 / DD-009 | SPA serving is decoupled from `NODE_ENV` (`SERVE_CLIENT`, default `auto`). The E2E `webServer` sets `APP_ORIGIN` to its `baseURL` | §5, §8.1, §8.2, §8.6, §10 |
| DR-010 / DD-017 | Added a dependency-free secret-scan test and a `DATABASE_URL` log-scan assertion, both mapped to NFR-004 | §8.1, §9, §13 |
| DR-011 / DD-012 | All packages ESM. `tsc -b` project references, `shared` exports `dist`, build order shared, server, client. TS dev runner pinned at impl-plan, production runs compiled JS, one hoisted zod | §7, ADR-001 |
| DR-012 / DD-005 | "Your session has expired. Please log in again." message, and a return to the requested route after login | §5, §6 F3, §10 |
| DR-013 / DD-009 | `sameOrigin` checks `Origin` on every non-GET/HEAD request and rejects a missing `Origin`. JSON content type is required only when a body is present | §5, §8.3, §9 |
| DR-014 / DD-012 | Malformed JSON returns 400, a body over 10 kb returns 413 `PAYLOAD_TOO_LARGE`. Express 5 `/{*splat}` fallback and read-only `req.query` (`req.valid` is used instead) | §5, §8.3, §10 |
| DR-015 / DD-002 | Conditional upsert enforces the cap. `MAX_LINE_QUANTITY = 99` is defined once in `shared`, with the CHECK as a backstop | §6b, §8.3, §8.5, §10, ADR-007 |
| DR-016 / DD-017 | pg errors are logged as `code`, `constraint` and `table` only. Auth events are logged. Per-request id via `pino-http` plus an `X-Request-Id` header | §5, §7, §9 |
| DR-017 / DD-006, DD-013 | Index on `sessions(expires_at)`. Any session presented at login is deleted. Logout revokes the current session only | §6a, §8.5, §9, ADR-002 |
| DR-021 / DD-003 | Generic working brand name pending the human, original SVG assets only, fictional product names | §9, §11 |
| DR-018, DR-019, DR-020 | Not applied here: implementation notes carried to impl-plan, as the review specifies | — |

## 1. Overview
The application is a classic three-tier web system: a **React + TypeScript single-page application** (client-side routing, no full page reloads), a **Node.js + Express + TypeScript REST API** under `/api`, and a **PostgreSQL** database holding users, sessions, categories, products and per-user carts (constraints C-1 to C-3). It runs as **one origin**: Express serves the built SPA (whenever `client/dist` exists, DR-009) and the API from the same host, and in development the Vite dev server proxies `/api` to Express. Same-origin means no CORS, and the session can be a strict `httpOnly` cookie. Authentication uses an **opaque random session token** in a `SameSite=Strict`, `httpOnly` cookie. The server stores only a SHA-256 hash of the token, with a fixed `expires_at = login time + 1 hour` that is never extended (FR-035, NFR-003). Logout deletes the row, so revocation is immediate (FR-021). The unauthenticated auth endpoints are rate-limited per client IP before any password hashing runs (DR-001). The database pool has bounded timeouts, so an outage becomes a fast 503 instead of a hang or a crash (DR-002). Validation rules sit in one **shared** ESM workspace package (zod schemas, built with `tsc -b`) used by both the client and the server, so the two sides cannot drift apart (NFR-002, DR-011). The key trade-off: a server-side session lookup on each request costs one indexed query but gives real revocation and needs no signing secret, which we prefer over stateless JWTs.

The application lives in its own folder `../application` (applicationDir), which is greenfield: no code exists there yet.

## 2. Architectural Drivers
| Driver | Source (Req ID) | Architectural response |
|---|---|---|
| Passwords never stored or exposed in plain text | NFR-001, AC-018 | `PasswordHasher` uses Node built-in `crypto.scrypt` with a per-user random salt and an explicit `maxmem` (DR-003). Only the encoded hash is persisted. The logger redacts `password`, `confirmPassword`, `cookie` and `set-cookie`, and DTO mappers never include `password_hash` |
| No SQL injection, validation on both sides | NFR-002, AC-033 | All SQL goes through `pg` parameterised queries in repository modules (no string concatenation). The same zod schemas from `shared/` run in client forms and in the server `validate` middleware, so a request that bypasses the client gets a 400 and creates 0 records |
| Fixed 1-hour session, own-cart-only access | NFR-003, FR-035, AC-032, AC-034 | Opaque session token in an `httpOnly` cookie. The `sessions.expires_at` value is set once at login and never updated. `requireAuth` resolves the `userId` from the session. Cart endpoints never accept a user id, and every cart query is scoped `WHERE user_id = $sessionUserId` |
| No unthrottled password guessing or hashing DoS (DR-001) | NFR-003, NFR-009 | `express-rate-limit` on `POST /api/auth/login` and `POST /api/auth/signup`, mounted before `validate` and scrypt. Over the limit, 429 `RATE_LIMITED` with a friendly message (DD-001) |
| A database outage gives a fast, friendly failure, not a crash or a hang (DR-002) | NFR-009, AC-035 | The pool has a connect timeout, a statement timeout and an `error` listener. Connectivity errors map to 503 `SERVICE_UNAVAILABLE` (DD-008) |
| Secrets only from environment variables | NFR-004 | `Config` reads env var **names** (`DATABASE_URL`, …) and validates them at startup. A committed `.env.example` lists names with fake placeholders, `.env` is git-ignored, and no signing secret is needed (opaque tokens). A secret-scan test guards committed files (DR-010) |
| Home page in 3 s with 100 products, Add to Cart in 1 s | NFR-005 | One indexed query per page (`products.category_id` index). There is no pagination at this size. Add to Cart is one atomic conditional upsert plus one summary query. Images use `loading="lazy"` with fixed dimensions. A 100-product test fixture is used for timing (DR-007) |
| Responsive at 360 px and 1280 px | NFR-006 | CSS Modules with a CSS Grid `repeat(auto-fill, minmax(…))` product grid, a header that wraps, and a category bar that scrolls inside its own container (no page-level horizontal scroll) |
| Accessibility: labels, keyboard, alt text, 0 critical/serious violations | NFR-007 | Semantic HTML (`form`, `label`, `button`, `nav`, `main`), `aria-live` regions for toasts and errors, alt text on every image (including the placeholder), and Playwright + axe scans in CI |
| Unit tests and one E2E flow | NFR-008 | Vitest for shared, server and client. Supertest drives the API against a real, guarded PostgreSQL test database (DR-008). Playwright runs the sign-up, login, add to cart and cart page E2E flow |
| Friendly errors, no technical details shown | NFR-009, AC-035 | A central Express `errorHandler` maps every error to `{ error: { code, message } }` with fixed user-facing text. The client `HttpClient` maps network errors, timeouts and 5xx responses to one generic message. Pages keep their last good state |
| Missing rating or image shows "Not Found" or a placeholder | NFR-010, AC-036 | `products.rating` and `products.image_url` are nullable. `ProductCard` renders "Not Found" for a null rating and `placeholder.svg` (with alt text) for a null URL or an image load error |
| No checkout or payment anywhere, own branding only | FR-033, FR-034, AC-015, AC-031 | There is no checkout route, component or endpoint, and an E2E scope-guard test checks this. All assets are original SVG illustrations in `client/public/images/`. The brand name is one constant (DR-021, DD-003) |
| Email is the username, compared case-insensitively | FR-007, FR-010, A-9 | The shared schema trims and lowercases the email. The `users.email` column has a unique constraint on the normalised value, and a race on sign-up is caught as PostgreSQL error `23505` and mapped to 409 |

## 3. Context Diagram
```mermaid
flowchart LR
  shopper(["Shopper (browser, desktop or mobile)"]) -->|"HTTPS: pages and JSON API"| system["E-Commerce Web Application (SPA + REST API)"]
  system -->|"SQL over TCP, parameterised"| db[("PostgreSQL")]
  operator(["Developer / operator"]) -->|"sets environment variables, runs migrate and seed"| system
  env[["Environment variables (DATABASE_URL, PORT, NODE_ENV, APP_ORIGIN, LOG_LEVEL, TRUST_PROXY, SERVE_CLIENT)"]] -.->|"read at startup"| system
```
There are no external third-party systems. There is no payment gateway (out of scope), no email service and no CDN. Product images are static files served by the application itself.

## 4. Component Diagram
The rate limiter (DR-001), request id (DR-016) and pool settings (DR-002) were added in iteration 2.
```mermaid
flowchart TB
  subgraph app["E-Commerce Web Application (../application)"]
    subgraph client["client: React + TypeScript SPA"]
      Router["AppRouter and ProtectedRoute"]
      Pages["Pages: Login, Signup, Home, Cart"]
      UI["UI components: Header, CategoryBar, Banner, ProductCard, CartLine, Toast"]
      AuthCtx["AuthContext (current user)"]
      CartCtx["CartContext (cart summary, per-line serialisation)"]
      Http["HttpClient (fetch wrapper)"]
    end
    subgraph shared["shared: validation and contracts (ESM, tsc -b)"]
      Schemas["zod schemas, DTO types, error codes, messages, MAX_LINE_QUANTITY"]
    end
    subgraph server["server: Node.js + Express + TypeScript"]
      MW["Middleware: helmet, requestId (pino-http), json limit, sameOrigin"]
      RL["authRateLimiter (express-rate-limit)"]
      Val["validate"]
      ReqAuth["requireAuth"]
      AuthR["Auth routes and AuthService"]
      CatR["Catalog routes"]
      CartR["Cart routes and CartService"]
      Hasher["PasswordHasher (crypto.scrypt, maxmem)"]
      Repos["Repositories: User, Session, Catalog, Cart"]
      Pool["DbPool (timeouts, error listener)"]
      ErrH["errorHandler"]
      Log["Logger (pino, redaction)"]
      Cfg["Config (env validation)"]
      Static["Static SPA host (SERVE_CLIENT)"]
    end
  end
  db[("PostgreSQL")]

  Router --> Pages
  Pages --> UI
  Pages --> AuthCtx
  Pages --> CartCtx
  AuthCtx --> Http
  CartCtx --> Http
  Pages --> Schemas
  Http -->|"/api JSON, cookie sid"| MW
  MW --> RL
  RL --> Val
  MW --> ReqAuth
  ReqAuth --> Val
  Val --> Schemas
  Val --> AuthR
  Val --> CatR
  Val --> CartR
  AuthR --> Hasher
  AuthR --> Repos
  CatR --> Repos
  CartR --> Repos
  ReqAuth --> Repos
  Repos --> Pool
  Pool --> db
  AuthR --> ErrH
  CatR --> ErrH
  CartR --> ErrH
  ErrH --> Log
  Pool --> Log
  Cfg --> Pool
  Cfg --> RL
  Cfg --> Static
```

## 5. Components & Responsibilities
| Component | Responsibility (single) | Inputs | Outputs | Depends on |
|---|---|---|---|---|
| **client/** `AppRouter` + `ProtectedRoute` | Map URLs (`/login`, `/signup`, `/`, `/cart`) to pages, redirect visitors without a session to `/login` with `state.from` set to the requested path, and after login return to `state.from` (internal paths only, otherwise `/`) (DR-012) | URL, AuthContext state | rendered page or redirect | React Router, AuthContext |
| `LoginPage` | Collect and client-validate the email (shown as "Username") and password, submit the login, and show the session-expired info message when routed with that reason (DR-012) | user input, route state | login call, field errors, "Invalid username or password", "Too many attempts…" | `loginSchema`, AuthContext |
| `SignupPage` | Collect and client-validate the five sign-up fields, then submit | user input | sign-up call, per-field errors, redirect to `/login` with success message | `signupSchema`, HttpClient |
| `HomePage` | Load categories and the products of the selected category (default "All") and lay out the banner and grid | category selection | product grid, "No products found in this category", error banner | HttpClient, CategoryBar, ProductGrid |
| `CartPage` | Show the cart lines and totals, and send quantity changes and removals | CartContext | lines, totals, "Your cart is empty", Continue Shopping link | CartContext, CartLine |
| `Header` | Show the brand, the display-only search, "Hello, <First Name>", the cart icon with count, and Logout | AuthContext, CartContext | navigation, logout call | AuthContext, CartContext |
| `CategoryBar` | Render "All" plus the database categories as keyboard-accessible buttons | categories[] | selected slug | — |
| `ProductCard` | Render one product (image or placeholder, name, INR price, rating or "Not Found", Add to Cart). Add to Cart is disabled while that product's request is in flight (DR-005) | ProductDto, in-flight flag | add-to-cart event | `formatInr` |
| `CartLine` | Render one cart line with + / − (− disabled at 1, + disabled at `MAX_LINE_QUANTITY`) and Remove. All three are disabled while that line's request is in flight (DR-005, DR-015) | CartLineDto, in-flight flag | quantity or remove events | `formatInr`, `MAX_LINE_QUANTITY` |
| `Toast` / `ErrorBanner` | Announce short confirmations and friendly errors in an `aria-live` region | message | visible and announced text | — |
| `AuthContext` | Hold the current user (`firstName`) and expose `login`, `logout` and `refresh` (`GET /api/auth/me`) | API responses | user or null | HttpClient |
| `CartContext` | Hold the server cart summary and apply mutations safely (DR-005, DD-011). Each product line has at most one mutation in flight, and further clicks on that line are blocked until it settles. A global, increasing sequence number is attached to each mutation, and a `CartDto` response is applied only if its number is the highest issued so far. When the last in-flight mutation settles and any earlier response was discarded, it reconciles with one `GET /api/cart` | API responses | cart state, header count, per-line in-flight flags | HttpClient |
| `HttpClient` | Send JSON requests with credentials (`Content-Type: application/json` whenever there is a body), apply a 10 s timeout and map errors to `ApiError`. The redirect to `/login` fires **only** when `code === UNAUTHENTICATED`, and only on calls not marked `{ authRedirect: false }`. The login call and the initial `/api/auth/me` probe are marked that way, so `INVALID_CREDENTIALS` reaches `LoginPage` as an `ApiError` (DR-004). If a user was signed in, the redirect carries the reason `session-expired` (DR-012). A 429 surfaces the `RATE_LIMITED` message, not the generic one (DR-001) | method, path, body, options | typed data or `ApiError` | `fetch`, AbortController |
| `formatInr` | Format integer paise as INR with no decimals (`₹24,999`) | number | string | `Intl.NumberFormat('en-IN')` |
| **shared/** `schemas` | Single definition of the validation rules: sign-up, login, add-to-cart, quantity (1 to `MAX_LINE_QUANTITY`), category slug, product id | unknown input | parsed value or field errors | zod |
| `contracts` | DTO types, the `ErrorCode` enum, user-facing message constants and `MAX_LINE_QUANTITY = 99` (DR-015, DD-002) | — | types and constants | — |
| **server/** `Config` | Read and validate env vars at startup and fail fast, naming the missing variable without printing its value. Also holds the rate-limit defaults (overridable through `createApp(deps)` in tests) and the pool timeouts | `process.env` | typed config | zod |
| `Logger` | Structured JSON logs with redaction of secret-bearing fields and personal data (DR-016) | log events | stdout lines | pino |
| `requestId` middleware | Give each request a server-generated UUID, attach it to every log line and return it as `X-Request-Id`. Client-supplied ids are ignored (DR-016) | request | `req.id`, response header | pino-http, `crypto.randomUUID` |
| `sameOrigin` middleware | On every non-GET/HEAD request, reject a missing `Origin` or one that differs from `APP_ORIGIN`. On requests that carry a body (POST, PATCH), require `Content-Type: application/json`. Either failure returns 403 `FORBIDDEN_ORIGIN` (DR-013, DD-009) | request headers | next() or 403 | Config |
| `authRateLimiter` middleware | Throttle `POST /api/auth/login` (10 per 15 minutes per client IP, successful requests not counted) and `POST /api/auth/signup` (10 per hour per client IP). Runs before `validate` and hashing. Over the limit it returns 429 `RATE_LIMITED` with `RateLimit` and `Retry-After` headers and logs `auth.rate_limited`. Uses an in-memory store, which is valid for a single instance (ADR-008) (DR-001, DD-001) | request IP (respecting `TRUST_PROXY`) | next() or 429 | express-rate-limit, Config |
| `validate` middleware | Parse the body, params and query with a shared schema, put the result on `req.valid` (never written back to `req.query`, which is a read-only getter in Express 5) and return 400 with per-field errors on failure (DR-014, DD-012) | request, schema | `req.valid` or 400 | shared schemas |
| `requireAuth` middleware | Resolve the `sid` cookie to a live session (`expires_at > now()`) and attach `userId`, otherwise 401 `UNAUTHENTICATED` and clear the cookie | cookie | `req.userId` or 401 | SessionRepository |
| `AuthService` | Sign up (normalise, duplicate check, hash, insert). Log in (verify, delete any session presented in the request, create a session) (DR-017, DD-013). Log out (delete the current session only). Return the current user. Logs `auth.login.success` (userId), `auth.login.failure` (no identifier) and `auth.logout` (DR-016) | validated DTOs, presented `sid` | user DTO, session token | UserRepository, SessionRepository, PasswordHasher, Logger |
| `PasswordHasher` | Hash and verify passwords with scrypt (N=2^16, r=8, p=2, `maxmem` 128 MiB), a per-user salt and a constant-time compare (DR-003, DD-007) | password, stored hash | hash string, boolean | `node:crypto` |
| `Catalog routes` | Serve categories and products (optionally filtered by category slug) | slug | CategoryDto[], ProductDto[] | CatalogRepository |
| `CartService` | Add 1 with the conditional upsert (no row returned means 409 `QUANTITY_LIMIT`, DR-015), set a quantity (1 to `MAX_LINE_QUANTITY`), remove a line, and build the cart summary, all for the session user only | userId, productId, quantity | CartDto | CartRepository |
| `UserRepository` | SQL for `users` | parameters | rows | DbPool |
| `SessionRepository` | SQL for `sessions` (create with fixed expiry, find live by token hash, delete by token hash, purge expired using the `expires_at` index) | token hash, userId | rows | DbPool |
| `CatalogRepository` | SQL for `categories` and `products`, with mappers that convert `rating` (`numeric`, returned as a string) to `number or null` (DR-006) | slug or id | DTO rows | DbPool |
| `CartRepository` | SQL for `cart_items`, always with a `user_id` predicate. Line totals are `price_minor::bigint * quantity`, totals use `COALESCE(SUM(...), 0)`, and mappers convert `bigint` strings with `Number(...)` (DR-006, DD-010) | userId, productId, quantity | DTO rows | DbPool |
| `DbPool` | One `pg.Pool` built from `DATABASE_URL` with `max` 10, `connectionTimeoutMillis` 3000, `idleTimeoutMillis` 30000 and `statement_timeout` 5000, plus a `pool.on('error')` listener that logs a redacted event and **does not exit** (DR-002, DD-008) | Config | pooled connections | pg, Logger |
| `errorHandler` | Map `AppError`, validation errors, body-parser errors (`entity.parse.failed` to 400, `entity.too.large` to 413), PostgreSQL errors and unknown errors to the HTTP status and the safe `{ error: { code, message, fields? } }`. Connectivity errors (`ECONNREFUSED`, `ETIMEDOUT`, pool acquire timeout, SQLSTATE class `08`, `57P01`, `57014`) map to 503 `SERVICE_UNAVAILABLE` (DR-002). Logs server-side with the request id. pg errors are logged as `code`, `constraint` and `table` only, never `detail` or parameters (DR-014, DR-016) | error | JSON response | Logger |
| `Static SPA host` | Serve `client/dist` and fall back to `index.html` for non-`/api` GET routes via the Express 5 path `/{*splat}`. `SERVE_CLIENT` is `auto` by default (serve when `client/dist/index.html` exists), `true` (required, startup aborts if missing) or `false`. Independent of `NODE_ENV` (DR-009, DR-014) | request | static file | Config |
| `migrate` script | Apply the ordered SQL files in `server/src/db/migrations/` once each, tracked in `schema_migrations` | SQL files | schema | DbPool |
| `seed` script | Idempotently upsert exactly the 5 categories (on `categories.slug`) and at least 5 **complete** products each (on `products.slug`). Contains no test-only rows (DR-007, DD-016) | `seed-data.ts` | rows | DbPool |
| **tests** `fixtures` | Test-only data shared by the integration and E2E global setup: a product with a null rating, one with a null image URL, one whose image file is missing, an empty sixth category, and a 100-product dataset for the NFR-005 timing checks (DR-007) | — | rows in the test database | `TEST_DATABASE_URL` |
| `testDb` helper | Refuse to run unless the `TEST_DATABASE_URL` database name ends in `_test`. Run migrations, load fixtures, truncate between suites, and provide `expireSession(tokenHashOrUserId)`, which sets `expires_at` in the past (DR-008, DD-004) | `TEST_DATABASE_URL` | prepared database | pg |
| `secret-scan` test | Scan the git-tracked files for credential patterns: connection strings with credentials that do not start with `example-`, `PRIVATE KEY` blocks, and literal `password=` / `token=` assignments. `.env.example` may hold only `example-` placeholders (DR-010, DD-017) | `git ls-files` output (run through `execFile`, no shell) | pass, or the list of offending file:line entries | Vitest, `node:child_process` |

## 6. Data Flow
**6a. Login and Home page load** (rate-limit branch DR-001 and session replacement DR-017 added in iteration 2)
```mermaid
sequenceDiagram
  actor U as Shopper
  participant C as SPA (LoginPage, AuthContext)
  participant A as Express API
  participant S as AuthService
  participant DB as PostgreSQL
  U->>C: enter Username and Password, click Login
  alt a field is empty or invalid
    C-->>U: "This field is required" next to the field, no request sent
  else client validation passes
    C->>A: POST /api/auth/login with email and password
    A->>A: sameOrigin check, then authRateLimiter
    alt more than 10 failed attempts from this IP in 15 minutes
      A-->>C: 429 RATE_LIMITED with Retry-After, no hashing performed
      C-->>U: "Too many attempts. Please wait a few minutes and try again."
    else within the limit
      A->>A: validate with loginSchema
      A->>S: login(email, password, presented sid if any)
      S->>DB: SELECT id, first_name, password_hash FROM users WHERE email = $1
      alt user found and password verifies
        S->>DB: DELETE presented session, then INSERT INTO sessions (token_hash, user_id, expires_at = now + 1 hour)
        S-->>A: firstName and raw token
        A-->>C: 200 with firstName, Set-Cookie sid (HttpOnly, SameSite=Strict, Max-Age 3600)
        C->>A: GET /api/categories, GET /api/products, GET /api/cart
        A->>DB: requireAuth session lookup, then catalog and cart queries
        DB-->>A: rows
        A-->>C: categories, products, cart summary
        C-->>U: Home page (or the return-to route) with "Hello, First Name" and the header cart count
      else unknown email or wrong password
        S->>S: verify against a dummy hash to equalise timing
        S-->>A: InvalidCredentials
        A-->>C: 401 INVALID_CREDENTIALS
        C-->>U: "Invalid username or password" (no redirect, DR-004)
      end
    end
  end
```

**6b. Add to Cart, including the quantity cap, session expiry and API failure** (conditional upsert DR-015 and pool timeouts DR-002 added in iteration 2)
```mermaid
sequenceDiagram
  actor U as Shopper
  participant C as SPA (ProductCard, CartContext, HttpClient)
  participant A as Express API (requireAuth)
  participant K as CartService
  participant DB as PostgreSQL
  U->>C: click Add to Cart on a product
  C->>C: disable this Add to Cart button, assign sequence number
  C->>A: POST /api/cart/items with productId, cookie sid
  A->>DB: SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at after now
  alt session live
    A->>K: addOne(userId, productId)
    K->>DB: INSERT INTO cart_items ... ON CONFLICT DO UPDATE SET quantity = quantity + 1 WHERE quantity below MAX_LINE_QUANTITY RETURNING quantity
    alt row returned
      K->>DB: SELECT cart lines with bigint line totals and COALESCE sums WHERE user_id = $1
      K-->>A: CartDto with totalQuantity
      A-->>C: 200 CartDto
      C-->>U: toast "Added to cart", header count updated without reload, button re-enabled
    else no row returned, line already at MAX_LINE_QUANTITY
      A-->>C: 409 QUANTITY_LIMIT
      C-->>U: "Maximum quantity reached for this product"
    else foreign key violation, product id unknown
      A-->>C: 404 PRODUCT_NOT_FOUND
      C-->>U: friendly error, page stays usable
    end
  else no session or expired after 1 hour
    A-->>C: 401 UNAUTHENTICATED and cookie cleared
    C->>C: clear AuthContext and CartContext
    C-->>U: Login page with "Your session has expired. Please log in again.", item not added
  else database unreachable, pool acquire over 3 s or statement over 5 s
    A-->>C: 503 SERVICE_UNAVAILABLE with a generic message only
    C-->>U: "Something went wrong. Please try again.", page stays usable
  end
```

**Narrative: main flows**
1. **Sign-up.** `SignupPage` validates with `signupSchema` (all fields required, email format, password at least 8 characters with a letter and a number, confirm matches). It sends `POST /api/auth/signup`. The server passes `sameOrigin` and the sign-up rate limiter (DR-001), re-validates, normalises the email (trim, lowercase), hashes the password and inserts the user. It returns 201, and the client navigates to `/login` and shows "Account created. Please log in." (FR-008 to FR-011). No session is created (A-13).
2. **Login.** See 6a. On success, `AuthContext` stores `firstName`, `CartContext` loads `GET /api/cart`, and the router opens `state.from` or `/` (FR-005, FR-013, DR-012).
3. **App start or deep link.** `AuthContext.refresh()` calls `GET /api/auth/me` with `{ authRedirect: false }` (DR-004). A 200 renders the protected route. A 401 makes `ProtectedRoute` redirect to `/login` with `state.from` and no expiry message, because there was no prior session (FR-001, FR-022).
4. **Browse.** `HomePage` loads `GET /api/categories` and `GET /api/products` ("All" by default, A-11). Clicking a category calls `GET /api/products?category=<slug>` and re-renders the grid with no full page reload. An empty list shows "No products found in this category" (FR-015 to FR-020).
5. **Add to Cart.** See 6b. The server is the single source of truth for quantities and totals, and every mutation returns the full `CartDto`, so the header count and the Cart page always agree (FR-023 to FR-025, FR-029). The button is disabled while its request is in flight, so a double-click adds 1 unit, not 2 (DR-005).
6. **Cart page.** `CartPage` renders from `CartContext`. + / − calls `PATCH /api/cart/items/:productId` with the new absolute quantity. Because that line's controls are disabled until the previous request settles, two fast clicks cannot compute the same target, and stale responses are discarded by sequence number (DR-005, DD-011). The − button is disabled at 1 and + at `MAX_LINE_QUANTITY`, and the server enforces 1 to 99. Remove calls `DELETE /api/cart/items/:productId` (FR-027 to FR-032).
7. **Logout.** `POST /api/auth/logout` deletes the current session row only (DD-013) and clears the cookie. The client clears both contexts and navigates to `/login` with no expiry message. Any later protected call returns 401 (FR-021).

**Narrative: main failure flows**
- F1. Invalid credentials: the server returns 401 `INVALID_CREDENTIALS` with the same message and timing for an unknown email and a wrong password. The `HttpClient` does not redirect on this code (FR-006, AC-019, DR-004).
- F2. Duplicate email: the server returns 409 `EMAIL_EXISTS`, including when two sign-ups race (unique violation `23505`). The log line holds only `code`, `constraint` and `table`, with no email (FR-010, DR-016).
- F3. Session expired or missing on a protected call: the server returns 401 `UNAUTHENTICATED`. `HttpClient` redirects only for this code, clears the contexts, and routes to `/login` with `state.from`. If a user was signed in, it shows "Your session has expired. Please log in again." The action is not performed (FR-035, AC-032, DR-004, DR-012, DD-005).
- F4. API, network or database failure: `ErrorBanner` or `Toast` shows a generic message and the page keeps its current state. The server returns 503 within about 3 to 5 s on a database outage instead of hanging (NFR-009, AC-035, DR-002).
- F5. Bypassed client validation, malformed JSON or an oversized body: 400 `VALIDATION_ERROR` or 413 `PAYLOAD_TOO_LARGE`, and nothing is written (NFR-002, AC-033, DR-014).
- F6. Too many login or sign-up attempts: 429 `RATE_LIMITED` with `Retry-After`, and the friendly "Too many attempts…" message (DR-001).

## 7. Technology Choices
The application folder is greenfield, so there is no existing stack to reuse beyond the confirmed constraints C-1 to C-3. Exact versions are pinned during impl-plan to the then-current maintained releases (secure-coding rule).

| Concern | Choice | Alternatives considered | Rationale |
|---|---|---|---|
| Runtime | Node.js, current Active LTS line, pinned via `.nvmrc` and `engines` | Bun, Deno | Confirmed constraint C-3. LTS gives security support. Built-in `fetch`, `crypto.scrypt`, `crypto.randomBytes` and `crypto.randomUUID` remove dependencies |
| Language | TypeScript (strict) for client, server and shared | JavaScript with JSDoc | Confirmed by C-1 and C-3. Shared DTO types across tiers |
| Repo structure and module system (DR-011, DD-012) | One repo, **npm workspaces** (`shared`, `server`, `client`). All packages are **ESM** (`"type": "module"`). `shared` is a composite TS project compiled with `tsc -b` to `dist`, with `exports` and `types` pointing at `dist`. The root build order is `shared`, then `server` (`tsc -b`), then `client` (`vite build`). Production runs compiled JS (`node server/dist/index.js`). In development, a maintained TypeScript runner for the server is chosen and pinned at impl-plan (candidate `tsx`), with `tsc -b --watch` for `shared`. Exactly one `zod` version is hoisted at the root | Two separate repos; pnpm or Turborepo monorepo; CJS; consuming `shared` as TS source through path aliases | Shared schemas without publishing packages. npm ships with Node. ESM matches Vite and current tooling. Building `dist` means Node never imports `.ts` at runtime, and the build order is deterministic |
| API framework | Express 5 | Fastify, NestJS | Confirmed constraint C-3. Express 5 forwards rejected promises from async handlers to the error middleware. Express 5 specifics to respect: wildcard routes use `/{*splat}` (path-to-regexp v8), and `req.query` is a read-only getter (DR-014) |
| Database driver | `pg` (node-postgres) with hand-written parameterised SQL in repositories. Pool timeouts and an `error` listener are configured (DR-002) | Prisma, Drizzle, Knex, TypeORM | Five small tables and about 15 queries. Gives the conditional `ON CONFLICT` upsert directly, has the smallest dependency footprint, and makes parameterisation easy to verify in code review (NFR-002). Type conversion of `numeric` and `bigint` happens explicitly in mappers (DR-006) |
| Migrations | Plain ordered `.sql` files plus a small `migrate` script with a `schema_migrations` table | node-pg-migrate, Prisma Migrate | One initial migration, no extra dependency, and the SQL is reviewable |
| Validation | zod schemas in `shared/` | Joi, express-validator, hand-written checks | One rule set runs in the browser and on the server (NFR-002). It infers TS types and also validates env config |
| Password hashing (DR-003, DD-007) | Node built-in `crypto.scrypt`, N=2^16, r=8, p=2, **`maxmem` 128 MiB** (explicit, because 128·N·r = 64 MiB exceeds Node's 32 MiB default and would throw `ERR_CRYPTO_INVALID_SCRYPT_PARAMS`), 16-byte random salt, 64-byte key, encoded as `scrypt$N$r$p$salt$hash` | `argon2` (native addon), `bcrypt`/`bcryptjs` | OWASP lists scrypt as the recommended option when Argon2id is not available and lists these parameters as equivalent to its N=2^17, p=1 baseline. No native addon to build on Windows or CI. Bcrypt is "legacy only" per OWASP and truncates at 72 bytes. A unit test hashes and verifies with the **production** parameters |
| Rate limiting (DR-001, DD-001) | `express-rate-limit` (MIT, maintained, Express 5 support) with its default in-memory store | `rate-limiter-flexible`; a hand-written limiter; limiting only at a reverse proxy | One small middleware with standard `RateLimit` / `Retry-After` headers and `skipSuccessfulRequests`. A hand-written limiter is easy to get wrong. A proxy may not exist in every deployment. The in-memory store suits one instance (ADR-008) |
| Session | Opaque 32-byte random token in an `httpOnly` cookie, SHA-256 hash stored in the `sessions` table with a fixed `expires_at` | JWT in a cookie; `express-session` with `connect-pg-simple` | Immediate revocation on logout (FR-021), no signing secret to manage (NFR-004), and a fixed expiry is trivial (NFR-003). `express-session` defaults to rolling or sliding behaviour and adds 2 dependencies. See ADR-002 |
| Cookie parsing | `cookie-parser` | Manual header parsing | Small, maintained Express middleware, and avoids hand-written parsing bugs |
| Security headers | `helmet` | Hand-set headers | One line gives a CSP, `X-Content-Type-Options`, frame denial and so on. It is well maintained |
| Logging (DR-016) | `pino` with `redact` paths, plus `pino-http` for per-request logging with `genReqId` (server-generated UUID) | `console` wrapper, winston, morgan | Built-in redaction of `req.headers.cookie`, `*.password`, `*.confirmPassword` and `res.headers["set-cookie"]` (NFR-001, NFR-004). `pino-http` is the official pino companion and gives request ids without custom code |
| SPA build | Vite + `@vitejs/plugin-react` | Create React App (deprecated), Next.js, webpack | Fast dev server with a `/api` proxy (same origin). Next.js server rendering is unnecessary under C-1 |
| UI library | React (current major) | — | Confirmed constraint C-1 |
| Routing | React Router (declarative mode) | TanStack Router, hand-written router | De-facto standard for client-side routing (C-1), with simple protected-route and `state.from` return patterns |
| Client state | React Context (`AuthContext`, `CartContext`) | Redux Toolkit, Zustand, TanStack Query | Only two small pieces of global state. The per-line serialisation and sequence logic is a few lines in `CartContext` (DR-005), so no extra dependency |
| Styling | CSS Modules (built into Vite) | Tailwind CSS, MUI | Zero dependencies. Full control of our own branding (FR-034). Grid and media queries meet NFR-006 |
| Money (DR-006, DD-010) | Integer paise (`price_minor`), line totals computed as `bigint` in SQL and converted with `Number(...)` in mappers, formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` | `numeric` with JS floats, decimal.js | No floating-point rounding and no int4 overflow (₹2,49,999 × 99 exceeds int4). Values stay far below 2^53, so `Number` is exact. No dependency |
| Unit and API tests (DR-008, DD-004) | Vitest (all workspaces), Supertest, React Testing Library, jsdom, run against a **real PostgreSQL test database** at `TEST_DATABASE_URL`. A guard refuses any database whose name does not end in `_test`. Global setup migrates and loads fixtures, suites truncate between runs, and an `expireSession` helper simulates expiry. There is deliberately **no production TTL override** env var | Jest; pg-mem; Testcontainers | Vitest is Vite-native with one runner for everything. pg-mem does not faithfully support `ON CONFLICT` or the constraints. The guard prevents data loss on non-test databases, and the helper avoids one-hour waits without weakening NFR-003 |
| E2E, accessibility, responsive | Playwright + `@axe-core/playwright` (MPL-2.0, dev-only, unmodified) | Cypress, Pa11y | One tool covers the E2E flow (NFR-008), the 360 px and 1280 px viewports (NFR-006) and the axe scan (NFR-007) |
| Secret scanning (DR-010) | Dependency-free Vitest test over `git ls-files` | gitleaks, trufflehog | Meets NFR-004's "secret-scan test" with no new binary or dependency. External scanners can be added to CI later |
| Local database | `docker-compose.yml` with the official `postgres` image (password read from an env var, none committed) or any reachable PostgreSQL via `DATABASE_URL` / `TEST_DATABASE_URL` | Testcontainers | Optional convenience that does not force Docker on developers. Without a database, the DB-backed suites are reported as **Not Run** (DD-004) |

References consulted: OWASP Password Storage Cheat Sheet (https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) for the scrypt, Argon2id and bcrypt guidance. The `maxmem` requirement, the pg pool behaviour and the Express 5 specifics come from design-review findings DR-002, DR-003 and DR-014. Other choices are based on the approved requirements and constraints.

## 8. Interfaces & Contracts

### 8.1 Folder layout (`../application`, branch `feature/epmeduai-2671`)
```text
application/
  package.json              # npm workspaces: shared, server, client; "type": "module"; scripts: dev, build (shared -> server -> client), test, test:e2e, db:migrate, db:seed, lint
  package-lock.json
  .nvmrc                    # Node LTS major
  .gitignore                # node_modules, dist, .env, coverage, playwright-report, test-results
  .env.example              # variable NAMES with fake placeholders only, e.g. DATABASE_URL=postgres://example-user:example-password@localhost:5432/shop
  docker-compose.yml        # optional local PostgreSQL; POSTGRES_PASSWORD taken from the environment
  tsconfig.base.json        # strict, ESM, composite project references
  README.md                 # setup, env var names, migrate/seed, run, test
  shared/
    package.json            # "exports" and "types" -> dist (DR-011)
    tsconfig.json           # composite: true
    src/
      schemas/auth.ts       # signupSchema, loginSchema, emailSchema (trim + lowercase)
      schemas/cart.ts       # addToCartSchema, updateQuantitySchema (1..MAX_LINE_QUANTITY), productIdParam
      schemas/catalog.ts    # categoryQuerySchema
      contracts.ts          # DTO types, ErrorCode, MAX_LINE_QUANTITY = 99 (DR-015)
      messages.ts           # all user-facing strings incl. RATE_LIMITED, session-expired, QUANTITY_LIMIT, PAYLOAD_TOO_LARGE
      brand.ts              # BRAND_NAME (working name pending human, DD-003) and logo path
      index.ts
    test/
  server/
    package.json
    tsconfig.json           # references ../shared
    src/
      index.ts              # bootstrap: loadConfig, create pool, createApp, listen
      app.ts                # createApp(deps): helmet -> requestId -> json(10kb) -> cookieParser -> sameOrigin -> routers (auth: rateLimiter -> validate) -> static host -> errorHandler
      config.ts
      logger.ts
      errors.ts             # AppError(code, status)
      middleware/ requestId.ts, sameOrigin.ts, rateLimit.ts, validate.ts, requireAuth.ts, errorHandler.ts
      auth/ auth.routes.ts, auth.service.ts, password.ts
      catalog/ catalog.routes.ts
      cart/ cart.routes.ts, cart.service.ts
      db/
        pool.ts             # timeouts + pool.on('error') (DR-002)
        repositories/ user.repo.ts, session.repo.ts, catalog.repo.ts, cart.repo.ts (with mappers, DR-006)
        migrations/ 001_init.sql
        migrate.ts
        seed.ts
        seed-data.ts        # exactly 5 categories, >= 5 complete products each, fictional names, slugs, original SVG image paths, seeded ratings (A-10) (DR-007)
    test/
      setup/ testDb.ts      # TEST_DATABASE_URL, "_test" guard, migrate, fixtures, truncate, expireSession() (DR-008)
      fixtures/             # null-rating product, null-image product, missing-image-file product, empty category, 100-product set (DR-007); reused by e2e global setup
      unit/                 # password (production params, DR-003), services with fake repos, mappers (DR-006), errorHandler, config
      integration/          # supertest: auth, catalog, cart, authorisation, expiry and no-sliding (DR-008), injection, rate limit (DR-001), failing pool 503 (DR-002), log scans (DR-010)
  client/
    package.json
    tsconfig.json
    vite.config.ts          # dev proxy /api -> http://localhost:${PORT}
    index.html
    public/images/          # own logo.svg, banner.svg, original product SVGs, placeholder.svg, README.md (sources, DD-003)
    src/
      main.tsx
      App.tsx               # routes: /login, /signup, / (protected), /cart (protected), * -> /
      api/ http.ts, auth.ts, catalog.ts, cart.ts
      state/ AuthContext.tsx, CartContext.tsx
      routes/ ProtectedRoute.tsx
      pages/ LoginPage.tsx, SignupPage.tsx, HomePage.tsx, CartPage.tsx
      components/ Header.tsx, CategoryBar.tsx, Banner.tsx, ProductGrid.tsx, ProductCard.tsx, CartLine.tsx, FormField.tsx, Toast.tsx, ErrorBanner.tsx
      lib/ formatInr.ts
      styles/ *.module.css, global.css
    test/                   # React Testing Library component tests
  e2e/
    playwright.config.ts    # webServer: built client served by Express on baseURL; env NODE_ENV=test, SERVE_CLIENT=true, APP_ORIGIN=<baseURL>, DATABASE_URL from TEST_DATABASE_URL (DR-009); viewports 1280 and 360
    global-setup.ts         # testDb guard, migrate, fixtures (DR-007, DR-008)
    tests/
      shopper-flow.spec.ts  # sign-up -> login -> add to cart -> cart page (NFR-008)
      a11y.spec.ts          # axe on Login, Sign-up, Home, Cart (NFR-007)
      responsive.spec.ts    # no horizontal scroll at 360 and 1280 (NFR-006)
      scope-guard.spec.ts   # no checkout/buy/order/payment phrases or routes (FR-033)
      session.spec.ts       # logout, deep-link redirect, expiry via expireSession + expired message + return-to (FR-021, FR-022, FR-035)
  tools/
    secret-scan.test.ts     # dependency-free scan of git-tracked files (DR-010); run by the root "test" script
```

### 8.2 Configuration (environment variable names only)
| Name | Required | Default | Used by |
|---|---|---|---|
| `DATABASE_URL` | yes | — (startup aborts if missing) | DbPool, migrate, seed |
| `PORT` | no | `3000` | server listen, Vite proxy |
| `NODE_ENV` | no | `development` | cookie `Secure` flag (only when `production`). It no longer controls SPA serving (DR-009) |
| `APP_ORIGIN` | no | `http://localhost:5173` in development, required in production | `sameOrigin`. The Playwright `webServer` sets it to its `baseURL` (DR-009) |
| `LOG_LEVEL` | no | `info` | Logger |
| `TRUST_PROXY` | no | unset, meaning Express `trust proxy` is off | When set to a positive integer N (the number of trusted proxy hops), it is passed to `app.set('trust proxy', N)` so the rate limiter sees real client IPs. `true` and arbitrary strings are rejected at startup, because trusting every hop lets clients spoof IPs (DR-001) |
| `SERVE_CLIENT` | no | `auto` | Static SPA host: `auto` serves `client/dist` if it exists, `true` requires it (startup aborts if missing), `false` gives the API only (DR-009) |
| `TEST_DATABASE_URL` | tests only | — (DB-backed suites report **Not Run** if missing) | `testDb` helper and E2E global setup. The database name must end in `_test` (DR-008) |

Rate-limit windows and counts, and the pool timeouts, are `Config` constants with the defaults above. Tests override them through `createApp(deps)`, not through env vars (DD-001). There is intentionally no env var to change the 1-hour session lifetime (DR-008).

### 8.3 REST API (`/api`, JSON only, request body limit 10 kb)
All error responses share one shape: `{ "error": { "code": ErrorCode, "message": string, "fields"?: { [field]: string } } }`. Every response carries `X-Request-Id` (DR-016). Authenticated endpoints need the `sid` cookie. Every non-GET/HEAD request needs `Origin` equal to `APP_ORIGIN` (a missing `Origin` is rejected). Requests with a body (POST, PATCH) also need `Content-Type: application/json` (DR-013). Malformed JSON returns 400 `VALIDATION_ERROR`, and a body over 10 kb returns 413 `PAYLOAD_TOO_LARGE` (DR-014). Any database connectivity failure returns 503 `SERVICE_UNAVAILABLE` (DR-002).

| Method and path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/signup` | no | `{ firstName, lastName, email, password, confirmPassword }` | 201 `{ message: "Account created. Please log in." }` | 400 `VALIDATION_ERROR` (fields), 409 `EMAIL_EXISTS`, **429 `RATE_LIMITED`** (10 per hour per IP, DR-001) |
| `POST /api/auth/login` | no | `{ email, password }` (the UI labels email as "Username") | 200 `{ user: { firstName } }` + `Set-Cookie: sid`. Any presented `sid` session is deleted first (DR-017) | 400 `VALIDATION_ERROR`, 401 `INVALID_CREDENTIALS`, **429 `RATE_LIMITED`** (10 failed per 15 min per IP, DR-001) |
| `POST /api/auth/logout` | optional | `{}` | 204, current session deleted, cookie cleared (DD-013) | — (idempotent) |
| `GET /api/auth/me` | yes | — | 200 `{ user: { firstName } }` | 401 `UNAUTHENTICATED` |
| `GET /api/categories` | yes | — | 200 `CategoryDto[]` `{ id, slug, name }`, ordered by `sort_order` | 401 |
| `GET /api/products?category=<slug>` | yes | optional `category` (`^[a-z0-9-]{1,40}$`), omitted means "All" | 200 `ProductDto[]` `{ id, slug, name, priceMinor: number, rating: number or null, imageUrl: string or null, imageAlt }`; unknown or empty category gives `[]` | 400, 401 |
| `GET /api/cart` | yes | — | 200 `CartDto` | 401 |
| `POST /api/cart/items` | yes | `{ productId: positive int }` | 200 `CartDto` | 400, 401, 404 `PRODUCT_NOT_FOUND`, 409 `QUANTITY_LIMIT` (conditional upsert returned no row, DR-015) |
| `PATCH /api/cart/items/:productId` | yes | `{ quantity: int 1..MAX_LINE_QUANTITY }` | 200 `CartDto` | 400, 401, 404 `CART_ITEM_NOT_FOUND` |
| `DELETE /api/cart/items/:productId` | yes | — (no body, so no content-type rule; the `Origin` rule still applies, DR-013) | 200 `CartDto` | 400, 401, 404 `CART_ITEM_NOT_FOUND` |
| `GET /api/health` | no | — | 200 `{ status: "ok" }` after `SELECT 1` on the shared pool (used by the E2E start-up wait) | 503 `SERVICE_UNAVAILABLE` (DR-002) |

`CartDto = { items: { productId, name, imageUrl: string or null, imageAlt, unitPriceMinor: number, quantity: number, lineTotalMinor: number }[], totalQuantity: number, totalAmountMinor: number }`. The server computes `totalQuantity` (the sum of quantities, Q7) and every amount. Totals are `COALESCE(SUM(...), 0)`, so an empty cart gives `0`, never `null`. Line totals use `price_minor::bigint * quantity`, and every `bigint` and `numeric` value is converted to a JS `number` in the repository mapper (DR-006, DD-010).

`ErrorCode = VALIDATION_ERROR | INVALID_CREDENTIALS | EMAIL_EXISTS | UNAUTHENTICATED | FORBIDDEN_ORIGIN | RATE_LIMITED | PAYLOAD_TOO_LARGE | PRODUCT_NOT_FOUND | CART_ITEM_NOT_FOUND | QUANTITY_LIMIT | NOT_FOUND | SERVICE_UNAVAILABLE | INTERNAL_ERROR` (`RATE_LIMITED` per DR-001, `PAYLOAD_TOO_LARGE` per DR-014).

### 8.4 Key server signatures
```ts
// shared
export const MAX_LINE_QUANTITY = 99;                 // DR-015, DD-002
export const signupSchema: z.ZodType<SignupInput>;   // firstName/lastName 1..50 trimmed; email <= 254 trimmed+lowercased; password 8..128 with a letter and a digit; confirmPassword equal
export const loginSchema: z.ZodType<LoginInput>;     // email, password required (non-empty)
// server
export function loadConfig(env: NodeJS.ProcessEnv): Config;               // throws ConfigError naming the variable
export function createPool(config: Config, logger: Logger): Pool;         // timeouts + pool.on('error') that logs and never exits (DR-002)
export function createApp(deps: { config: Config; pool: Pool; logger: Logger; rateLimits?: Partial<RateLimitConfig> }): Express;
export function hashPassword(plain: string): Promise<string>;             // scrypt N=2^16 r=8 p=2 maxmem=128 MiB (DR-003)
export function verifyPassword(plain: string, encoded: string): Promise<boolean>;
export class AuthService { signup(i: SignupInput): Promise<void>; login(i: LoginInput, presentedToken?: string): Promise<{ token: string; user: UserDto }>; logout(token: string): Promise<void>; me(userId: string): Promise<UserDto>; }
export class CartService { get(userId: string): Promise<CartDto>; addOne(userId: string, productId: number): Promise<CartDto>; setQuantity(userId: string, productId: number, q: number): Promise<CartDto>; remove(userId: string, productId: number): Promise<CartDto>; }
// tests
export function expireSession(target: { tokenHash: string } | { userId: string }): Promise<void>;   // DR-008
// client
export function request<T>(method: 'GET'|'POST'|'PATCH'|'DELETE', path: string, body?: unknown, opts?: { authRedirect?: boolean }): Promise<T>; // throws ApiError { status, code, message, fields? }
```

### 8.5 Database schema (`001_init.sql`)
| Table | Columns and constraints |
|---|---|
| `users` | `id uuid PK default gen_random_uuid()`, `first_name varchar(50) NOT NULL`, `last_name varchar(50) NOT NULL`, `email varchar(254) NOT NULL UNIQUE` (stored normalised), `password_hash text NOT NULL`, `created_at timestamptz NOT NULL default now()` |
| `sessions` | `token_hash char(64) PK`, `user_id uuid NOT NULL FK users ON DELETE CASCADE`, `created_at timestamptz NOT NULL default now()`, `expires_at timestamptz NOT NULL` (never updated), index on `user_id`, **index on `expires_at`** for the expired-row purge (DR-017) |
| `categories` | `id smallint identity PK`, `slug varchar(40) NOT NULL UNIQUE` (seed upsert key), `name varchar(60) NOT NULL`, `sort_order smallint NOT NULL` |
| `products` | `id integer identity PK`, **`slug varchar(80) NOT NULL UNIQUE`** (seed upsert key, DR-007), `category_id smallint NOT NULL FK categories`, `name varchar(120) NOT NULL`, `price_minor integer NOT NULL CHECK (price_minor >= 0)`, `rating numeric(2,1) NULL CHECK (rating BETWEEN 0 AND 5)`, `image_url text NULL`, `image_alt varchar(160) NOT NULL`, index on `category_id` |
| `cart_items` | `user_id uuid FK users ON DELETE CASCADE`, `product_id integer FK products`, `quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99)` (backstop only, DR-015), `added_at`, `updated_at`, **PK (`user_id`, `product_id`)** (one line per product, FR-025) |
| `schema_migrations` | `name text PK`, `applied_at timestamptz` |

**Add-one statement (DR-015, DD-002):** `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, 1) ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + 1, updated_at = now() WHERE cart_items.quantity < $3 RETURNING quantity`, where `$3` is `MAX_LINE_QUANTITY`. No row returned means 409 `QUANTITY_LIMIT`, and FK violation `23503` means 404 `PRODUCT_NOT_FOUND`.

**Cart summary (DR-006):** line total `price_minor::bigint * quantity`, `COALESCE(SUM(quantity), 0)` and `COALESCE(SUM(price_minor::bigint * quantity), 0)`, with every value converted with `Number(...)` in the mapper.

**Delivered seed (DR-007, DD-016):** exactly the 5 categories in the order Mobiles, Laptops, TVs, Headphones, Watches (A-11), with at least 5 complete products each (rating and image present). Product names are fictional, images are original SVGs (DD-003) and INR prices are in paise. Test-only rows live in `server/test/fixtures/`.

### 8.6 Session cookie
`sid=<base64url 32 random bytes>; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600; Secure` (`Secure` only when `NODE_ENV=production`, independent of SPA serving, DR-009). The server checks `expires_at` on every request, so the browser `Max-Age` is only a convenience (DD-005).

## 9. Security Considerations
- **Secrets (NFR-004, DR-010, DD-017).** The only secret is the database credential inside `DATABASE_URL` (and `TEST_DATABASE_URL` in tests), read from the environment. `.env` is git-ignored, and `.env.example` and the documents hold only names and `example-…` placeholders. The opaque session design needs no signing key. `Config` errors name the missing variable and never echo values. The connection string is never logged. A log-capture integration test asserts that the `DATABASE_URL` value appears 0 times. The `tools/secret-scan.test.ts` test scans the git-tracked files for credential patterns and fails the build on any hit. The `docker-compose.yml` file reads `POSTGRES_PASSWORD` from the environment with no committed default.
- **Passwords (NFR-001, AC-018, DR-003).** scrypt (N=2^16, r=8, p=2) with an explicit `maxmem` of 128 MiB, a per-user 16-byte salt and verification through `crypto.timingSafeEqual`. A unit test hashes and verifies with these production parameters. `password` and `confirmPassword` never leave the auth service: DTO mappers have no hash field, the request bodies of `/api/auth/*` are never logged, and pino redacts `*.password`, `*.confirmPassword`, `req.headers.cookie` and `res.headers["set-cookie"]`. An integration test scans the users table, the API responses and the captured logs for the plain-text test password and expects 0 hits.
- **Brute force and hashing DoS (NFR-003, NFR-009, DR-001, DD-001, DD-014).** `authRateLimiter` runs **before** `validate` and scrypt. Login allows 10 failed attempts per 15 minutes per client IP (successful logins are not counted). Sign-up allows 10 per hour per client IP. Over the limit, the response is 429 `RATE_LIMITED` with `Retry-After`. Client IPs are derived according to `TRUST_PROXY` (an integer hop count only), so the limiter cannot be bypassed with a spoofed `X-Forwarded-For` header. The in-memory store is per process (ADR-008). Sign-up's 409 `EMAIL_EXISTS` is a known, requirement-driven email-enumeration channel (FR-010), mitigated by the sign-up limit (DD-014).
- **Input validation (NFR-002, AC-033, DR-014).** The client validates with the shared schemas for usability. The server re-validates every body, param and query in the `validate` middleware before any service code runs, and stores the result on `req.valid`. Unknown keys are stripped, sizes are bounded (body 10 kb, names 50, email 254, password 128 so hashing cost stays bounded), and ids must be positive integers. Malformed JSON gives 400 and an oversized body gives 413. All SQL uses `$n` placeholders, and code review rejects any template-literal SQL. React escapes all rendered text, and `dangerouslySetInnerHTML` is not used.
- **Authentication and session (NFR-003, FR-021, FR-022, FR-035, DR-017, DD-006, DD-013).** The token comes from `crypto.randomBytes(32)` and only its SHA-256 hash is stored, so a database read does not yield usable sessions. `expires_at = now() + interval '1 hour'` is written once at login and no code path updates it (no sliding renewal). An integration test asserts that `expires_at` is unchanged after several authenticated requests (DR-008). Logout deletes the current session row. A login that presents an existing `sid` deletes that row before creating a new one. Expired rows are purged on each login through the `expires_at` index. Login returns the same message for an unknown email and a wrong password, and verifies against a dummy hash for unknown emails to avoid timing-based enumeration (FR-006).
- **Authorisation (NFR-003, AC-034).** Cart routes take no user identifier. `userId` comes only from `requireAuth`, and every cart SQL statement includes `user_id = $1`. A user can therefore never address another user's cart: the request acts on their own cart or returns 404 `CART_ITEM_NOT_FOUND`, and another user's data is never returned. An integration test with two users verifies this.
- **CSRF (NFR-003, DR-013, DD-009).** Three controls together block cross-site requests. The cookie is `SameSite=Strict`. Every non-GET/HEAD request must carry an `Origin` equal to `APP_ORIGIN`, and a missing `Origin` is rejected (browsers always send it on fetch mutations). Requests with a body must be `application/json`, which a cross-site page cannot send without a CORS preflight that the server never approves.
- **Transport and headers.** `helmet` sets defaults with a CSP of `default-src 'self'` and `img-src 'self' data:`. In production the app must sit behind HTTPS, so cookies are `Secure`.
- **Logging and audit (NFR-001, NFR-004, DR-016, DD-017).** Logs never contain passwords, cookies, the `DATABASE_URL` value, email addresses or pg `detail` or query parameters. pg errors are logged as `code`, `constraint` and `table` only. Auth events are logged as `auth.login.success` (userId only), `auth.login.failure` (no identifier), `auth.logout` (userId) and `auth.rate_limited` (no identifier). Every log line and response carries a server-generated request id (`X-Request-Id`). Client-supplied ids are ignored, which prevents log injection.
- **Error disclosure (NFR-009).** The `errorHandler` never sends stack traces, SQL or paths. Only fixed messages from `shared/messages.ts` reach the client.
- **Scope and branding (FR-033, FR-034, DR-021, DD-003).** There are no payment or checkout routes, components or dependencies, enforced by `scope-guard.spec.ts`. `BRAND_NAME` and the logo are defined once in `shared/brand.ts`, using a generic, descriptive, non-trademark working name until the human supplies the real one. All images are original SVG illustrations created for this project (no stock photos, no manufacturer photos or logos), and their sources are recorded in `client/public/images/README.md`. Seed product names are fictional (no real manufacturer or model names).
- **Dependencies.** Each dependency is justified in section 7 and pinned to an exact version with the lockfile committed. The new additions are `express-rate-limit` (DR-001) and `pino-http` (DR-016), both MIT and maintained. `npm audit --omit=dev` must report 0 high or critical findings at verification.

## 10. Error Handling Strategy
| Failure | Where detected | Behaviour | Req |
|---|---|---|---|
| Empty Username or Password on Login | client `loginSchema` | Field highlighted with "This field is required", no request sent | FR-004, AC-005 |
| Sign-up field empty, bad email, weak password, mismatch | client `signupSchema` | Message next to each failing field, no request sent | FR-009, AC-021 |
| Client validation bypassed | server `validate` | 400 `VALIDATION_ERROR` with `fields`, nothing written | NFR-002, AC-033 |
| Malformed JSON body (`entity.parse.failed`) | `errorHandler` | 400 `VALIDATION_ERROR`, generic message, nothing written (DR-014) | NFR-002, NFR-009 |
| Body over 10 kb (`entity.too.large`) | `errorHandler` | 413 `PAYLOAD_TOO_LARGE`, generic message, nothing written (DR-014) | NFR-002, NFR-009 |
| Too many login or sign-up attempts from one IP | `authRateLimiter` | 429 `RATE_LIMITED` with `Retry-After`, "Too many attempts. Please wait a few minutes and try again.", no hashing performed. `HttpClient` shows this message, not the generic one (DR-001) | NFR-003, NFR-009 |
| Unknown email or wrong password | AuthService | 401 `INVALID_CREDENTIALS`, "Invalid username or password". `HttpClient` returns it to `LoginPage` as an `ApiError` with **no redirect** (DR-004) | FR-006, AC-007, AC-019 |
| Email already registered (including a concurrent sign-up) | AuthService pre-check plus PostgreSQL `23505` | 409 `EMAIL_EXISTS`, "An account with this email already exists". The log line holds only `code`, `constraint` and `table` (DR-016) | FR-010, AC-004 |
| No session at app start or on a deep link | `requireAuth`, the `/api/auth/me` probe with `authRedirect: false` | `ProtectedRoute` redirects to `/login` with `state.from` and shows no expiry message (DR-004, DR-012) | FR-001, FR-022, AC-017 |
| Session expired (over 1 hour) or revoked during use | `requireAuth` | 401 `UNAUTHENTICATED`, cookie cleared. `HttpClient` (code `UNAUTHENTICATED` only) clears the contexts and routes to `/login` with "Your session has expired. Please log in again." and `state.from`. After login it returns to that route. The action is not performed. There is no proactive timer or renewal (DR-012, DD-005) | FR-035, AC-032 |
| After an explicit Logout | AuthService.logout | Session row deleted, cookie cleared, `/login` shown with no expiry message. Later protected calls return 401 | FR-021, AC-016 |
| Cross-site, missing-`Origin` or wrong content-type mutation | `sameOrigin` | 403 `FORBIDDEN_ORIGIN`, generic message (DR-013) | NFR-003 |
| Product id not found on Add to Cart | CartService (FK violation `23503`) | 404 `PRODUCT_NOT_FOUND`, friendly toast | NFR-009 |
| Quantity change for a line not in the user's cart | CartService (`UPDATE … WHERE user_id AND product_id RETURNING` gives no row) | 404 `CART_ITEM_NOT_FOUND` (also covers attempts on another user's line) | NFR-003, AC-034 |
| Quantity below 1 | client (− disabled at 1) plus server schema | 400, quantity stays at 1 | FR-030, AC-029 |
| Add would exceed `MAX_LINE_QUANTITY` (99, technical bound, A-12) | Conditional upsert returns no row (CHECK stays as a backstop) | 409 `QUANTITY_LIMIT`, "Maximum quantity reached for this product". The + button is disabled at 99 (DR-015, DD-002) | A-12, FR-030 |
| Rapid repeated clicks (+ / −, Add to Cart) | `CartContext`, `ProductCard` | The line's or product's controls are disabled while a request is in flight. Stale responses are discarded by sequence number, then reconciled with `GET /api/cart` (DR-005, DD-011) | FR-024, FR-025, FR-030, AC-029 |
| Category with no products, or unknown slug | Catalog route | 200 `[]`, client shows "No products found in this category" | FR-020, AC-009 |
| Empty cart | CartPage, SQL `COALESCE` | "Your cart is empty" plus a Continue Shopping link. Totals are `0`, never `null` (DR-006) | FR-031, AC-013 |
| Product rating null | CatalogRepository mapper, ProductCard | `rating: null`, and the card shows the literal "Not Found" | NFR-010, AC-036 |
| Product image null or fails to load (missing file) | ProductCard `onError` | `placeholder.svg` with alt text "<product name> (image Not Found)", the other fields still shown | NFR-010, AC-036 |
| Database unreachable, pool acquire over 3 s, statement over 5 s, connection terminated (`ECONNREFUSED`, `ETIMEDOUT`, acquire timeout, SQLSTATE class `08`, `57P01`, `57014`) during a request | `DbPool` timeouts, `errorHandler` | 503 `SERVICE_UNAVAILABLE` within about 3 to 5 s. The client shows "Something went wrong. Please try again." and keeps its last state. No automatic retry of mutations (avoids double-add, DD-015) (DR-002) | NFR-009, AC-035 |
| Idle pool client loses its connection (DB restart, network blip) | `pool.on('error')` | Redacted log event, and the process **keeps running**. The pool replaces the client on next use (DR-002) | NFR-009 |
| Health check while the database is down | `/api/health` (`SELECT 1` on the shared pool) | 503 `SERVICE_UNAVAILABLE` (DR-002) | NFR-009 |
| Network loss or no response in 10 s | `HttpClient` (AbortController) | Same generic message. GET requests may be retried by user action (Retry button on the error banner) | NFR-009 |
| Unexpected exception | `errorHandler` | 500 `INTERNAL_ERROR` with a generic message. Details are logged server-side with the request id and redaction | NFR-009 |
| Required env var missing or invalid at startup (including a non-integer `TRUST_PROXY`) | `loadConfig` | Process exits with code 1 and a message naming the variable (not its value) | NFR-004 |
| Database unreachable at startup | bootstrap | Logs "Database not reachable" without the URL and exits with code 1 | NFR-004, NFR-009 |
| Test run pointed at a non-`_test` database, or `TEST_DATABASE_URL` missing | `testDb` guard | Refuses to run. The DB-backed suites are reported as **Not Run**, never as passed (DR-008, DD-004) | NFR-008 |
| Migration SQL file missing or fails | `migrate` | Runs in a transaction per file, rolls back, prints the file name and exits with code 1 | — |
| Built client folder missing | Static host | `SERVE_CLIENT=auto`: warning logged, API only, non-API routes return 404 `NOT_FOUND`. `SERVE_CLIENT=true`: startup aborts with code 1 (DR-009) | — |
| Unknown SPA route | `AppRouter` / Express `/{*splat}` fallback | Redirect to `/`, which goes to `/login` when not logged in (DR-014) | FR-001 |
| Unknown `/api` route | Express fallback | 404 `NOT_FOUND` JSON | NFR-009 |

"Not Found" semantics: a missing optional display value (rating, image) is rendered as the literal "Not Found" or a placeholder with "Not Found" in its alt text, never blank. Required fields (name, price, first name) are `NOT NULL` in the schema, so they cannot be missing. The delivered seed contains only complete products, and the "Not Found" paths are proven with test fixtures (DR-007).

## 11. Risks & Trade-offs
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Brute-force or credential-stuffing on `/api/auth/login`, and scrypt threadpool DoS | L | M | **Mitigated (DR-001, DD-001):** `express-rate-limit` before validation and hashing, with `TRUST_PROXY` for correct client IPs. Residual: the per-process in-memory store (ADR-008) and distributed attacks from many IPs, both accepted for v1 |
| Database outage crashes or hangs the server | L | H | **Mitigated (DR-002, DD-008):** pool `error` listener, connect and statement timeouts, 503 mapping, failing-pool integration test |
| scrypt misconfiguration makes every hash throw | L | H | **Mitigated (DR-003, DD-007):** explicit `maxmem` 128 MiB and a production-parameter unit test |
| scrypt at 64 MiB per hash causes memory spikes, and login throughput is bounded to about 4 concurrent hashes per process (libuv threadpool) | L | M | Within v1 expected load, and the rate limiter caps abuse. The parameters are stored per hash and can be tuned, as can `UV_THREADPOOL_SIZE` |
| Fixed 1-hour expiry logs users out mid-session (no sliding renewal, by decision Q8) | H | L | Expected behaviour (DD-005). The cart is persisted server-side (FR-026), and the clear "session expired" message plus the return to the requested route remove the impression of a malfunction (DR-012) |
| E2E and integration tests need a real PostgreSQL in the developer and CI environment | M | M | `docker-compose.yml` or an existing `TEST_DATABASE_URL`, with the `_test` guard. Without a database, the suites are reported **Not Run** and verification cannot pass them (DD-004) |
| The brand name is not given in the requirements ("Not Found") | M | L | Open item for the human (DD-003, DR-021). One `BRAND_NAME` constant and logo in `shared/brand.ts`, with a generic, descriptive, non-trademark working name until the human supplies one. Non-blocking |
| Image or naming licensing exposure (FR-034) | L | M | Original SVG illustrations only, fictional product names and no real manufacturer or model names, with sources recorded in `client/public/images/README.md` (DD-003) |
| Quantity upper bound of 99 is a technical choice, not a business rule (A-12) | L | L | Agreed in DD-002. Changed in one constant (`MAX_LINE_QUANTITY`) plus one migration |
| Hand-written SQL could introduce an injection by mistake | L | H | Repositories are the only SQL location, a code-review checklist item forbids template-literal SQL, and integration tests use injection strings (AC-033) |
| Single-origin deployment assumption | L | M | Required for the strict cookie and CSRF design. A future split-origin deployment would need CORS and a CSRF token (ADR-003) |
| Lost or reordered cart updates from rapid clicks | L | M | **Mitigated (DR-005, DD-011):** per-line serialisation, latest-response-wins and reconciliation in `CartContext`, with the server upsert staying atomic |

## 12. Architecture Decision Records
| ADR | Decision | Status | Consequences |
|---|---|---|---|
| ADR-001 | npm-workspaces monorepo in `../application` with `shared`, `server` and `client` packages, where `shared` holds the zod schemas, DTOs, messages and `MAX_LINE_QUANTITY`. **Iteration 2 (DR-011, DD-012):** all packages are ESM. `shared` is a composite TS project built with `tsc -b` to `dist` (`exports` and `types`). The build order is shared, then server, then client. Production runs compiled JS, and the server dev runner is pinned at impl-plan. One hoisted `zod` version | Proposed | One source of validation truth (NFR-002), one install and a deterministic build. All three packages must stay on compatible TypeScript and zod versions. `shared` must be built (or watched) before the server runs |
| ADR-002 | Server-side opaque sessions: a random token in an `httpOnly`, `SameSite=Strict` cookie, its SHA-256 hash in PostgreSQL `sessions`, and a fixed `expires_at` set once at login. **Iteration 2 (DR-017, DD-006, DD-013):** an `expires_at` index for the purge, any presented session deleted at login, and logout revoking the current session only | Proposed | Immediate logout revocation and no signing secret. One indexed lookup per protected request. Moving to JWT later would change the auth middleware and logout semantics |
| ADR-003 | Single-origin deployment: Express serves the built SPA and `/api`, and Vite proxies `/api` in development. **Iteration 2 (DR-009, DR-013, DD-009):** SPA serving is controlled by `SERVE_CLIENT` (independent of `NODE_ENV`). `Origin` is required on all non-GET/HEAD requests, and the JSON content type only when there is a body | Proposed | No CORS, and strict cookies work. E2E runs without `NODE_ENV=production`. Hosting the SPA on a separate CDN or origin later requires CORS, `SameSite=None` and an explicit CSRF token |
| ADR-004 | PostgreSQL access via `pg` with hand-written parameterised SQL and plain SQL migrations (no ORM). **Iteration 2 (DR-002, DD-008):** the pool has `connectionTimeoutMillis` 3000, `statement_timeout` 5000, `idleTimeoutMillis` 30000, `max` 10 and a non-exiting `error` listener, and connectivity errors map to 503 | Proposed | Minimal dependencies and explicit SQL. Schema changes need hand-written migrations, and queries are reviewed manually. Outages give fast 503s, not crashes or hangs |
| ADR-005 | Password hashing with built-in `crypto.scrypt` (N=2^16, r=8, p=2) in a self-describing encoded string. **Iteration 2 (DR-003, DD-007):** explicit `maxmem` of 128 MiB, tested with the production parameters | Proposed | No native addon. The parameters can be raised later with rehash-on-login, with `maxmem` adjusted to stay above 128·N·r. Switching to Argon2id later is possible through the same encoded-prefix scheme |
| ADR-006 | Money stored and computed as integer paise, and the server is the single source of truth for cart totals and the header count. **Iteration 2 (DR-006, DD-010):** line totals as `price_minor::bigint * quantity`, `COALESCE`d sums and explicit `Number()` conversion of `bigint` and `numeric` strings in repository mappers | Proposed | No rounding errors and no int4 overflow. The header count and the Cart page always agree (FR-024, FR-029). The client never computes totals. Mapper tests guard the conversions |
| ADR-007 | Cart line uniqueness enforced by the composite primary key (`user_id`, `product_id`) with an atomic `ON CONFLICT DO UPDATE` increment. **Iteration 2 (DR-015, DD-002, DD-011):** the increment is conditional (`WHERE cart_items.quantity < MAX_LINE_QUANTITY RETURNING quantity`), no row means 409, and the CHECK is a backstop | Proposed | FR-025 and the cap hold even under double-clicks or concurrent requests, without mapping constraint names to business codes. A per-variant cart (size or colour) in future would need a key change |
| ADR-008 | **New in iteration 2 (DR-001, DD-001):** auth rate limiting with `express-rate-limit` and its default **in-memory, per-process store**, keyed by client IP as resolved through `TRUST_PROXY` | Proposed | No extra infrastructure for v1. Counters reset on restart, and a multi-instance deployment would need a shared store (for example a PostgreSQL- or Redis-backed store), which is a deliberate later change |

## 13. Requirements Traceability
| Req ID | Component(s) | Notes |
|---|---|---|
| FR-001 | AppRouter, ProtectedRoute, AuthContext | Unknown or protected routes redirect to `/login` when there is no session |
| FR-002 | LoginPage, FormField | Input labelled "Username" (type email), password input `type="password"` |
| FR-003 | LoginPage, AppRouter | `<Link to="/signup">`, client-side navigation |
| FR-004 | LoginPage, shared `loginSchema` | No request on empty fields |
| FR-005 | LoginPage, AuthContext, AuthService, SessionRepository, PasswordHasher | Session cookie set, navigate to `/` or `state.from`. scrypt `maxmem` set so hashing works (DR-003) |
| FR-006 | AuthService, errorHandler, HttpClient, shared `messages` | Same 401 and message for unknown email and wrong password, timing equalised, no redirect on this code (DR-004) |
| FR-007 | shared `loginSchema`/`signupSchema`, UserRepository | Email normalised (trim, lowercase, A-9) and used as the username |
| FR-008 | SignupPage, FormField | Five inputs and Submit |
| FR-009 | shared `signupSchema`, SignupPage, `validate` middleware | Same rules client and server |
| FR-010 | AuthService, UserRepository, errorHandler | Unique email plus `23505` mapped to 409. No email in logs (DR-016) |
| FR-011 | AuthService, PasswordHasher, UserRepository, SignupPage | 201, then `/login` with success message |
| FR-012 | SignupPage | `<Link to="/login">` |
| FR-013 | Header, AuthContext, `GET /api/auth/me` | `firstName` from the users table |
| FR-014 | Header, CartContext, shared `brand` | Display-only search input with no handler that filters. Brand name pending human (DD-003) |
| FR-015 | CatalogRepository, Catalog routes, CategoryBar, seed script | Exactly 5 categories read from the database in `sort_order`. Test-only categories live in fixtures (DR-007) |
| FR-016 | HomePage, CategoryBar, Catalog routes | `?category=` filter, "All" option, no reload |
| FR-017 | ProductGrid, ProductCard, `formatInr` | CSS Grid responsive cards |
| FR-018 | Banner | Own static SVG banner |
| FR-019 | `products` table (`slug` UNIQUE), seed script | At least 5 complete products per category, idempotent upsert on slug (DR-007), verified by test (AC-028) |
| FR-020 | HomePage, shared `messages`, test fixtures (empty category) | Empty array renders the message (DR-007) |
| FR-021 | AuthService.logout, SessionRepository, AuthContext, HttpClient | Current session row deleted, cookie cleared (DD-013) |
| FR-022 | ProtectedRoute, requireAuth | Client redirect with `state.from` plus server 401 |
| FR-023 | ProductCard, CartContext, CartService, CartRepository | `POST /api/cart/items` adds 1. Button disabled while in flight (DR-005) |
| FR-024 | CartContext, Header, Toast | Response `CartDto.totalQuantity` updates the header immediately. Latest response wins (DR-005) |
| FR-025 | CartRepository (conditional `ON CONFLICT`), `cart_items` PK | ADR-007, DR-015 |
| FR-026 | `cart_items` table, CartService | Stored per user, independent of sessions |
| FR-027 | Header, AppRouter | `<Link to="/cart">` |
| FR-028 | CartPage, CartLine, CartService, CartRepository | Server-computed `lineTotalMinor` as `bigint`, converted in the mapper (DR-006) |
| FR-029 | CartPage, CartService, CartRepository | `totalQuantity` equals the header count, `totalAmountMinor` in INR, `COALESCE` to 0 (DR-006) |
| FR-030 | CartLine, CartContext, CartService, `updateQuantitySchema`, `MAX_LINE_QUANTITY` | − disabled at 1, + at 99, per-line serialisation (DR-005, DR-015) |
| FR-031 | CartPage, shared `messages` | Empty state with Continue Shopping |
| FR-032 | CartPage | `<Link to="/">` |
| FR-033 | All client pages (absence), `scope-guard.spec.ts` | No checkout or payment route, component or endpoint |
| FR-034 | shared `brand`, `client/public/images` (original SVGs and README), Banner, Header, seed-data (fictional names) | DR-021, DD-003 |
| FR-035 | SessionRepository (fixed `expires_at`), requireAuth, HttpClient (`UNAUTHENTICATED` only), AppRouter (expired message, return-to), `testDb.expireSession` | No sliding renewal (ADR-002, DD-005). Expiry tested without waiting (DR-008, DR-012) |
| NFR-001 | PasswordHasher (`maxmem`), AuthService, Logger redaction | Scan test for the plain-text password in DB, responses and logs. Production-parameter hash test (DR-003) |
| NFR-002 | shared schemas, `validate` middleware, `errorHandler` (parse and size errors), all repositories (`pg` placeholders) | Injection, bypass, malformed-JSON and oversize tests (AC-033, DR-014) |
| NFR-003 | requireAuth, SessionRepository, CartService, CartRepository, `sameOrigin`, `authRateLimiter` | Own-cart scoping, fixed 1-hour expiry with a no-sliding assertion, CSRF rule (DR-013), brute-force limit (DR-001) |
| NFR-004 | Config, Logger, `.env.example`, `.gitignore`, `tools/secret-scan.test.ts`, `DATABASE_URL` log-scan test | Env var names only, no signing secret needed, secret-scan test provided (DR-010) |
| NFR-005 | CatalogRepository (indexed), CartRepository (single conditional upsert), ProductCard (lazy images), 100-product fixture | Timed integration test with 100 products (DR-007) |
| NFR-006 | CSS Modules layout, Header, CategoryBar, ProductGrid, `responsive.spec.ts` | 360 px and 1280 px |
| NFR-007 | All pages and components (labels, alt, keyboard), Toast/ErrorBanner `aria-live`, `a11y.spec.ts` | 0 critical or serious axe violations |
| NFR-008 | Vitest suites (shared, server, client), Supertest integration, `testDb` helper and fixtures, `shopper-flow.spec.ts` | E2E sign-up, login, add to cart, cart page. Guarded test database (DR-008) |
| NFR-009 | errorHandler, DbPool (timeouts, error listener), `/api/health`, HttpClient, ErrorBanner, Toast, `authRateLimiter`, shared `messages` | Fixed safe messages, no stack, SQL or paths. Fast 503 on outage (DR-002). 429 friendly message (DR-001) |
| NFR-010 | ProductCard, CatalogRepository mapper (`rating` to `number or null`), nullable `rating`/`image_url`, `placeholder.svg`, test fixtures with null rating and image | "Not Found" rating and placeholder with alt text. Fixtures, not the delivered seed (DR-006, DR-007) |

All 35 FRs (FR-001 to FR-035) and 10 NFRs (NFR-001 to NFR-010) are mapped. Untraced requirements: none.
