# EPMEDUAI-2671: Basic E-Commerce Web Application
- Source: JIRA EPMEDUAI-2671 (https://jiraeu.epam.com/browse/EPMEDUAI-2671)
- Fetched at: 2026-12-19T12:00:00Z
- Type / Status / Priority: Epic / Open / Major
- Labels / Fix version: Not Found / Not Found
- Reporter / Assignee: Product owner (role)

> Snapshot note: text below is the JIRA description as returned by the API, with JIRA's escaped `\*\*` markers shown as `**`. Some characters appear to have been lost by JIRA rendering and are kept as returned: e.g. "React  TypeScript" and "Node.js  Express" (likely a missing "+"), "Hello, " (likely a missing first-name placeholder), "( / − buttons" (likely a missing "+").

## Description

**Scope boundary: read first**
This story covers ONLY these 4 features:
1. Login and Sign-up
2. Home page with categories and products
3. Add products to the cart
4. Cart page showing all products added

**Payment and checkout are OUT OF SCOPE.** There must be NO "Checkout", "Buy Now", "Place Order" or "Proceed to Payment" button, no address or payment forms, and no payment gateway integration anywhere in the application. These will be delivered in a separate, future story.

### User Story
**As a** shopper,
**I want** to sign up, log in, browse products by category and add products to my cart,
**so that** I can collect the products I am interested in and review them on one page.

### Background
First version of an e-commerce web application. The home page layout follows the familiar style of large Indian online marketplaces such as Amazon.in (top header with search, category bar, banner, product grid, cart icon). It must use our own branding, logo and images: no Amazon logos, trademarks or copied assets.

### Technology
|Layer|Choice|
|---|---|
|Frontend|React  TypeScript, single-page application (client-side routing, no full page reloads)|
|Database|PostgreSQL|
|Backend API|REST API connecting the SPA to PostgreSQL. **Assumption:** Node.js  Express with TypeScript (see Open Questions)|

### Functional Requirements
#### 1. Login page (first page of the application)
|ID|Requirement|Priority|
|---|---|---|
|FR-01|The first page shown to a visitor who is not logged in is the Login page.|Must|
|FR-02|The Login page shows a **Username** text input, a **Password** input (characters masked) and a **Login** button.|Must|
|FR-03|The Login page shows the text "New user? **Sign up**". Clicking "Sign up" opens the Sign-up page without a full page reload.|Must|
|FR-04|Username and Password are required. If either is empty, the field is highlighted with "This field is required" and no request is sent.|Must|
|FR-05|With valid credentials the user is logged in and taken to the Home page.|Must|
|FR-06|With invalid credentials the message "Invalid username or password" is shown, without revealing which one was wrong.|Must|
|FR-07|**Assumption:** the username is the email address the user registered with.|Must|

#### 2. Sign-up page
|ID|Requirement|Priority|
|---|---|---|
|FR-08|The Sign-up page shows **First Name**, **Last Name**, **Email ID**, **Password**, **Confirm Password** inputs and a **Submit** button. (Password fields added by assumption, see OQ-1.)|Must|
|FR-09|All fields are required. Email must be a valid format. Password must be at least 8 characters with at least one letter and one number. Confirm Password must match. Each failure shows a clear message next to the field.|Must|
|FR-10|If the email is already registered, show "An account with this email already exists" and do not create a second account.|Must|
|FR-11|On successful submit the account is saved in PostgreSQL, "Account created. Please log in." is shown, and the user is taken to the Login page.|Must|
|FR-12|The Sign-up page has a link "Already have an account? **Log in**".|Should|

#### 3. Home page (after login)
|ID|Requirement|Priority|
|---|---|---|
|FR-13|The header shows the greeting "Hello, " (e.g. "Hello, Abc").|Must|
|FR-14|The header contains: app logo/name (our own), a search bar (display only, see Out of Scope), the greeting, a **Cart** icon with the number of items in the cart, and a **Logout** option.|Must|
|FR-15|A category bar shows: **Mobiles, Laptops, TVs**, plus at least two more (e.g. Headphones, Watches). Categories come from the database.|Must|
|FR-16|Clicking a category shows only that category's products without a full page reload. An "All" option shows every product.|Must|
|FR-17|Products are shown in a responsive grid of cards. Each card shows image, name, price in INR (e.g. ₹24,999), rating and an **Add to Cart** button.|Must|
|FR-18|A promotional banner is shown at the top of the product area (our own static content).|Should|
|FR-19|Products are stored in PostgreSQL, with seed data of at least 5 products per category.|Must|
|FR-20|If a category has no products, show "No products found in this category".|Must|
|FR-21|Logout ends the session and returns to the Login page. After logout, Home and Cart pages cannot be opened without logging in again.|Must|
|FR-22|Home and Cart pages are protected: opening them without being logged in redirects to the Login page.|Must|

#### 4. Add to cart
|ID|Requirement|Priority|
|---|---|---|
|FR-23|Clicking **Add to Cart** on a product card adds 1 unit of that product to the logged-in user's cart.|Must|
|FR-24|After adding, a short confirmation is shown (e.g. "Added to cart") and the cart icon count updates immediately, without a page reload.|Must|
|FR-25|Adding a product that is already in the cart increases its quantity by 1 instead of creating a second line.|Must|
|FR-26|The cart is saved in PostgreSQL per user, so it is still there after logout and login again.|Must|

#### 5. Cart page
|ID|Requirement|Priority|
|---|---|---|
|FR-27|Clicking the **Cart** icon in the header opens the Cart page without a full page reload.|Must|
|FR-28|The Cart page lists every product in the cart with: image, name, unit price, quantity and line total (unit price × quantity).|Must|
|FR-29|The Cart page shows the total number of items and the cart total amount in INR.|Must|
|FR-30|The user can change the quantity of a product ( / − buttons, minimum 1) and remove a product from the cart. Totals and the header count update immediately.|Should|
|FR-31|If the cart is empty, show "Your cart is empty" with a **Continue Shopping** link back to the Home page.|Must|
|FR-32|The Cart page has a **Continue Shopping** link back to the Home page.|Must|
|FR-33|The Cart page shows NO checkout, buy, order or payment button (see Scope boundary).|Must|

### Non-Functional Requirements
|ID|Category|Requirement|
|---|---|---|
|NFR-01|Security|Passwords stored only as salted hashes (e.g. bcrypt), never in plain text, logs or API responses.|
|NFR-02|Security|Parameterised queries/ORM only (no SQL injection). Input validated on both client and server.|
|NFR-03|Security|Session uses a token or secure httpOnly cookie that expires (assumption: 1 hour). Cart APIs only read and change the logged-in user's own cart.|
|NFR-04|Security|Database credentials and secrets come from environment variables, never from source code.|
|NFR-05|Performance|Home page shows products within 3 seconds with 100 products in the database; add-to-cart responds within 1 second.|
|NFR-06|Usability|Layout works on desktop and mobile screen sizes.|
|NFR-07|Accessibility|All inputs and buttons have labels; usable by keyboard only; images have alt text.|
|NFR-08|Quality|Unit tests for components and APIs; end-to-end test for sign-up → login → add to cart → cart page.|

### Out of Scope (this story)
- **Payment and checkout of any kind**: no checkout page, no address form, no payment methods, no payment gateway, no "Buy Now" / "Place Order" / "Proceed to Checkout" buttons
- Order creation, order history and invoices
- Product detail page
- Working search (the search bar is shown but does nothing yet)
- Forgot password / password reset, social login
- Wishlist, reviews, coupons, delivery options
- Admin screens to add or edit products (products come from seed data)

### Assumptions
1. Username for login = the email used at sign-up.
2. Sign-up includes Password and Confirm Password (needed to log in).
3. Backend is Node.js  Express  TypeScript REST API.
4. Cart is stored per user in PostgreSQL (kept after logout).
5. Product images are free-to-use placeholders. Prices in INR. Categories: Mobiles, Laptops, TVs, Headphones, Watches.

### Open Questions
|#|Question|Blocking?|
|---|---|---|
|OQ-1|Confirm that Password and Confirm Password should be added to the Sign-up form (otherwise new users cannot log in).|Yes|
|OQ-2|Is the login username the email address, or should sign-up also ask for a separate username?|Yes|
|OQ-3|Backend technology: is Node.js  Express + TypeScript acceptable?|No|
|OQ-4|Should quantity change and remove on the Cart page be included now (FR-30, marked Should)?|No|
|OQ-5|Exact list of categories beyond Mobiles, Laptops and TVs?|No|

## Acceptance criteria (from JIRA)
|ID|Given|When|Then|
|---|---|---|---|
|AC-01|I am not logged in|I open the application|I see the Login page with Username, Password, Login button and "New user? Sign up"|
|AC-02|I am on the Login page|I click "Sign up"|the Sign-up page opens without a full page reload|
|AC-03|I fill all sign-up fields correctly with a new email|I click Submit|my account is created and I see the Login page with "Account created. Please log in."|
|AC-04|an account with my email already exists|I submit the sign-up form|I see "An account with this email already exists"|
|AC-05|I leave a required field empty|I click Login or Submit|I see "This field is required" and nothing is sent|
|AC-06|I have an account|I log in with the correct email and password|I see the Home page with "Hello, "|
|AC-07|I enter a wrong password|I click Login|I see "Invalid username or password"|
|AC-08|I am on the Home page|I click "Laptops"|only laptop products are shown|
|AC-09|a category has no products|I click it|I see "No products found in this category"|
|AC-10|I am on the Home page with an empty cart|I click "Add to Cart" on a product|I see "Added to cart" and the cart icon shows 1|
|AC-11|a product is already in my cart|I click "Add to Cart" on it again|its quantity becomes 2 and there is still one line for it|
|AC-12|I have 2 different products in my cart|I click the Cart icon|the Cart page lists both with price, quantity, line total and the correct cart total|
|AC-13|my cart is empty|I open the Cart page|I see "Your cart is empty" and a Continue Shopping link|
|AC-14|I added products and logged out|I log in again|my cart still contains the same products|
|AC-15|I am on the Cart page|I look for a way to pay|there is no checkout, buy, order or payment button anywhere|
|AC-16|I am logged in|I click Logout|I return to the Login page and cannot open Home or Cart without logging in again|
|AC-17|I am not logged in|I open the Home or Cart URL directly|I am redirected to the Login page|
|AC-18|a user has signed up|the users table is inspected|the password is stored as a hash, not plain text|

## Comments
- Not Found

## Linked issues
- Not Found

## Attachments
- Not Found
