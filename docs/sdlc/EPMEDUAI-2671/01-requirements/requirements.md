---
artifact: "requirements.md"
feature_id: "EPMEDUAI-2671"
stage: 1
stage_id: "requirements"
stage_name: "Requirements"
generated_by: "requirements-analyst"
status: "Approved"
iteration: 1
created_at: "2026-12-19T13:52:13Z"
updated_at: "2026-12-19T13:57:50Z"
approved_by: "Venkatesh S"
approved_at: "2026-12-19T13:57:50Z"
source_story: "docs/user-stories/EPMEDUAI-2671.md"
timeline:
  - at: "2026-12-19T13:52:13Z"
    iteration: 1
    event: "stage started (iteration 1 draft created)"
    status: "Draft"
    actor: "orchestrator"
  - at: "2026-12-19T13:54:10Z"
    iteration: 1
    event: "clarification round 1"
    status: "Draft"
    actor: "orchestrator"
    notes: "8 questions raised (OQ-1..OQ-8), 2 blocking"
  - at: "2026-12-19T13:56:58Z"
    iteration: 1
    event: "submitted for human review (iteration 1)"
    status: "Draft"
    actor: "requirements-analyst"
    notes: "35 FR, 10 NFR, 36 AC; all 8 clarifications resolved (defaults accepted); A-9..A-14 open for review"
  - at: "2026-12-19T13:57:50Z"
    iteration: 1
    event: "approved (iteration 1)"
    status: "Approved"
    actor: "Venkatesh S (human)"
---
# Requirements Specification

> Stage 1 · Produced by `requirements-analyst` · Source of truth for every later stage.

## 1. Overview
Shoppers need a first, basic version of an e-commerce web application where they can create an account, log in, browse products by category and collect the products they are interested in on a single cart page. This feature delivers exactly four capabilities: (1) Login and Sign-up, (2) a Home page with categories and products, (3) adding products to the cart, and (4) a Cart page listing all added products. Payment and checkout of any kind are explicitly out of scope and must not appear anywhere in the application.

**Id convention.** The JIRA story numbers its items `FR-01`, `NFR-01`, `AC-01`, `OQ-1`. This document uses the framework's three-digit form, so `FR-01` becomes `FR-001`, `AC-01` becomes `AC-001`, and so on, with the same number. The Source column cites the original JIRA id. Items numbered `FR-034` and above, `NFR-009` and above, and `AC-019` and above are additions by the analyst (derived from the story text, not in the JIRA list) and are marked "Analyst (derived)".

