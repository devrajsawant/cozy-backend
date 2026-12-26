# Cozy Full-Stack E-commerce Roadmap

This roadmap converts the Cozy full-stack blueprint into an implementation sequence. The goal is to build a reliable single-merchant e-commerce platform for skincare and beauty products in India, using a modular monolith, PostgreSQL, Redis/BullMQ, Razorpay, and a Next.js frontend.

The roadmap is intentionally incremental: every phase should leave behind a working, testable system that the next phase can safely build on.

## Delivery approach

- Build the backend as a modular monolith. Keep identity, catalogue, cart, checkout, orders, inventory, payments, shipping, promotions, notifications, reviews, support, and admin as separate modules within one deployable application.
- Keep PostgreSQL as the source of truth for users, products, stock, orders, money, and payment records. Redis should support caching and queues, not replace database records.
- Use versioned REST APIs under `/api/v1`, consistent validation and error responses, UUIDs, UTC timestamps, and integer paise for money.
- Implement critical actions transactionally and idempotently. Never trust client-supplied prices, discounts, stock, roles, or payment status.
- Preserve history: order items, addresses, prices, tax, discounts, stock movements, payment events, status changes, refunds, and admin actions must remain auditable.

## Phase 0 — Confirm scope and prepare the workspace

### What we will do

1. Confirm the first-release decisions: single merchant, INR pricing, physical products, one inventory location, account-based checkout, and manual shipping entry with a provider-ready interface.
2. Define the initial MVP boundary: authentication, catalogue, persistent cart, wishlist, checkout, stock reservation, Razorpay test payments, orders, essential admin operations, and transactional notifications.
3. Choose and document the repository layout for the web app, API, worker, shared contracts, database, infrastructure, and documentation.
4. Create a short decision log for choices that may affect future work, such as guest checkout, reservation timeout, tax rules, and shipping integration.

### Completion criteria

The scope is approved, the repository structure is documented, and deferred features are explicitly separated from MVP work. No implementation should depend on an unresolved product decision that changes the core purchase flow.

## Phase 1 — Establish the engineering foundation

### What we will do

1. Set up the backend application, TypeScript configuration, linting, formatting, environment validation, logging, and API versioning.
2. Add Docker Compose services for PostgreSQL and Redis so a fresh developer setup is repeatable.
3. Configure Prisma, create the initial migration workflow, and add seed data for roles, permissions, and basic store configuration.
4. Add CI to run linting, type checking, migrations, and tests on every change.
5. Define shared API conventions: request IDs, pagination, validation errors, authorization errors, not-found errors, and general server errors.

### Completion criteria

A fresh clone can start the required services, apply migrations, seed the database, run the API, and pass CI without manual database setup.

## Phase 2 — Build identity, sessions, and authorization

### What we will do

1. Create users, roles, permissions, refresh sessions, addresses, and user preference models.
2. Implement registration, email verification, login, logout, refresh-token rotation, password reset, profile updates, password changes, and account deactivation.
3. Hash passwords securely and store only hashed refresh tokens or session secrets.
4. Add backend RBAC and resource-ownership checks to every protected route. Customer access must always be scoped to the authenticated customer.
5. Add login and password-reset throttling, secure cookie/session settings, and audit records for sensitive account and role changes.

### Completion criteria

Customers can securely manage their accounts and addresses, admins can be restricted by permission, and tests prove that users cannot access another user’s data or use blocked accounts to purchase.

## Phase 3 — Implement the catalogue

### What we will do

1. Add categories, products, product variants/SKUs, product images, attributes, and product review foundations.
2. Ensure every sellable product has at least one variant so pricing and stock always attach to a SKU.
3. Build admin APIs for creating, editing, publishing, archiving, and ordering catalogue content.
4. Build public APIs for published products, categories, product details, search, filters, sorting, pagination, and related products.
5. Store image metadata and object-storage keys rather than binary files in PostgreSQL. Add validation for uploaded assets.

