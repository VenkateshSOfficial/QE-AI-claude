---
artifact: "architecture.md"
feature_id: "EPMEDUAI-2671"
stage: 2
stage_id: "architecture"
stage_name: "Architecture"
generated_by: "solution-architect"
status: "Approved"
iteration: 1
created_at: "2026-12-19T13:57:54Z"
updated_at: "2026-12-19T14:03:58Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T14:03:58Z"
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
---
# Architecture

> Stage 2 · Produced by `solution-architect` · Input: approved requirements.md

## 1. Overview
The application is a classic three-tier web system: a **React + TypeScript single-page application** (client-side routing, no full page reloads), a **Node.js + Express + TypeScript REST API** under `/api`, and a **PostgreSQL** database holding users, sessions, categories, products and per-user carts (constraints C-1 to C-3). It runs as **one origin**: in production Express serves the built SPA and the API from the same host, and in development the Vite dev server proxies `/api` to Express. Same-origin means no CORS, and the session can be a strict `httpOnly` cookie. Authentication uses an **opaque random session token** in a `SameSite=Strict`, `httpOnly` cookie. The server stores only a SHA-256 hash of the token, with a fixed `expires_at = login time + 1 hour` that is never extended (FR-035, NFR-003). Logout deletes the row, so revocation is immediate (FR-021). Validation rules sit in one **shared** workspace package (zod schemas) used by both the client and the server, so the two sides cannot drift apart (NFR-002). The key trade-off: a server-side session lookup on each request costs one indexed query but gives real revocation and needs no signing secret, which we prefer over stateless JWTs.

The application lives in its own folder `../application` (applicationDir), which is greenfield: no code exists there yet.

## 2. Architectural Drivers
| Driver | Source (Req ID) | Architectural response |
|---|---|---|
| Passwords never stored or exposed in plain text | NFR-001, AC-018 | `PasswordHasher` uses Node built-in `crypto.scrypt` with a per-user random salt. Only the encoded hash is persisted. The logger redacts `password`, `confirmPassword`, `cookie` and `set-cookie`, and DTO mappers never include `password_hash` |
| No SQL injection, validation on both sides | NFR-002, AC-033 | All SQL goes through `pg` parameterised queries in repository modules (no string concatenation). The same zod schemas from `shared/` run in client forms and in the server `validate` middleware, so a request that bypasses the client gets a 400 and creates 0 records |
| Fixed 1-hour session, own-cart-only access | NFR-003, FR-035, AC-032, AC-034 | Opaque session token in an `httpOnly` cookie. The `sessions.expires_at` value is set once at login and never updated. `requireAuth` resolves the `userId` from the session. Cart endpoints never accept a user id, and every cart query is scoped `WHERE user_id = $sessionUserId` |
| Secrets only from environment variables | NFR-004 | `Config` reads env var **names** (`DATABASE_URL`, …) and validates them at startup. A committed `.env.example` lists names with fake placeholders, `.env` is git-ignored, and no signing secret is needed (opaque tokens) |
| Home page in 3 s with 100 products, Add to Cart in 1 s | NFR-005 | One indexed query per page (`products.category_id` index). There is no pagination at this size. Add to Cart is one atomic `INSERT … ON CONFLICT DO UPDATE` plus one summary query. Images use `loading="lazy"` with fixed dimensions |
| Responsive at 360 px and 1280 px | NFR-006 | CSS Modules with a CSS Grid `repeat(auto-fill, minmax(…))` product grid, a header that wraps, and a category bar that scrolls inside its own container (no page-level horizontal scroll) |
| Accessibility: labels, keyboard, alt text, 0 critical/serious violations | NFR-007 | Semantic HTML (`form`, `label`, `button`, `nav`, `main`), `aria-live` regions for toasts and errors, alt text on every image (including the placeholder), and Playwright + axe scans in CI |
| Unit tests and one E2E flow | NFR-008 | Vitest for shared, server and client. Supertest drives the API against a real PostgreSQL. Playwright runs the sign-up, login, add to cart and cart page E2E flow |
| Friendly errors, no technical details shown | NFR-009, AC-035 | A central Express `errorHandler` maps every error to `{ error: { code, message } }` with fixed user-facing text. The client `HttpClient` maps network errors, timeouts and 5xx responses to one generic message. Pages keep their last good state |
| Missing rating or image shows "Not Found" or a placeholder | NFR-010, AC-036 | `products.rating` and `products.image_url` are nullable. `ProductCard` renders "Not Found" for a null rating and `placeholder.svg` (with alt text) for a null URL or an image load error |
| No checkout or payment anywhere, own branding only | FR-033, FR-034, AC-015, AC-031 | There is no checkout route, component or endpoint. An E2E test asserts that no checkout, buy, order or payment text appears on any page. All assets are original or free-to-use and live in `client/public/images/`. The brand name is one constant |
| Email is the username, compared case-insensitively | FR-007, FR-010, A-9 | The shared schema trims and lowercases the email. The `users.email` column has a unique constraint on the normalised value, and a race on sign-up is caught as PostgreSQL error `23505` and mapped to 409 |

## 3. Context Diagram
```mermaid
flowchart LR
  shopper(["Shopper (browser, desktop or mobile)"]) -->|"HTTPS: pages and JSON API"| system["E-Commerce Web Application (SPA + REST API)"]
  system -->|"SQL over TCP, parameterised"| db[("PostgreSQL")]
  operator(["Developer / operator"]) -->|"sets environment variables, runs migrate and seed"| system
  env[["Environment variables (DATABASE_URL, PORT, NODE_ENV, APP_ORIGIN, LOG_LEVEL)"]] -.->|"read at startup"| system
```
There are no external third-party systems. There is no payment gateway (out of scope), no email service and no CDN. Product images are static files served by the application itself.