## 2. User Story
Source: JIRA EPMEDUAI-2671 (https://jiraeu.epam.com/browse/EPMEDUAI-2671), snapshot `docs/user-stories/EPMEDUAI-2671.md`, snapshot fetched 2026-12-19T12:00Z. JIRA comments, linked issues and attachments: Not Found.

> Quoted verbatim from the snapshot. Characters that the snapshot reports as lost in JIRA rendering are kept as returned in the quoted text; the human confirmed the intended wording in clarification round 1 (Q3, Q4, Q6) and the requirements below use the corrected wording: "React + TypeScript", "Node.js + Express + TypeScript", "Hello, <First Name>" and "+ / −" buttons.

**Scope boundary: read first**
This story covers ONLY these 4 features:
1. Login and Sign-up
2. Home page with categories and products
3. Add products to the cart
4. Cart page showing all products added

**Payment and checkout are OUT OF SCOPE.** There must be NO "Checkout", "Buy Now", "Place Order" or "Proceed to Payment" button, no address or payment forms, and no payment gateway integration anywhere in the application. These will be delivered in a separate, future story.

**As a** shopper,
**I want** to sign up, log in, browse products by category and add products to my cart,
**so that** I can collect the products I am interested in and review them on one page.

**Background:** First version of an e-commerce web application. The home page layout follows the familiar style of large Indian online marketplaces such as Amazon.in (top header with search, category bar, banner, product grid, cart icon). It must use our own branding, logo and images: no Amazon logos, trademarks or copied assets.

The full JIRA description (functional requirements FR-01..FR-33, non-functional requirements NFR-01..NFR-08, assumptions, open questions OQ-1..OQ-5 and acceptance criteria AC-01..AC-18) is in the snapshot file and is carried into sections 3 to 9 below.

## 3. Clarifications Log
JIRA comments: Not Found (the snapshot lists none). The five open questions that the story itself carries were never answered in JIRA, so they were re-asked in round 1 together with three more. The human replied "Accept all defaults" on 2026-12-19, so every question was answered with the recommended option. Q-numbers match OQ-numbers in section 9.

| # | Question (asked by Claude) | Answer (from human) | Round | Impacted Req IDs |
|---|---|---|---|---|
| Q1 | (JIRA OQ-1, blocking) Add Password and Confirm Password inputs to the Sign-up form? Recommended: Yes, otherwise new users cannot log in. | A: Yes. Password and Confirm Password are on the Sign-up form. (human, 2026-12-19, "Accept all defaults") | 1 | FR-008, FR-009, FR-005, NFR-001, AC-020, AC-021 |
| Q2 | (JIRA OQ-2, blocking) Is the login username the email address registered at sign-up (no separate username field)? Recommended: Yes, email is the username. | A: Yes. The email is the login username; no separate username field. (human, 2026-12-19) | 1 | FR-002, FR-005, FR-007, FR-010 |
| Q3 | (JIRA OQ-3) Is the stack "React + TypeScript" single-page application with a "Node.js + Express + TypeScript" REST API over PostgreSQL acceptable (the "+" signs were lost in JIRA rendering)? Recommended: Yes. | A: Yes. React + TypeScript SPA, Node.js + Express + TypeScript REST API, PostgreSQL. (human, 2026-12-19) | 1 | Constraints C-1 to C-3 |
| Q4 | (JIRA OQ-4) Include quantity change (+ / − buttons, minimum 1) and Remove on the Cart page in this iteration? Recommended: Yes, include (kept as Should). | A: Yes. Include + / − quantity (minimum 1) and Remove on the Cart page; priority stays Should. (human, 2026-12-19) | 1 | FR-030, AC-029 |
| Q5 | (JIRA OQ-5) Categories: Mobiles, Laptops, TVs, Headphones, Watches, or a different list? Recommended: those five. | A: Mobiles, Laptops, TVs, Headphones, Watches. (human, 2026-12-19) | 1 | FR-015, FR-019, AC-024, AC-028 |
| Q6 | The greeting reads "Hello, " with the placeholder lost. Which value follows the comma: First Name, full name (First Last) or the email? Recommended: First Name (example "Hello, Abc"). | A: First Name; the greeting is "Hello, <First Name>". (human, 2026-12-19) | 1 | FR-013, AC-006 |
| Q7 | The header cart icon shows "the number of items in the cart". Is that the sum of all quantities (2 phones plus 1 laptop = 3) or the number of distinct product lines (= 2)? Recommended: sum of quantities. | The header cart count is the sum of all quantities. (human, 2026-12-19) | 1 | FR-014, FR-024, FR-029, AC-010, AC-011 |
| Q8 | The session expires after 1 hour (NFR-03 assumption). Is that a fixed 1 hour from login, with expiry sending the user to the Login page on the next action? Recommended: Yes (no sliding renewal, no "remember me"). | A: Yes. Fixed 1-hour expiry from login, no sliding renewal; the next action after expiry goes to the Login page. (human, 2026-12-19) | 1 | NFR-003, FR-035, AC-032 |

## 4. Functional Requirements
Priorities are as given in JIRA unless marked "Analyst (derived)". Q-numbers in the Source column refer to the answered questions in the Clarifications Log.

### 4.1 Login page
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-001 | The system shall show the Login page as the first page to a visitor who is not logged in. | Must | JIRA FR-01 |
| FR-002 | The Login page shall show a Username text input, a Password input whose characters are masked, and a Login button. | Must | JIRA FR-02, Q2 |
| FR-003 | The Login page shall show the text "New user? Sign up", and the system shall open the Sign-up page without a full page reload when "Sign up" is clicked. | Must | JIRA FR-03 |
| FR-004 | The system shall treat Username and Password as required and, when either is empty on Login, shall highlight the empty field with the message "This field is required" and shall send no request. | Must | JIRA FR-04 |
| FR-005 | The system shall log the user in and open the Home page when valid credentials are submitted. | Must | JIRA FR-05 |
| FR-006 | The system shall show the message "Invalid username or password", without revealing which of the two was wrong, when invalid credentials are submitted (including an unregistered username). | Must | JIRA FR-06 |
| FR-007 | The system shall use the email address the user registered with as the login username. | Must | JIRA FR-07 (assumption), Q2 |

### 4.2 Sign-up page
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-008 | The Sign-up page shall show First Name, Last Name, Email ID, Password and Confirm Password inputs and a Submit button. | Must | JIRA FR-08, Q1 |
| FR-009 | The system shall require all Sign-up fields, shall accept only a valid email format, shall require a password of at least 8 characters containing at least one letter and one number, shall require Confirm Password to match Password, and shall show a clear message next to each failing field. | Must | JIRA FR-09 |
| FR-010 | The system shall show "An account with this email already exists" and shall not create a second account when the submitted email is already registered. | Must | JIRA FR-10 |
| FR-011 | The system shall save the new account in PostgreSQL, show "Account created. Please log in." and open the Login page when Sign-up is submitted successfully. | Must | JIRA FR-11 |
| FR-012 | The Sign-up page shall show a link "Already have an account? Log in" that opens the Login page. | Should | JIRA FR-12 |

### 4.3 Home page
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-013 | The header shall show the greeting "Hello, <First Name>" (for example "Hello, Abc"), where <First Name> is the First Name the logged-in user entered at sign-up. | Must | JIRA FR-13, Q6 |
| FR-014 | The header shall contain the application's own logo or name, a search bar that is display-only, the greeting, a Cart icon showing the number of items in the cart (the sum of all quantities), and a Logout option. | Must | JIRA FR-14, Q7 |
| FR-015 | The category bar shall show the categories Mobiles, Laptops, TVs, Headphones and Watches, and the categories shall be read from the database. | Must | JIRA FR-15, Q5 |
| FR-016 | The system shall show only the products of the clicked category, without a full page reload, and shall provide an "All" option that shows every product. | Must | JIRA FR-16 |
| FR-017 | The system shall show products in a responsive grid of cards, each card showing the product image, name, price in INR (for example ₹24,999), rating and an Add to Cart button. | Must | JIRA FR-17 |
| FR-018 | The system shall show a promotional banner of the application's own static content at the top of the product area. | Should | JIRA FR-18 |
| FR-019 | The system shall store products in PostgreSQL and the delivered seed data shall contain at least 5 products per category. | Must | JIRA FR-19, Q5 |
| FR-020 | The system shall show "No products found in this category" when the selected category has no products. | Must | JIRA FR-20 |
| FR-021 | The system shall end the session and open the Login page when the user clicks Logout, and the Home and Cart pages shall not open afterwards without logging in again. | Must | JIRA FR-21 |
| FR-022 | The system shall redirect to the Login page when the Home or Cart page is opened without a logged-in session. | Must | JIRA FR-22 |

### 4.4 Add to cart
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-023 | The system shall add 1 unit of the product to the logged-in user's cart when Add to Cart is clicked on a product card. | Must | JIRA FR-23 |
| FR-024 | The system shall show a short confirmation (for example "Added to cart") and shall update the header cart count (the sum of all quantities in the cart) immediately, without a page reload, after a product is added. | Must | JIRA FR-24, Q7 |
| FR-025 | The system shall increase the quantity by 1 on the existing cart line, and shall not create a second line, when a product already in the cart is added again. | Must | JIRA FR-25 |
| FR-026 | The system shall save the cart in PostgreSQL per user so that it is still present after logout and a new login. | Must | JIRA FR-26 |

### 4.5 Cart page
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-027 | The system shall open the Cart page without a full page reload when the header Cart icon is clicked. | Must | JIRA FR-27 |
| FR-028 | The Cart page shall list every product in the cart with image, name, unit price, quantity and line total (unit price × quantity). | Must | JIRA FR-28 |
| FR-029 | The Cart page shall show the total number of items (the sum of all quantities, equal to the header count) and the cart total amount in INR. | Must | JIRA FR-29, Q7 |
| FR-030 | The Cart page shall let the user change a product's quantity with + / − buttons (minimum 1) and remove a product from the cart, and the totals and the header count shall update immediately. | Should | JIRA FR-30, Q4 |
| FR-031 | The Cart page shall show "Your cart is empty" with a Continue Shopping link to the Home page when the cart has no products. | Must | JIRA FR-31 |
| FR-032 | The Cart page shall have a Continue Shopping link that opens the Home page. | Must | JIRA FR-32 |
| FR-033 | The system shall show no checkout, buy, order or payment button or form anywhere in the Cart page and, as stated in the scope boundary, anywhere in the application. | Must | JIRA FR-33, scope boundary |

### 4.6 Additions by the analyst
| ID | Requirement (shall-statement) | Priority (MoSCoW) | Source |
|---|---|---|---|
| FR-034 | The system shall use the project's own branding, logo and images and shall contain no Amazon logos, trademarks or copied assets. | Must | Analyst (derived) from Background |
| FR-035 | The system shall end the session 1 hour after login (fixed, with no sliding renewal) and shall redirect to the Login page when a protected page or action is used after that time. | Must | Analyst (derived) from JIRA NFR-03, Q8 |

## 5. Non-Functional Requirements
| ID | Category | Requirement (measurable) | Verification method |
|---|---|---|---|
| NFR-001 | Security | Passwords are stored only as salted hashes. A plain-text password appears 0 times in the database, logs and API responses. | Database inspection test (AC-018), log and response scan test |
| NFR-002 | Security | All database access uses parameterised queries or an ORM. Input is validated on both client and server; a server request that bypasses client validation is rejected with a validation error and 0 records are created. | Code review, API test with invalid payloads, injection-string test |
| NFR-003 | Security | The session uses a token or secure httpOnly cookie that expires 1 hour after login, with no sliding renewal (confirmed, Q8). Every cart API reads and changes only the logged-in user's own cart; a request for another user's cart returns an error and 0 data of that cart. | API authorisation test (AC-034), expiry test (AC-032) |
| NFR-004 | Security | Database credentials and other secrets come only from environment variables. 0 secrets appear in source code, committed files, documents or logs. | Secret-scan test, code review |
| NFR-005 | Performance | The Home page shows products within 3 seconds with 100 products in the database, and Add to Cart responds within 1 second. | Timed integration test |
| NFR-006 | Usability | The layout is usable on desktop and mobile screen sizes: at 1280 px and 360 px wide viewports (assumed reference widths) no content is cut off and there is no horizontal scrolling on the Login, Sign-up, Home and Cart pages. | Responsive test at both widths |
| NFR-007 | Accessibility | All inputs and buttons have labels, every function is usable by keyboard only, and every image has alt text. An automated accessibility scan reports 0 critical or serious violations on the Login, Sign-up, Home and Cart pages. | Automated accessibility scan, manual keyboard walkthrough |
| NFR-008 | Quality | Unit tests cover the components and the APIs. One end-to-end test passes for the flow sign-up → login → add to cart → cart page. | Test run in the verification stage |
| NFR-009 | Reliability | When an API call fails (server error, timeout, network loss), the page shows a short user-friendly error message and remains usable. 0 stack traces, SQL text or internal paths appear in any message shown to the user. Analyst (derived), Error Handling rule. | Fault-injection test (AC-035) |
| NFR-010 | Reliability | When a product has no rating or no image, the product card shows "Not Found" for the rating and a placeholder image with alt text; the card still shows its other fields. Analyst (derived), "Not Found" convention. | Test with a product missing those fields (AC-036) |

## 6. Acceptance Criteria
Rows AC-001 to AC-018 are the JIRA acceptance criteria AC-01 to AC-18, same number. Rows AC-019 onward are additions by the analyst so that every Must requirement has at least one criterion.

| ID | Req IDs | Given | When | Then |
|---|---|---|---|---|
| AC-001 | FR-001, FR-002, FR-003 | I am not logged in | I open the application | I see the Login page with Username, Password, Login button and "New user? Sign up" (JIRA AC-01) |
| AC-002 | FR-003 | I am on the Login page | I click "Sign up" | the Sign-up page opens without a full page reload (JIRA AC-02) |
| AC-003 | FR-011 | I fill all sign-up fields correctly with a new email | I click Submit | my account is created and I see the Login page with "Account created. Please log in." (JIRA AC-03) |
| AC-004 | FR-010 | an account with my email already exists | I submit the sign-up form | I see "An account with this email already exists" and no second account is created (JIRA AC-04) |
| AC-005 | FR-004, FR-009 | I leave a required field empty | I click Login or Submit | I see "This field is required" and nothing is sent (JIRA AC-05) |
| AC-006 | FR-005, FR-007, FR-013 | I have an account | I log in with the correct email and password | I see the Home page with "Hello, <First Name>", for example "Hello, Abc" (JIRA AC-06, wording confirmed by Q6) |
| AC-007 | FR-006 | I enter a wrong password | I click Login | I see "Invalid username or password" (JIRA AC-07) |
| AC-008 | FR-016 | I am on the Home page | I click "Laptops" | only laptop products are shown (JIRA AC-08) |
| AC-009 | FR-020 | a category has no products | I click it | I see "No products found in this category" (JIRA AC-09) |
| AC-010 | FR-023, FR-024 | I am on the Home page with an empty cart | I click "Add to Cart" on a product | I see "Added to cart" and the cart icon shows 1 (JIRA AC-10); after adding a second, different product the icon shows 2, and after adding the first product again it shows 3 (sum of quantities, Q7) |
| AC-011 | FR-025 | a product is already in my cart | I click "Add to Cart" on it again | its quantity becomes 2 and there is still one line for it (JIRA AC-11) |
| AC-012 | FR-027, FR-028, FR-029 | I have 2 different products in my cart | I click the Cart icon | the Cart page lists both with price, quantity, line total and the correct cart total (JIRA AC-12) |
| AC-013 | FR-031 | my cart is empty | I open the Cart page | I see "Your cart is empty" and a Continue Shopping link (JIRA AC-13) |
| AC-014 | FR-026 | I added products and logged out | I log in again | my cart still contains the same products (JIRA AC-14) |
| AC-015 | FR-033 | I am on the Cart page | I look for a way to pay | there is no checkout, buy, order or payment button anywhere (JIRA AC-15) |
| AC-016 | FR-021 | I am logged in | I click Logout | I return to the Login page and cannot open Home or Cart without logging in again (JIRA AC-16) |
| AC-017 | FR-022 | I am not logged in | I open the Home or Cart URL directly | I am redirected to the Login page (JIRA AC-17) |
| AC-018 | NFR-001 | a user has signed up | the users table is inspected | the password is stored as a hash, not plain text (JIRA AC-18) |
| AC-019 | FR-006 | no account exists for an email | I enter that email and any password and click Login | I see the same "Invalid username or password" message as for a wrong password (Analyst, derived) |
| AC-020 | FR-008 | I open the Sign-up page | the page loads | I see First Name, Last Name, Email ID, Password and Confirm Password inputs and a Submit button (Analyst, derived) |
| AC-021 | FR-009 | I am on the Sign-up page | I submit an invalid email format, or a password shorter than 8 characters or without a letter or without a number, or a Confirm Password that differs | each failing field shows a clear message next to it and no account is created (Analyst, derived) |
| AC-022 | FR-012 | I am on the Sign-up page | I click "Log in" in "Already have an account? Log in" | the Login page opens (Analyst, derived) |
| AC-023 | FR-014 | I am logged in on the Home page | I look at the header | I see the application's own logo or name, a search bar, the greeting, a Cart icon with the item count and a Logout option, and typing in the search bar does not filter or change the products (Analyst, derived) |
| AC-024 | FR-015 | I am on the Home page | I look at the category bar | I see Mobiles, Laptops, TVs and at least two more categories that match the categories stored in the database (Analyst, derived) |
| AC-025 | FR-016 | I am viewing one category | I click "All" | products of every category are shown without a full page reload (Analyst, derived) |
| AC-026 | FR-017 | products exist | the Home page shows them | each card shows image, name, price in INR such as ₹24,999, rating and an Add to Cart button, and the grid adapts to the screen width (Analyst, derived) |
| AC-027 | FR-018 | I am on the Home page | the page loads | a promotional banner of static content is shown at the top of the product area (Analyst, derived) |
| AC-028 | FR-019 | the database is seeded | the products are counted per category | every category has at least 5 products (Analyst, derived) |
| AC-029 | FR-030 | my cart has a product with quantity 2 | I click − twice, then + once, then Remove | the quantity goes 1, then stays at 1 (minimum), then 2, then the line disappears, and the totals and the header count update immediately each time (Analyst, derived) |
| AC-030 | FR-032 | I am on the Cart page with products | I click Continue Shopping | the Home page opens (Analyst, derived) |
| AC-031 | FR-034 | I review the application's pages and assets | I compare them to Amazon branding | no Amazon logo, trademark or copied asset is present (Analyst, derived) |
| AC-032 | FR-035, NFR-003 | I logged in more than 1 hour ago | I use Home, Cart or Add to Cart | I am taken to the Login page and the action is not performed (Analyst, derived, confirmed by Q8) |
| AC-033 | NFR-002 | I am on the Login or Sign-up page | I enter an SQL-injection string or submit a request that bypasses client validation | the input is treated as data, the request is rejected with a validation error, no account is created and no data is exposed (Analyst, derived) |
| AC-034 | NFR-003 | user A and user B each have a cart | user A requests or changes user B's cart through the API | the request is refused and user B's cart is unchanged and not returned (Analyst, derived) |
| AC-035 | NFR-009 | the products or cart API fails | I load the Home page or click Add to Cart | I see a short error message, no technical details are shown and the page stays usable (Analyst, derived) |
| AC-036 | NFR-010 | a product has no rating or no image | the Home page shows that product | the rating shows "Not Found" or a placeholder image with alt text is shown, and the rest of the card is complete (Analyst, derived) |

## 7. Assumptions & Constraints
A-1 to A-8 were assumptions or recommended defaults in the draft and were confirmed by the human on 2026-12-19 ("Accept all defaults"); they are now requirements or constraints and are listed here only for traceability. A-9 to A-14 remain assumptions for the human to review.

**Confirmed (formerly assumptions)**
- A-1 (confirmed, Q2): The login username is the email address used at sign-up, with no separate username field. Now FR-007.
- A-2 (confirmed, Q1): Sign-up includes Password and Confirm Password. Now FR-008 and FR-009.
- A-3 (confirmed, Q3): The backend is a REST API connecting the single-page application to PostgreSQL, built with Node.js + Express + TypeScript. Now constraint C-3.
- A-4 (confirmed, JIRA assumption 4): The cart is stored per user in PostgreSQL and kept after logout. Now FR-026.
- A-5 (confirmed, Q5): Product images are free-to-use placeholders, prices are in INR, and the categories are Mobiles, Laptops, TVs, Headphones and Watches. Now FR-015 and FR-019.
- A-6 (confirmed, Q8): The session expires 1 hour after login, fixed, with no sliding renewal and no "remember me"; the next action after expiry goes to the Login page. Now FR-035 and NFR-003.
- A-7 (confirmed, Q6): The greeting is "Hello, <First Name>". Now FR-013.
- A-8 (confirmed, Q7): The header cart count is the sum of all quantities. Now FR-014, FR-024 and FR-029.

**Assumptions still open for review**
- A-9: Email addresses are trimmed and compared case-insensitively, so "A@x.com" and "a@x.com" are the same account. Analyst assumption; needed to make FR-010 reliable.
- A-10: The product rating shown on cards is a seeded value (for example 4.3 out of 5); there is no way to submit ratings (reviews are out of scope).
- A-11: The "All" view is shown by default after login, and the category bar is ordered Mobiles, Laptops, TVs, then the others.
- A-12: No stock tracking or per-line quantity limit is specified. The design stage will set a technical upper bound for quantity if one is needed; none is a business rule here.
- A-13: The Sign-up success step does not log the user in automatically (FR-011 sends the user to the Login page).
- A-14: Reference viewport widths of 1280 px (desktop) and 360 px (mobile) are used to measure NFR-006.

**Constraints** (technology choices given in the story, not design decisions of this document)
- C-1: The frontend is a React + TypeScript single-page application with client-side routing and no full page reloads (confirmed, Q3).
- C-2: The database is PostgreSQL.
- C-3: The backend is a REST API between the single-page application and PostgreSQL, built with Node.js + Express + TypeScript (confirmed, Q3).
- C-4: The home page layout follows the familiar style of large Indian online marketplaces (header with search, category bar, banner, product grid, cart icon) but with the project's own branding and assets (FR-034).
- C-5: The application is built in its own folder, `../application`, and delivered on branch `feature/epmeduai-2671` (framework convention).

## 8. Out of Scope
- Payment and checkout of any kind: no checkout page, no address form, no payment methods, no payment gateway, no "Buy Now", "Place Order" or "Proceed to Checkout" buttons.
- Order creation, order history and invoices.
- Product detail page.
- Working search (the search bar is shown but does nothing yet).
- Forgot password or password reset, and social login.
- Wishlist, reviews, coupons and delivery options.
- Admin screens to add or edit products (products come from seed data).
- Stock or inventory tracking (analyst clarification of A-12; not mentioned in the story, to be confirmed at review).

## 9. Open Questions
All questions raised in round 1 (OQ-1 to OQ-8) were answered by the human on 2026-12-19 and are recorded in the Clarifications Log. None remain open. Assumptions A-9 to A-14 are not questions; they are for the human to confirm or change at review.

| # | Question | Owner | Blocking? |
|---|---|---|---|
| OQ-1 | None open. (Resolved: Q1 to Q8 answered in round 1, 2026-12-19.) | Not Found | No |