### Completion criteria

Admins can manage the catalogue, while customers can see only published and active products. Archived products remain safe for historical orders, and SKU uniqueness is enforced.

## Phase 4 — Add inventory, cart, and wishlist

### What we will do

1. Add inventory levels, stock reservations, and an append-only inventory movement ledger.
2. Implement server-owned carts for authenticated customers, including add, update, remove, quantity validation, and duplicate-item merging.
3. Keep optional guest-cart convenience on the client, then merge it into the server cart after login with fresh price and stock validation.
4. Implement wishlist add/remove/list operations with a unique customer-product constraint.
5. Add low-stock thresholds and prevent inactive or unavailable variants from being added for purchase.

### Completion criteria

Signed-in cart state is authoritative on the server, invalid quantities are rejected, and every inventory adjustment creates an immutable movement record. No client-supplied price is accepted.

## Phase 5 — Build checkout and order creation

### What we will do

1. Implement checkout quote calculation for items, discounts, shipping, taxes, and total amount.
2. Revalidate product status, current prices, quantities, coupon eligibility, address, and serviceability on the server.
3. Create a checkout snapshot and a pending order with immutable product, SKU, address, price, tax, and discount data.
4. Reserve inventory atomically when the pending order/payment attempt is created. Add reservation expiry and safe release logic.
5. Add explicit order state transitions and append-only order status history.

### Completion criteria

The server calculates the final total, order snapshots remain unchanged after catalogue edits, and concurrent checkout attempts cannot oversell stock. Repeated requests do not create duplicate orders or reservations.

## Phase 6 — Integrate payments and refunds

### What we will do

1. Add payment records, payment attempts, provider references, idempotency keys, and payment event storage.
2. Integrate Razorpay order creation in test mode behind a payment-provider interface.
3. Implement a signed webhook endpoint that verifies signatures, stores the raw event, deduplicates provider event IDs, and processes events exactly once.
4. Advance payment and order states only from verified server-side events or trusted reconciliation checks—not from a browser redirect alone.
5. Implement cancellation and refund bookkeeping, including partial refunds, refund idempotency, and the rule that refunds cannot exceed captured payment.

### Completion criteria

A test-mode payment can move through the complete flow, duplicate or invalid webhooks are harmless, amount/currency mismatches are detected, and payment/order status transitions are tested.

## Phase 7 — Build essential admin operations

### What we will do

1. Create admin views and APIs for products, variants, inventory, orders, customers, coupons, payments, refunds, and audit logs.
2. Add safe stock adjustments that require a reason and create compensating ledger entries rather than editing history.
3. Implement coupon creation, validation, eligibility rules, validity windows, usage limits, and transactional redemption.
4. Add order search, filtering, fulfilment actions, cancellation, refund initiation, customer blocking, and permission checks.
5. Define dashboard metric calculations from captured payments and successful refunds, with clear treatment of tax, shipping, cancelled orders, and unpaid orders.

### Completion criteria

Admins can operate the store without direct database edits. Sensitive actions are permission-checked, audited, and prevented from causing invalid state transitions.

## Phase 8 — Add shipping, returns, and fulfilment

### What we will do

1. Add shipment and shipment-item records with separate shipment states from order states.
2. Start with manual shipment creation, carrier name, tracking number, tracking URL, and status updates behind a shipping-provider interface.
3. Support partial shipments in the data model even if the first UI uses one shipment per order.
4. Add cancellation rules before dispatch and a return/refund request workflow after dispatch.
5. Store carrier events and apply only allowed, monotonic transitions so late events cannot move a delivered shipment backwards.

### Completion criteria

Customers can see accurate shipment and tracking information, admins can fulfil and return orders, and shipment updates do not corrupt order or payment state.

## Phase 9 — Implement notifications and asynchronous jobs

### What we will do