## 4. Component Diagram
```mermaid
flowchart TB
  subgraph app["E-Commerce Web Application (../application)"]
    subgraph client["client: React + TypeScript SPA"]
      Router["AppRouter and ProtectedRoute"]
      Pages["Pages: Login, Signup, Home, Cart"]
      UI["UI components: Header, CategoryBar, Banner, ProductCard, CartLine, Toast"]
      AuthCtx["AuthContext (current user)"]
      CartCtx["CartContext (cart summary and header count)"]
      Http["HttpClient (fetch wrapper)"]
    end
    subgraph shared["shared: validation and contracts"]
      Schemas["zod schemas, DTO types, error codes, messages"]
    end
    subgraph server["server: Node.js + Express + TypeScript"]
      MW["Middleware: helmet, json limit, sameOrigin, validate"]
      ReqAuth["requireAuth"]
      AuthR["Auth routes and AuthService"]
      CatR["Catalog routes"]
      CartR["Cart routes and CartService"]
      Hasher["PasswordHasher (crypto.scrypt)"]
      Repos["Repositories: User, Session, Catalog, Cart"]
      ErrH["errorHandler"]
      Log["Logger (pino, redaction)"]
      Cfg["Config (env validation)"]
      Static["Static SPA host (production)"]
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
  MW --> Schemas
  MW --> AuthR
  MW --> ReqAuth
  ReqAuth --> CatR
  ReqAuth --> CartR
  AuthR --> Hasher
  AuthR --> Repos
  CatR --> Repos
  CartR --> Repos
  ReqAuth --> Repos
  Repos --> db
  AuthR --> ErrH
  CatR --> ErrH
  CartR --> ErrH
  ErrH --> Log
  Cfg --> Repos
  Cfg --> Static
```