1. Add in-app notifications, notification preferences, support foundations, and audit records where required.
2. Add an outbox table so domain events are written in the same transaction as the business change that produced them.
3. Use BullMQ workers for order confirmations, invoices, shipment updates, delivery notices, reservation expiry, low-stock alerts, restock alerts, coupon expiry, and daily sales summaries.
4. Create reusable email templates and make every job retryable, idempotent, observable, and safe from duplicate sends.
5. Add failure queues and operational visibility for jobs that exceed their retry policy.

### Completion criteria

Important events are not lost after a successful transaction, failed email or job processing retries safely, and customers receive deduplicated transactional updates.

## Phase 10 — Connect the frontend and complete the customer journey

### What we will do

1. Replace authoritative localStorage data with API-backed identity, catalogue, cart, wishlist, checkout, order, notification, and account flows.
2. Connect the customer storefront to public catalogue APIs and implement loading, empty, validation, error, and unavailable-product states.
3. Connect the admin interface to permission-aware admin APIs and show only actions allowed for the current role.
4. Build the end-to-end journey: browse, add to cart, sign in, address selection, quote, payment, confirmation, order history, tracking, cancellation, and return request.
5. Keep localStorage only for non-critical UI preferences or optional anonymous-cart convenience.

### Completion criteria

The complete purchase journey works against the real API and database, refreshes preserve the correct server state, and the UI never presents local or client-provided values as authoritative for money, stock, or payment.

## Phase 11 — Test, observe, secure, and prepare release

### What we will do

1. Add unit tests for domain rules and integration tests against a real PostgreSQL test database.
2. Cover authentication, ownership, catalogue visibility, cart merging, checkout totals, coupon concurrency, inventory oversell prevention, webhook verification, duplicate events, refunds, shipment ordering, and notification retries.
3. Add at least one concurrency test proving that two simultaneous purchases cannot reserve the same stock.
4. Add structured logs, request IDs, health/readiness endpoints, error reporting, metrics, queue monitoring, and alerts for payment or job failures.
5. Configure rate limits, HTTPS, secure cookies, secret management, upload validation, database backups, restore testing, and migration procedures.
6. Deploy to staging, run the full purchase flow with test payments, fix release-blocking issues, and document the production runbook.

### Completion criteria

The critical purchase path is stable in staging, failures are visible and recoverable, backups have a tested restore procedure, and the release checklist is complete.

## Recommended implementation order inside each phase

For each phase, follow this sequence:

1. Define the module’s domain rules and state transitions.
2. Create or update the database schema and migration.
3. Implement services and transactions in the backend.
4. Expose and document the API contract.
5. Add unit and integration tests, including failure cases.
6. Connect the frontend or admin UI.
7. Verify logs, authorization, idempotency, and operational behavior.

Do not move a phase to “done” merely because the happy path works. The phase is complete only when its data rules, permissions, failure behavior, and tests are in place.

## MVP release boundary

The first production-style release should include:

- Customer authentication, addresses, profile management, and RBAC.
- Categories, products, variants/SKUs, images, search, filters, and catalogue administration.
- Persistent cart, guest-cart merge, wishlist, server-side checkout pricing, and stock reservation.
- Razorpay test-to-production integration with verified webhooks and refund support.
- Order history, order status history, basic shipment tracking, cancellation, and return requests.
- Admin catalogue, inventory, order, customer, coupon, payment, and audit operations.
- In-app and email order notifications backed by reliable asynchronous jobs.
- Automated tests, CI, Docker-based local setup, monitoring, backups, and deployment documentation.

Defer multi-vendor commerce, multiple warehouses, international checkout, loyalty points, gift cards, subscriptions, advanced campaign automation, AI recommendations, and elaborate BI until the core purchase lifecycle is reliable.

## Final delivery principle

Build in the order that protects the purchase lifecycle: establish the foundation, secure identity, model the catalogue, control stock, create immutable orders, verify payments, support fulfilment, deliver notifications, and then harden the system for production. Every step should strengthen the source of truth rather than add complexity around it.