## 5. Components & Responsibilities
| Component | Responsibility (single) | Inputs | Outputs | Depends on |
|---|---|---|---|---|
| **client/** `AppRouter` + `ProtectedRoute` | Map URLs (`/login`, `/signup`, `/`, `/cart`) to pages and redirect visitors without a session to `/login` | URL, AuthContext state | rendered page or redirect | React Router, AuthContext |
| `LoginPage` | Collect and client-validate the email (shown as "Username") and password, then submit the login | user input | login call, field errors, "Invalid username or password" | `loginSchema`, AuthContext |
| `SignupPage` | Collect and client-validate the five sign-up fields, then submit | user input | sign-up call, per-field errors, redirect to `/login` with success message | `signupSchema`, HttpClient |
| `HomePage` | Load categories and the products of the selected category (default "All") and lay out the banner and grid | category selection | product grid, "No products found in this category", error banner | HttpClient, CategoryBar, ProductGrid |
| `CartPage` | Show the cart lines and totals, and send quantity changes and removals | CartContext | lines, totals, "Your cart is empty", Continue Shopping link | CartContext, CartLine |
| `Header` | Show the brand, the display-only search, "Hello, <First Name>", the cart icon with count, and Logout | AuthContext, CartContext | navigation, logout call | AuthContext, CartContext |
| `CategoryBar` | Render "All" plus the database categories as keyboard-accessible buttons | categories[] | selected slug | — |
| `ProductCard` | Render one product (image or placeholder, name, INR price, rating or "Not Found", Add to Cart) | ProductDto | add-to-cart event | `formatInr` |
| `CartLine` | Render one cart line with + / − (minimum 1) and Remove | CartLineDto | quantity or remove events | `formatInr` |
| `Toast` / `ErrorBanner` | Announce short confirmations and friendly errors in an `aria-live` region | message | visible and announced text | — |
| `AuthContext` | Hold the current user (`firstName`) and expose `login`, `logout` and `refresh` (`GET /api/auth/me`) | API responses | user or null | HttpClient |
| `CartContext` | Hold the server cart summary (lines, `totalQuantity`, `totalAmountMinor`) and expose add, update and remove | API responses | cart state, header count | HttpClient |
| `HttpClient` | Send JSON requests with credentials, apply a 10 s timeout, map errors to `ApiError`, and on 401 clear auth and route to `/login` | method, path, body | typed data or `ApiError` | `fetch`, AbortController |
| `formatInr` | Format integer paise as INR with no decimals (`₹24,999`) | number | string | `Intl.NumberFormat('en-IN')` |
| **shared/** `schemas` | Single definition of the validation rules: sign-up, login, add-to-cart, quantity, category slug, product id | unknown input | parsed value or field errors | zod |
| `contracts` | DTO types, `ErrorCode` enum and user-facing message constants | — | types and constants | — |
| **server/** `Config` | Read and validate env vars at startup and fail fast, naming the missing variable without printing its value | `process.env` | typed config | zod |
| `Logger` | Structured JSON logs with redaction of secret-bearing fields | log events | stdout lines | pino |
| `sameOrigin` middleware | Reject state-changing requests whose `Origin` is not `APP_ORIGIN` or whose content type is not `application/json` (CSRF defence) | request headers | next() or 403 | Config |
| `validate` middleware | Parse the request body, params and query with a shared schema, and return 400 with per-field errors on failure | request, schema | `req.valid` or 400 | shared schemas |
| `requireAuth` middleware | Resolve the `sid` cookie to a live session (`expires_at > now()`) and attach `userId`, otherwise 401 and clear the cookie | cookie | `req.userId` or 401 | SessionRepository |
| `AuthService` | Sign up (normalise, duplicate check, hash, insert), log in (verify, create session), log out (delete session), and return the current user | validated DTOs | user DTO, session token | UserRepository, SessionRepository, PasswordHasher |
| `PasswordHasher` | Hash and verify passwords with scrypt and a per-user salt, using a constant-time compare | password, stored hash | hash string, boolean | `node:crypto` |
| `Catalog routes` | Serve categories and products (optionally filtered by category slug) | slug | CategoryDto[], ProductDto[] | CatalogRepository |
| `CartService` | Add 1 (upsert), set a quantity (1–99), remove a line, and build the cart summary for the session user only | userId, productId, quantity | CartDto | CartRepository, CatalogRepository |
| `UserRepository` | SQL for `users` | parameters | rows | DbPool |
| `SessionRepository` | SQL for `sessions` (create with fixed expiry, find live by token hash, delete, purge expired) | token hash, userId | rows | DbPool |
| `CatalogRepository` | SQL for `categories` and `products` | slug or id | rows | DbPool |
| `CartRepository` | SQL for `cart_items`, always with a `user_id` predicate | userId, productId, quantity | rows | DbPool |
| `DbPool` | A single `pg.Pool` built from `DATABASE_URL` | Config | pooled connections | pg |
| `errorHandler` | Map `AppError`, validation errors, PostgreSQL errors and unknown errors to the HTTP status and the safe `{ error: { code, message, fields? } }`, and log the details server-side only | error | JSON response | Logger |
| `Static SPA host` | In production, serve `client/dist` and fall back to `index.html` for non-`/api` GET routes | request | static file | Config |
| `migrate` script | Apply the ordered SQL files in `server/src/db/migrations/` once each, tracked in `schema_migrations` | SQL files | schema | DbPool |
| `seed` script | Idempotently upsert the 5 categories and at least 25 products (at least 5 per category) | seed data | rows | DbPool |

## 6. Data Flow
**6a. Login and Home page load**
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
    A->>A: sameOrigin and validate with loginSchema
    A->>S: login(email, password)
    S->>DB: SELECT id, first_name, password_hash FROM users WHERE email = $1
    alt user found and password verifies
      S->>DB: INSERT INTO sessions (token_hash, user_id, expires_at = now + 1 hour)
      S-->>A: firstName and raw token
      A-->>C: 200 with firstName, Set-Cookie sid (HttpOnly, SameSite=Strict, Max-Age 3600)
      C->>A: GET /api/categories, GET /api/products, GET /api/cart
      A->>DB: requireAuth session lookup, then catalog and cart queries
      DB-->>A: rows
      A-->>C: categories, products, cart summary
      C-->>U: Home page with "Hello, First Name" and the header cart count
    else unknown email or wrong password
      S->>S: verify against a dummy hash to equalise timing
      S-->>A: InvalidCredentials
      A-->>C: 401 INVALID_CREDENTIALS
      C-->>U: "Invalid username or password"
    end
  end
```

**6b. Add to Cart, including session expiry and API failure**
```mermaid
sequenceDiagram
  actor U as Shopper
  participant C as SPA (ProductCard, CartContext, HttpClient)
  participant A as Express API (requireAuth)
  participant K as CartService
  participant DB as PostgreSQL
  U->>C: click Add to Cart on a product
  C->>A: POST /api/cart/items with productId, cookie sid
  A->>DB: SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()
  alt session live
    A->>K: addOne(userId, productId)
    K->>DB: INSERT INTO cart_items ... ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = quantity + 1
    alt product exists and quantity is below 99
      K->>DB: SELECT cart lines and totals WHERE user_id = $1
      K-->>A: CartDto with totalQuantity
      A-->>C: 200 CartDto
      C-->>U: toast "Added to cart", header count updated without reload
    else product id unknown
      A-->>C: 404 PRODUCT_NOT_FOUND
      C-->>U: friendly error, page stays usable
    end
  else no session or expired after 1 hour
    A-->>C: 401 UNAUTHENTICATED and cookie cleared
    C->>C: clear AuthContext and CartContext
    C-->>U: Login page, item not added
  else database unavailable or timeout
    A-->>C: 503 SERVICE_UNAVAILABLE with a generic message only
    C-->>U: "Something went wrong. Please try again.", page stays usable
  end
```

**Narrative: main flows**
1. **Sign-up.** `SignupPage` validates with `signupSchema` (all fields required, email format, password at least 8 characters with a letter and a number, confirm matches). It sends `POST /api/auth/signup`. The server re-validates, normalises the email (trim, lowercase), hashes the password, and inserts the user. It returns 201, and the client navigates to `/login` and shows "Account created. Please log in." (FR-008 to FR-011). No session is created (A-13).
2. **Login.** See 6a. On success, `AuthContext` stores `firstName`, `CartContext` loads `GET /api/cart`, and the router opens `/` (FR-005, FR-013).
3. **App start or deep link.** `AuthContext.refresh()` calls `GET /api/auth/me`. A 200 renders the protected route, and a 401 makes `ProtectedRoute` redirect to `/login` (FR-001, FR-022).
4. **Browse.** `HomePage` loads `GET /api/categories` and `GET /api/products` ("All" by default, A-11). Clicking a category calls `GET /api/products?category=<slug>` and re-renders the grid with no full page reload. An empty list shows "No products found in this category" (FR-015 to FR-020).
5. **Add to Cart.** See 6b. The server is the single source of truth for quantities and totals, and every mutation returns the full `CartDto`, so the header count and the Cart page always agree (FR-023 to FR-025, FR-029).
6. **Cart page.** `CartPage` renders from `CartContext`. + / − calls `PATCH /api/cart/items/:productId` with the new quantity. The − button is disabled at 1, and the server also rejects 0. Remove calls `DELETE /api/cart/items/:productId` (FR-027 to FR-032).
7. **Logout.** `POST /api/auth/logout` deletes the session row and clears the cookie. The client clears both contexts and navigates to `/login`. Any later protected call returns 401 (FR-021).

**Narrative: main failure flows**
- F1. Invalid credentials: the server returns 401 `INVALID_CREDENTIALS` with the same message and timing for an unknown email and a wrong password (FR-006, AC-019).
- F2. Duplicate email: the server returns 409 `EMAIL_EXISTS`, including when two sign-ups race (unique violation `23505`) (FR-010).
- F3. Session expired or missing: any protected endpoint returns 401, and `HttpClient` routes to `/login` without performing the action (FR-035, AC-032).
- F4. API or network failure: `ErrorBanner` or `Toast` shows a generic message and the page keeps its current state (NFR-009, AC-035).
- F5. Bypassed client validation: the server returns 400 `VALIDATION_ERROR` with per-field messages and writes nothing (NFR-002, AC-033).

## 7. Technology Choices
The application folder is greenfield, so there is no existing stack to reuse beyond the confirmed constraints C-1 to C-3. Exact versions are pinned during impl-plan to the then-current maintained releases (secure-coding rule).

| Concern | Choice | Alternatives considered | Rationale |
|---|---|---|---|
| Runtime | Node.js, current Active LTS line, pinned via `.nvmrc` and `engines` | Bun, Deno | Confirmed constraint C-3. LTS gives security support. Built-in `fetch`, `crypto.scrypt` and `crypto.randomBytes` remove dependencies |
| Language | TypeScript (strict) for client, server and shared | JavaScript with JSDoc | Confirmed by C-1 and C-3. Shared DTO types across tiers |
| Repo structure | One repo, **npm workspaces** (`shared`, `server`, `client`) | Two separate repos; pnpm or Turborepo monorepo | Shared schemas without publishing packages. npm ships with Node, so no extra tool |
| API framework | Express 5 | Fastify, NestJS | Confirmed constraint C-3. Express 5 forwards rejected promises from async handlers to the error middleware, which simplifies the error handling |
| Database driver | `pg` (node-postgres) with hand-written parameterised SQL in repositories | Prisma, Drizzle, Knex, TypeORM | Five small tables and about 15 queries. Gives the `ON CONFLICT` upsert directly, has the smallest dependency footprint, and makes parameterisation easy to verify in code review (NFR-002) |
| Migrations | Plain ordered `.sql` files plus a small `migrate` script with a `schema_migrations` table | node-pg-migrate, Prisma Migrate | One initial migration, no extra dependency, and the SQL is reviewable |
| Validation | zod schemas in `shared/` | Joi, express-validator, hand-written checks | One rule set runs in the browser and on the server (NFR-002). It infers TS types and also validates env config |
| Password hashing | Node built-in `crypto.scrypt`, N=2^16, r=8, p=2, 16-byte random salt, 64-byte key, encoded as `scrypt$N$r$p$salt$hash` | `argon2` (native addon), `bcrypt`/`bcryptjs` | OWASP lists scrypt as the recommended option when Argon2id is not available and lists these parameters as equivalent to its N=2^17, p=1 baseline, at half the peak memory. No native addon to build on Windows or CI. Bcrypt is "legacy only" per OWASP and truncates at 72 bytes. The parameters are stored in the hash string, so they can be raised later |
| Session | Opaque 32-byte random token in an `httpOnly` cookie, SHA-256 hash stored in the `sessions` table with a fixed `expires_at` | JWT in a cookie; `express-session` with `connect-pg-simple` | Immediate revocation on logout (FR-021), no signing secret to manage (NFR-004), and a fixed expiry is trivial (NFR-003). `express-session` defaults to rolling or sliding behaviour and adds 2 dependencies. See ADR-002 |
| Cookie parsing | `cookie-parser` | Manual header parsing | Small, maintained Express middleware, and avoids hand-written parsing bugs |
| Security headers | `helmet` | Hand-set headers | One line gives a CSP, `X-Content-Type-Options`, frame denial and so on. It is well maintained |
| Logging | `pino` with `redact` paths | `console` wrapper, winston | Built-in redaction of `req.headers.cookie`, `*.password`, `*.confirmPassword` and `res.headers["set-cookie"]` (NFR-001, NFR-004), and it is fast |
| SPA build | Vite + `@vitejs/plugin-react` | Create React App (deprecated), Next.js, webpack | Fast dev server with a `/api` proxy (same origin). Next.js server rendering is unnecessary under C-1 |
| UI library | React (current major) | — | Confirmed constraint C-1 |
| Routing | React Router (declarative mode) | TanStack Router, hand-written router | De-facto standard for client-side routing (C-1), with simple protected-route patterns |
| Client state | React Context (`AuthContext`, `CartContext`) | Redux Toolkit, Zustand, TanStack Query | Only two small pieces of global state, so no extra dependency |
| Styling | CSS Modules (built into Vite) | Tailwind CSS, MUI | Zero dependencies. Full control of our own branding (FR-034). Grid and media queries meet NFR-006 |
| Money | Integer paise (`price_minor`), formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` | `numeric` with JS floats, decimal.js | No floating-point rounding in line or cart totals, and no dependency |
| Unit and API tests | Vitest (all workspaces), Supertest, React Testing Library, jsdom, run against a real PostgreSQL test database | Jest; pg-mem | Vitest is Vite-native with one runner for everything. pg-mem does not faithfully support `ON CONFLICT` or the constraints, so tests use a real database |
| E2E, accessibility, responsive | Playwright + `@axe-core/playwright` | Cypress, Pa11y | One tool covers the E2E flow (NFR-008), the 360 px and 1280 px viewports (NFR-006) and the axe scan (NFR-007) |
| Local database | `docker-compose.yml` with the official `postgres` image (password read from an env var, none committed) or any reachable PostgreSQL via `DATABASE_URL` | Testcontainers | Optional convenience that does not force Docker on developers |

References consulted: OWASP Password Storage Cheat Sheet (https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) for the scrypt, Argon2id and bcrypt guidance. Other choices are based on the approved requirements and constraints.

## 8. Interfaces & Contracts

### 8.1 Folder layout (`../application`, branch `feature/epmeduai-2671`)
```text
application/
  package.json              # npm workspaces: shared, server, client; scripts: dev, build, test, test:e2e, db:migrate, db:seed, lint
  package-lock.json
  .nvmrc                    # Node LTS major
  .gitignore                # node_modules, dist, .env, coverage, playwright-report, test-results
  .env.example              # variable NAMES with fake placeholders only, e.g. DATABASE_URL=postgres://example-user:example-password@localhost:5432/shop
  docker-compose.yml        # optional local PostgreSQL; POSTGRES_PASSWORD taken from the environment
  tsconfig.base.json
  README.md                 # setup, env var names, migrate/seed, run, test
  shared/
    package.json
    src/
      schemas/auth.ts       # signupSchema, loginSchema, emailSchema (trim + lowercase)
      schemas/cart.ts       # addToCartSchema, updateQuantitySchema, productIdParam
      schemas/catalog.ts    # categoryQuerySchema
      contracts.ts          # DTO types, ErrorCode
      messages.ts           # all user-facing strings (FR-004, FR-006, FR-010, FR-011, FR-020, FR-031, NFR-009)
      brand.ts              # BRAND_NAME and logo path (single place, FR-034)
      index.ts
    test/
  server/
    package.json
    tsconfig.json
    src/
      index.ts              # bootstrap: loadConfig, create pool, createApp, listen
      app.ts                # createApp(deps): middleware order, routers, static host, errorHandler
      config.ts
      logger.ts
      errors.ts             # AppError(code, status)
      middleware/ sameOrigin.ts, validate.ts, requireAuth.ts, errorHandler.ts
      auth/ auth.routes.ts, auth.service.ts, password.ts
      catalog/ catalog.routes.ts
      cart/ cart.routes.ts, cart.service.ts
      db/
        pool.ts
        repositories/ user.repo.ts, session.repo.ts, catalog.repo.ts, cart.repo.ts
        migrations/ 001_init.sql
        migrate.ts
        seed.ts
        seed-data.ts        # 5 categories, >= 5 products each, image paths, seeded ratings (A-10), some null rating/image rows for NFR-010 tests
    test/
      unit/                 # password, services with fake repos, errorHandler, config
      integration/          # supertest against real PostgreSQL (auth, catalog, cart, authorisation, expiry, injection)
  client/
    package.json
    tsconfig.json
    vite.config.ts          # dev proxy /api -> http://localhost:${PORT}
    index.html
    public/images/          # own logo.svg, banner, product images (free-to-use), placeholder.svg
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
    playwright.config.ts    # starts server with built client; viewports 1280 and 360
    tests/
      shopper-flow.spec.ts  # sign-up -> login -> add to cart -> cart page (NFR-008)
      a11y.spec.ts          # axe on Login, Sign-up, Home, Cart (NFR-007)
      responsive.spec.ts    # no horizontal scroll at 360 and 1280 (NFR-006)
      scope-guard.spec.ts   # no checkout/buy/order/payment text or route (FR-033)
      session.spec.ts       # logout and expiry redirect (FR-021, FR-022, FR-035)
```

### 8.2 Configuration (environment variable names only)
| Name | Required | Default | Used by |
|---|---|---|---|
| `DATABASE_URL` | yes | — (startup aborts if missing) | DbPool, migrate, seed |
| `PORT` | no | `3000` | server listen, Vite proxy |
| `NODE_ENV` | no | `development` | cookie `Secure` flag and static host when `production` |
| `APP_ORIGIN` | no | `http://localhost:5173` in development, required in production | `sameOrigin` middleware |
| `LOG_LEVEL` | no | `info` | Logger |

### 8.3 REST API (`/api`, JSON only, request body limit 10 kb)
All error responses share one shape: `{ "error": { "code": ErrorCode, "message": string, "fields"?: { [field]: string } } }`. Authenticated endpoints need the `sid` cookie. State-changing endpoints need `Content-Type: application/json` and an `Origin` equal to `APP_ORIGIN`.

| Method and path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/signup` | no | `{ firstName, lastName, email, password, confirmPassword }` | 201 `{ message: "Account created. Please log in." }` | 400 `VALIDATION_ERROR` (fields), 409 `EMAIL_EXISTS` |
| `POST /api/auth/login` | no | `{ email, password }` (the UI labels email as "Username") | 200 `{ user: { firstName } }` + `Set-Cookie: sid` | 400 `VALIDATION_ERROR`, 401 `INVALID_CREDENTIALS` |
| `POST /api/auth/logout` | optional | `{}` | 204, cookie cleared | — (idempotent) |
| `GET /api/auth/me` | yes | — | 200 `{ user: { firstName } }` | 401 `UNAUTHENTICATED` |
| `GET /api/categories` | yes | — | 200 `CategoryDto[]` `{ id, slug, name }`, ordered by `sort_order` | 401 |
| `GET /api/products?category=<slug>` | yes | optional `category` (`^[a-z0-9-]{1,40}$`), omitted means "All" | 200 `ProductDto[]` `{ id, name, priceMinor, rating: number or null, imageUrl: string or null, imageAlt }`; unknown or empty category gives `[]` | 400, 401 |
| `GET /api/cart` | yes | — | 200 `CartDto` | 401 |
| `POST /api/cart/items` | yes | `{ productId: positive int }` | 200 `CartDto` | 400, 401, 404 `PRODUCT_NOT_FOUND`, 409 `QUANTITY_LIMIT` |
| `PATCH /api/cart/items/:productId` | yes | `{ quantity: int 1..99 }` | 200 `CartDto` | 400, 401, 404 `CART_ITEM_NOT_FOUND` |
| `DELETE /api/cart/items/:productId` | yes | — | 200 `CartDto` | 400, 401, 404 `CART_ITEM_NOT_FOUND` |
| `GET /api/health` | no | — | 200 `{ status: "ok" }` (used by E2E start-up wait) | 503 |

`CartDto = { items: { productId, name, imageUrl: string or null, imageAlt, unitPriceMinor, quantity, lineTotalMinor }[], totalQuantity, totalAmountMinor }`. The server computes `totalQuantity` (the sum of quantities, Q7) and every amount.

`ErrorCode = VALIDATION_ERROR | INVALID_CREDENTIALS | EMAIL_EXISTS | UNAUTHENTICATED | FORBIDDEN_ORIGIN | PRODUCT_NOT_FOUND | CART_ITEM_NOT_FOUND | QUANTITY_LIMIT | NOT_FOUND | SERVICE_UNAVAILABLE | INTERNAL_ERROR`.

### 8.4 Key server signatures
```ts
// shared
export const signupSchema: z.ZodType<SignupInput>;   // firstName/lastName 1..50 trimmed; email <= 254 trimmed+lowercased; password 8..128 with a letter and a digit; confirmPassword equal
export const loginSchema: z.ZodType<LoginInput>;     // email, password required (non-empty)
// server
export function loadConfig(env: NodeJS.ProcessEnv): Config;               // throws ConfigError naming the variable
export function createApp(deps: { config: Config; pool: Pool; logger: Logger }): Express;
export function hashPassword(plain: string): Promise<string>;
export function verifyPassword(plain: string, encoded: string): Promise<boolean>;
export class AuthService { signup(i: SignupInput): Promise<void>; login(i: LoginInput): Promise<{ token: string; user: UserDto }>; logout(token: string): Promise<void>; me(userId: string): Promise<UserDto>; }
export class CartService { get(userId: string): Promise<CartDto>; addOne(userId: string, productId: number): Promise<CartDto>; setQuantity(userId: string, productId: number, q: number): Promise<CartDto>; remove(userId: string, productId: number): Promise<CartDto>; }
// client
export function request<T>(method: 'GET'|'POST'|'PATCH'|'DELETE', path: string, body?: unknown): Promise<T>; // throws ApiError { status, code, message, fields? }
```

### 8.5 Database schema (`001_init.sql`)
| Table | Columns and constraints |
|---|---|
| `users` | `id uuid PK default gen_random_uuid()`, `first_name varchar(50) NOT NULL`, `last_name varchar(50) NOT NULL`, `email varchar(254) NOT NULL UNIQUE` (stored normalised), `password_hash text NOT NULL`, `created_at timestamptz NOT NULL default now()` |
| `sessions` | `token_hash char(64) PK`, `user_id uuid NOT NULL FK users ON DELETE CASCADE`, `created_at timestamptz NOT NULL default now()`, `expires_at timestamptz NOT NULL` (never updated), index on `user_id` |
| `categories` | `id smallint identity PK`, `slug varchar(40) NOT NULL UNIQUE`, `name varchar(60) NOT NULL`, `sort_order smallint NOT NULL` |
| `products` | `id integer identity PK`, `category_id smallint NOT NULL FK categories`, `name varchar(120) NOT NULL`, `price_minor integer NOT NULL CHECK (price_minor >= 0)`, `rating numeric(2,1) NULL CHECK (rating BETWEEN 0 AND 5)`, `image_url text NULL`, `image_alt varchar(160) NOT NULL`, index on `category_id` |
| `cart_items` | `user_id uuid FK users ON DELETE CASCADE`, `product_id integer FK products`, `quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99)`, `added_at`, `updated_at`, **PK (`user_id`, `product_id`)** (one line per product, FR-025) |
| `schema_migrations` | `name text PK`, `applied_at timestamptz` |

The seed holds the categories in the order Mobiles, Laptops, TVs, Headphones, Watches (A-11), with at least 5 products each and INR prices in paise.

### 8.6 Session cookie
`sid=<base64url 32 random bytes>; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600; Secure` (`Secure` only when `NODE_ENV=production`). The server checks `expires_at` on every request, so the browser `Max-Age` is only a convenience.

## 9. Security Considerations
- **Secrets (NFR-004).** The only secret is the database credential inside `DATABASE_URL`, read from the environment. `.env` is git-ignored, and `.env.example` and the documents hold only names and `example-…` placeholders. The opaque session design needs no signing key. `Config` errors name the missing variable and never echo values. The connection string is never logged, and the logger redacts it if an error object carries it. The `docker-compose.yml` file reads `POSTGRES_PASSWORD` from the environment with no committed default.
- **Passwords (NFR-001, AC-018).** scrypt with a per-user 16-byte salt and verification through `crypto.timingSafeEqual`. `password` and `confirmPassword` never leave the auth service: DTO mappers have no hash field, the request bodies of `/api/auth/*` are never logged, and pino redacts `*.password`, `*.confirmPassword`, `req.headers.cookie` and `res.headers["set-cookie"]`. An integration test scans the users table, the API responses and the captured logs for the plain-text test password and expects 0 hits.
- **Input validation (NFR-002, AC-033).** The client validates with the shared schemas for usability. The server re-validates every body, param and query in the `validate` middleware before any service code runs. Unknown keys are stripped, sizes are bounded (body 10 kb, names 50, email 254, password 128 so hashing cost stays bounded), and ids must be positive integers. All SQL uses `$n` placeholders, and code review rejects any template-literal SQL. React escapes all rendered text, and `dangerouslySetInnerHTML` is not used.
- **Authentication and session (NFR-003, FR-021, FR-022, FR-035).** The token comes from `crypto.randomBytes(32)` and only its SHA-256 hash is stored, so a database read does not yield usable sessions. `expires_at = now() + interval '1 hour'` is written once at login and no code path updates it (no sliding renewal). Logout deletes the row. Expired rows are purged on each login. Login returns the same message for an unknown email and a wrong password, and verifies against a dummy hash for unknown emails to avoid timing-based enumeration (FR-006).
- **Authorisation (NFR-003, AC-034).** Cart routes take no user identifier. `userId` comes only from `requireAuth`, and every cart SQL statement includes `user_id = $1`. A user can therefore never address another user's cart: the request acts on their own cart or returns 404 `CART_ITEM_NOT_FOUND`, and another user's data is never returned. An integration test with two users verifies this.
- **CSRF.** The `SameSite=Strict` cookie, the mandatory `application/json` content type on mutations (which forces a CORS preflight that the server never approves) and the `Origin` check against `APP_ORIGIN` together block cross-site requests.
- **Transport and headers.** `helmet` sets defaults with a CSP of `default-src 'self'` and `img-src 'self' data:`. In production the app must sit behind HTTPS, so cookies are `Secure`.
- **Error disclosure (NFR-009).** The `errorHandler` never sends stack traces, SQL or paths. Only fixed messages from `shared/messages.ts` reach the client.
- **Scope and branding (FR-033, FR-034).** There are no payment or checkout routes, components or dependencies, enforced by `scope-guard.spec.ts`. All images are original or free-to-use, with their source noted in `client/public/images/README.md`.
- **Dependencies.** Each dependency is justified in section 7 and pinned to an exact version with the lockfile committed. `npm audit --omit=dev` must report 0 high or critical findings at verification.

## 10. Error Handling Strategy
| Failure | Where detected | Behaviour | Req |
|---|---|---|---|
| Empty Username or Password on Login | client `loginSchema` | Field highlighted with "This field is required", no request sent | FR-004, AC-005 |
| Sign-up field empty, bad email, weak password, mismatch | client `signupSchema` | Message next to each failing field, no request sent | FR-009, AC-021 |
| Client validation bypassed | server `validate` | 400 `VALIDATION_ERROR` with `fields`, nothing written | NFR-002, AC-033 |
| Unknown email or wrong password | AuthService | 401 `INVALID_CREDENTIALS`, "Invalid username or password" | FR-006, AC-007, AC-019 |
| Email already registered (including a concurrent sign-up) | AuthService pre-check plus PostgreSQL `23505` | 409 `EMAIL_EXISTS`, "An account with this email already exists" | FR-010, AC-004 |
| No session, expired session (over 1 hour), logged out | `requireAuth` | 401 `UNAUTHENTICATED`, cookie cleared. `HttpClient` clears contexts and routes to `/login`, and the action is not performed | FR-021, FR-022, FR-035, AC-016, AC-017, AC-032 |
| Cross-site or wrong content-type mutation | `sameOrigin` | 403 `FORBIDDEN_ORIGIN`, generic message | NFR-003 |
| Product id not found on Add to Cart | CartService (FK violation `23503` or pre-check) | 404 `PRODUCT_NOT_FOUND`, friendly toast | NFR-009 |
| Quantity change for a line not in the user's cart | CartService | 404 `CART_ITEM_NOT_FOUND` (also covers attempts on another user's line) | NFR-003, AC-034 |
| Quantity below 1 | client (− disabled at 1) plus server schema | 400, quantity stays at 1 | FR-030, AC-029 |
| Quantity would exceed 99 (technical bound, A-12) | upsert `CHECK` / service | 409 `QUANTITY_LIMIT`, "Maximum quantity reached for this product" | A-12 |
| Category with no products, or unknown slug | Catalog route | 200 `[]`, client shows "No products found in this category" | FR-020, AC-009 |
| Empty cart | CartPage | "Your cart is empty" plus a Continue Shopping link | FR-031, AC-013 |
| Product rating null | ProductCard | Rating shows the literal "Not Found" | NFR-010, AC-036 |
| Product image null or fails to load (missing file) | ProductCard `onError` | `placeholder.svg` with alt text "<product name> (image Not Found)", the other fields still shown | NFR-010, AC-036 |
| Database unreachable or query timeout during a request | `errorHandler` (pg connection errors, `statement_timeout` 5 s) | 503 `SERVICE_UNAVAILABLE`. The client shows "Something went wrong. Please try again." and keeps its last state. No automatic retry of mutations (avoids double-add) | NFR-009, AC-035 |
| Network loss or no response in 10 s | `HttpClient` (AbortController) | Same generic message. GET requests may be retried by user action (Retry button on the error banner) | NFR-009 |
| Unexpected exception | `errorHandler` | 500 `INTERNAL_ERROR` with a generic message. Full details are logged server-side with redaction | NFR-009 |
| Required env var missing at startup | `loadConfig` | Process exits with code 1 and a message naming the variable (not its value) | NFR-004 |
| Database unreachable at startup | bootstrap | Logs "Database not reachable" without the URL and exits with code 1 | NFR-004, NFR-009 |
| Migration SQL file missing or fails | `migrate` | Runs in a transaction per file, rolls back, prints the file name and exits with code 1 | — |
| Built client folder missing in production | Static host | Logs a warning, serves the API only, and non-API routes return 404 `NOT_FOUND` | — |
| Unknown SPA route | `AppRouter` | Redirect to `/`, which goes to `/login` when not logged in | FR-001 |
| Unknown `/api` route | Express fallback | 404 `NOT_FOUND` JSON | NFR-009 |

"Not Found" semantics: a missing optional display value (rating, image) is rendered as the literal "Not Found" or a placeholder with "Not Found" in its alt text, never blank. Required fields (name, price, first name) are `NOT NULL` in the schema, so they cannot be missing.

## 11. Risks & Trade-offs
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Brute-force or credential-stuffing on `/api/auth/login` (no rate limit is required by the requirements) | M | M | scrypt cost slows attempts. Propose that design review decide whether to add `express-rate-limit` on `/api/auth/*` (small, maintained) |
| scrypt at 64 MiB per hash causes memory spikes under many concurrent logins | L | M | Within v1 expected load. The parameters are stored per hash and can be tuned. A concurrency limiter could be added if profiling shows pressure |
| Fixed 1-hour expiry logs users out mid-session (no sliding renewal, by decision Q8) | H | L | Expected behaviour. The cart is persisted server-side (FR-026), so nothing is lost. The redirect is clean via the 401 handler |
| E2E and integration tests need a real PostgreSQL in the developer and CI environment | M | M | `docker-compose.yml` plus a `DATABASE_URL` override. The README documents setup. The verification stage must provision a database |
| The brand name is not given in the requirements ("Not Found") | M | L | One `BRAND_NAME` constant and `logo.svg` in `shared/brand.ts`. The human or design review chooses the name, and a neutral working name is used until then |
| Image licensing for product pictures (FR-034) | M | M | Use original simple SVG illustrations or explicitly free-to-use images, with each source recorded in `client/public/images/README.md`. No marketplace imagery |
| Quantity upper bound of 99 is a technical choice, not a business rule (A-12) | L | L | Documented here. Easy to change via one `CHECK` and one schema constant |
| Hand-written SQL could introduce an injection by mistake | L | H | Repositories are the only SQL location, a code-review checklist item forbids template-literal SQL, and integration tests use injection strings (AC-033) |
| Single-origin deployment assumption | L | M | Required for the strict cookie and CSRF design. A future split-origin deployment would need CORS and a CSRF token (recorded in ADR-003) |

## 12. Architecture Decision Records
| ADR | Decision | Status | Consequences |
|---|---|---|---|
| ADR-001 | npm-workspaces monorepo in `../application` with `shared`, `server` and `client` packages, where `shared` holds the zod schemas, DTOs and messages | Proposed | One source of validation truth (NFR-002) and one install. All three packages must stay on compatible TypeScript and zod versions |
| ADR-002 | Server-side opaque sessions: a random token in an `httpOnly`, `SameSite=Strict` cookie, its SHA-256 hash in PostgreSQL `sessions`, and a fixed `expires_at` set once at login | Proposed | Immediate logout revocation and no signing secret. One indexed lookup per protected request. Moving to JWT later would change the auth middleware and logout semantics |
| ADR-003 | Single-origin deployment: Express serves the built SPA and `/api`, and Vite proxies `/api` in development | Proposed | No CORS, and strict cookies work. Hosting the SPA on a separate CDN or origin later requires CORS, `SameSite=None` and an explicit CSRF token |
| ADR-004 | PostgreSQL access via `pg` with hand-written parameterised SQL and plain SQL migrations (no ORM) | Proposed | Minimal dependencies and explicit SQL. Schema changes need hand-written migrations, and queries are reviewed manually |
| ADR-005 | Password hashing with built-in `crypto.scrypt` (N=2^16, r=8, p=2) in a self-describing encoded string | Proposed | No native addon. The parameters can be raised later with rehash-on-login. Switching to Argon2id later is possible through the same encoded-prefix scheme |
| ADR-006 | Money stored and computed as integer paise, and the server is the single source of truth for cart totals and the header count | Proposed | No rounding errors. The header count and the Cart page always agree (FR-024, FR-029). The client never computes totals |
| ADR-007 | Cart line uniqueness enforced by the composite primary key (`user_id`, `product_id`) with an atomic `ON CONFLICT DO UPDATE` increment | Proposed | FR-025 holds even under double-clicks or concurrent requests. A per-variant cart (size or colour) in future would need a key change |

## 13. Requirements Traceability
| Req ID | Component(s) | Notes |
|---|---|---|
| FR-001 | AppRouter, ProtectedRoute, AuthContext | Unknown or protected routes redirect to `/login` when there is no session |
| FR-002 | LoginPage, FormField | Input labelled "Username" (type email), password input `type="password"` |
| FR-003 | LoginPage, AppRouter | `<Link to="/signup">`, client-side navigation |
| FR-004 | LoginPage, shared `loginSchema` | No request on empty fields |
| FR-005 | LoginPage, AuthContext, AuthService, SessionRepository | Session cookie set, navigate to `/` |
| FR-006 | AuthService, errorHandler, shared `messages` | Same 401 and message for unknown email and wrong password, timing equalised |
| FR-007 | shared `loginSchema`/`signupSchema`, UserRepository | Email normalised (trim, lowercase, A-9) and used as the username |
| FR-008 | SignupPage, FormField | Five inputs and Submit |
| FR-009 | shared `signupSchema`, SignupPage, `validate` middleware | Same rules client and server |
| FR-010 | AuthService, UserRepository, errorHandler | Unique email plus `23505` mapped to 409 |
| FR-011 | AuthService, PasswordHasher, UserRepository, SignupPage | 201, then `/login` with success message |
| FR-012 | SignupPage | `<Link to="/login">` |
| FR-013 | Header, AuthContext, `GET /api/auth/me` | `firstName` from the users table |
| FR-014 | Header, CartContext, shared `brand` | Display-only search input with no handler that filters |
| FR-015 | CatalogRepository, Catalog routes, CategoryBar, seed | Categories read from the database in `sort_order` |
| FR-016 | HomePage, CategoryBar, Catalog routes | `?category=` filter, "All" option, no reload |
| FR-017 | ProductGrid, ProductCard, `formatInr` | CSS Grid responsive cards |
| FR-018 | Banner | Own static banner asset |
| FR-019 | `products` table, seed script | At least 5 per category, verified by test (AC-028) |
| FR-020 | HomePage, shared `messages` | Empty array renders the message |
| FR-021 | AuthService.logout, SessionRepository, AuthContext, HttpClient | Session row deleted, cookie cleared |
| FR-022 | ProtectedRoute, requireAuth | Client redirect plus server 401 |
| FR-023 | ProductCard, CartContext, CartService, CartRepository | `POST /api/cart/items` adds 1 |
| FR-024 | CartContext, Header, Toast | Response `CartDto.totalQuantity` updates the header immediately |
| FR-025 | CartRepository (`ON CONFLICT`), `cart_items` PK | ADR-007 |
| FR-026 | `cart_items` table, CartService | Stored per user, independent of sessions |
| FR-027 | Header, AppRouter | `<Link to="/cart">` |
| FR-028 | CartPage, CartLine, CartService | Server-computed `lineTotalMinor` |
| FR-029 | CartPage, CartService | `totalQuantity` equals the header count, `totalAmountMinor` in INR |
| FR-030 | CartLine, CartContext, CartService, `updateQuantitySchema` | − disabled at 1, server enforces 1..99 |
| FR-031 | CartPage, shared `messages` | Empty state with Continue Shopping |
| FR-032 | CartPage | `<Link to="/">` |
| FR-033 | All client pages (absence), `scope-guard.spec.ts` | No checkout or payment route, component or endpoint |
| FR-034 | shared `brand`, `client/public/images`, Banner, Header | Own assets, sources recorded |
| FR-035 | SessionRepository (fixed `expires_at`), requireAuth, HttpClient 401 handler | No sliding renewal, ADR-002 |
| NFR-001 | PasswordHasher, AuthService, Logger redaction | Scan test for the plain-text password in DB, responses and logs |
| NFR-002 | shared schemas, `validate` middleware, all repositories (`pg` placeholders) | Injection and bypass tests (AC-033) |
| NFR-003 | requireAuth, SessionRepository, CartService, CartRepository, `sameOrigin` | Own-cart scoping and fixed 1-hour expiry |
| NFR-004 | Config, Logger, `.env.example`, `.gitignore` | Env var names only, no signing secret needed |
| NFR-005 | CatalogRepository (indexed), CartRepository (single upsert), ProductCard (lazy images) | Timed integration test with 100 products |
| NFR-006 | CSS Modules layout, Header, CategoryBar, ProductGrid, `responsive.spec.ts` | 360 px and 1280 px |
| NFR-007 | All pages and components (labels, alt, keyboard), Toast/ErrorBanner `aria-live`, `a11y.spec.ts` | 0 critical or serious axe violations |
| NFR-008 | Vitest suites (shared, server, client), Supertest integration, `shopper-flow.spec.ts` | E2E sign-up, login, add to cart, cart page |
| NFR-009 | errorHandler, HttpClient, ErrorBanner, Toast, shared `messages` | Fixed safe messages, no stack, SQL or paths |
| NFR-010 | ProductCard, nullable `rating`/`image_url`, `placeholder.svg`, seed rows with nulls | "Not Found" rating and placeholder with alt text |

All 35 FRs (FR-001 to FR-035) and 10 NFRs (NFR-001 to NFR-010) are mapped. Untraced requirements: none.
