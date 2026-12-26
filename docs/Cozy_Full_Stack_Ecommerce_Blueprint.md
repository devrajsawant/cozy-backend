**COZY**

**Full-Stack E-commerce Platform**

*Product Requirements, System Design & Database Blueprint*

# 1. Purpose and scope

This document is the implementation baseline for turning Cozy from a frontend-first storefront into a production-style full-stack e-commerce application. It defines the product capabilities, actors, domain model, PostgreSQL schema, key workflows, API boundaries, operational rules and delivery phases.

The document assumes a single merchant/store initially, physical skincare/beauty products, India-based checkout and INR pricing, a Next.js customer/admin frontend, a Node.js backend (NestJS is a suitable choice), PostgreSQL as the source of truth, Prisma as ORM, Redis/BullMQ for asynchronous work, Razorpay for payments, and an external shipping provider or manually managed shipments.

These are baseline assumptions, not immutable requirements. Keep payment, shipping, email and storage providers behind interfaces so they can be replaced without redesigning commerce logic.

## Goals

-   Deliver a reliable customer purchase journey from discovery through payment, fulfilment, delivery, returns and refunds.

-   Provide administrators with safe tools to manage catalogue, inventory, orders, promotions, customers and operational reporting.

-   Demonstrate production-oriented backend engineering: relational modelling, transactions, concurrency control, idempotency, queues, authorization, testing and observability.

-   Replace localStorage as the authoritative store for accounts, carts, orders, stock, payments and wishlists. localStorage may remain for non-critical UI preferences or anonymous convenience.

## Non-goals for the first release

-   Multi-vendor marketplace, seller onboarding, split settlements or marketplace commissions.

-   Multi-warehouse routing, international tax/customs, loyalty points, gift cards and subscription commerce.

-   Microservices. Start with a modular monolith; split services only when scale or team boundaries justify it.

# 2. Actors and permissions

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Actor**                       **Purpose**                              **Key permissions**
  ------------------------------- ---------------------------------------- -----------------------------------------------------------------------------------------------------------------------
  Guest                           Discover products without an account     Browse/search products, view product details, maintain optional local guest cart, register/login

  Customer                        Purchase and manage their own activity   Manage own profile/addresses/cart/wishlist/orders, pay, track, request cancellation/return, submit reviews

  Support agent (optional role)   Resolve customer issues                  Read customer/order context, add support notes, manage support tickets; no catalogue/pricing or payment configuration

  Admin                           Operate the store                        Manage catalogue, stock, orders, promotions, shipments, reviews and customer status

  Super admin                     Control privileged access and settings   Manage admin users/roles/permissions, store settings, integrations and audit access
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Authorization rule: enforce permissions in the backend on every protected operation. Hiding a button in the UI is not authorization. A customer must never access another customer\'s cart, address, order, ticket or notification by changing an ID.

# 3. Functional requirements

## 3.1 Customer experience

  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Module**              **Capabilities**                                                                                                                                    **Important rules**
  ----------------------- --------------------------------------------------------------------------------------------------------------------------------------------------- ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Account                 Register, verify email, login/logout, refresh session, reset password, edit profile, change password, delete/deactivate account, manage addresses   Store password hashes only; verify email before sensitive actions; use refresh-token rotation or secure session cookies; account deletion must follow order/tax retention policy

  Catalogue               Browse, category navigation, search, filters, sorting, product detail, variants/SKUs, images, related and recently viewed products                  Only published and active products are publicly visible; price and stock shown are informational and revalidated at checkout

  Cart                    Add/remove items, change quantity, persistent cart, merge guest cart after login                                                                    Server owns authenticated cart state; validate SKU availability and quantity on every mutation; never trust client price

  Checkout                Address selection, shipping quote, promo code, tax/fee calculation, payment initiation, confirmation                                                Create a pending order snapshot; recheck price and stock transactionally; never mark paid based only on browser redirect

  Wishlist                Add/remove products, move to cart, optional restock/price-drop alerts                                                                               Unique customer-product pair prevents duplicate entries; alert preferences should be explicit

  Orders                  Order history/detail, shipment tracking, cancellation, return/refund request, invoice download, reorder                                             Order items preserve purchased name, SKU, price and tax snapshots even if catalogue data later changes

  Notifications           In-app and email events, read/unread state, preferences                                                                                             Persist notification before dispatch; send email asynchronously; deduplicate event processing

  Reviews                 Rating, text, optional images, edit/delete own review                                                                                               Optionally restrict verified-purchase reviews; moderation status controls public visibility

  Support                 Create ticket, select order, message support, view status                                                                                           Customer can access only own tickets; support actions are audited
  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 3.2 Admin experience

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Module**              **Capabilities**                                                                                         **Important rules**
  ----------------------- -------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------------------------------------------------
  Dashboard               Revenue, orders, average order value, sales trends, top products, low stock, refunds and cancellations   Define metric semantics; revenue should be based on captured/settled payments less refunds, not merely order totals

  Catalogue               Product/category/brand CRUD, images, variants, SKU, pricing, publish/archive, bulk import/export         Use archive/soft-delete for products referenced by orders; SKU must be unique

  Inventory               Set stock, receive stock, adjustments, reservations, low-stock threshold, movement history               Every stock change must create an immutable movement record; checkout reserves stock atomically

  Customers               Search/view customers, order history, block/unblock, role management                                     Do not expose password hashes or sensitive payment credentials; banning must prevent new purchases and be audited

  Orders                  Search/filter, fulfil, cancel, approve returns, initiate refunds, invoice                                Use explicit state transitions; admin cannot arbitrarily jump to an invalid state

  Payments                Transaction view, provider references, failure state, refund state, reconciliation                       Webhook signature verification required; payment state is derived from verified provider events and reconciliation

  Promotions              Coupon creation, fixed/percentage discounts, eligibility, limits, validity                               Validate on server; enforce usage limits transactionally to avoid oversubscription

  Shipping                Shipment creation, carrier, tracking number, tracking events, delivery status                            Keep shipment state separate from order state; carrier status may arrive late or out of order

  Content & moderation    Banners, homepage sections, FAQs, reviews moderation                                                     Sanitize rich text and validate uploaded assets

  Audit & settings        Admin activity, roles, store configuration, tax/shipping settings                                        Audit sensitive changes with actor, timestamp, entity and before/after values
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 4. Domain and architecture principles

-   Modular monolith: keep modules separated in code (identity, catalogue, cart, checkout, orders, inventory, payments, shipping, promotions, notifications, reviews, support, admin). Deploy as one backend initially.

-   PostgreSQL is the source of truth for money, orders, stock and identity. Redis is an optimization/queue broker, not the authoritative database.

-   Store money as integer minor units (paise) or a fixed-precision decimal. Never use floating-point values for monetary calculations. This blueprint uses BIGINT amount_paise.

-   Use UTC timestamps in storage. Convert to local time in the UI.

-   Use UUID primary keys. Use created_at/updated_at consistently; use deleted_at only where soft deletion is appropriate.

-   Snapshot purchased product name, SKU, unit price, tax and discount on order_items. Historical orders must not change when catalogue data changes.

-   Use database constraints for invariants where possible: unique keys, foreign keys, check constraints and unique indexes.

-   Use transactions for checkout, inventory reservation, coupon redemption, payment capture bookkeeping and refund bookkeeping.

-   Use an outbox/event pattern for reliable post-commit events: write domain event/outbox row in the same transaction, then a worker publishes/sends it.

# 5. Database conventions

  ----------------------------------------------------------------------------------------------------------------------------------------------------------
  **Convention**                      **Decision**
  ----------------------------------- ----------------------------------------------------------------------------------------------------------------------
  Primary keys                        UUID, generated by application or database

  Currency                            currency_code CHAR(3), amount_paise BIGINT for INR (e.g. ₹125.50 = 12550)

  Time                                TIMESTAMPTZ in UTC

  Status                              VARCHAR with application enums plus database CHECK constraints where practical

  JSONB                               Only for provider payloads, flexible attributes or metadata; not as a substitute for relational columns

  Deletion                            Archive catalogue records; restrict hard deletion of financial/order records

  Indexes                             Index foreign keys and common filters; add composite indexes based on actual query patterns

  Concurrency                         Optimistic version column or row locks for critical stock/order updates; transaction isolation selected deliberately
  ----------------------------------------------------------------------------------------------------------------------------------------------------------

# 6. Relational database schema

The tables below are a logical PostgreSQL schema. Field names are snake_case. UUID IDs are primary keys unless noted. \`created_at\` and \`updated_at\` are omitted from some rows for readability but should be included on mutable business tables. Add foreign keys and indexes as indicated.

## 6.1 Identity and access

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                       **Notes / constraints**
  ----------------------- ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- -----------------------------------------------------------------------------------------------------------
  users                   id UUID PK; email CITEXT UNIQUE NOT NULL; password_hash TEXT; first_name TEXT; last_name TEXT; phone VARCHAR(20); status ENUM(active, blocked, pending_verification, deleted); email_verified_at TIMESTAMPTZ; last_login_at TIMESTAMPTZ; deleted_at TIMESTAMPTZ   Email normalized and unique. Never store plaintext passwords. For OAuth, password_hash may be null.

  roles                   id UUID PK; name VARCHAR UNIQUE; description TEXT                                                                                                                                                                                                                 Seed customer, support, admin, super_admin. Keep role names controlled.

  permissions             id UUID PK; code VARCHAR UNIQUE; description TEXT                                                                                                                                                                                                                 Examples: product.write, order.refund, user.block, settings.manage.

  user_roles              user_id UUID FK users; role_id UUID FK roles; assigned_by UUID FK users; assigned_at TIMESTAMPTZ; PK(user_id, role_id)                                                                                                                                            Many-to-many; assignment audited.

  role_permissions        role_id UUID FK roles; permission_id UUID FK permissions; PK(role_id, permission_id)                                                                                                                                                                              Allows granular RBAC.

  refresh_sessions        id UUID PK; user_id UUID FK users; token_hash TEXT UNIQUE; expires_at TIMESTAMPTZ; revoked_at TIMESTAMPTZ; ip_address INET; user_agent TEXT                                                                                                                       Store only hashed refresh token/session secret. Rotate and revoke.

  addresses               id UUID PK; user_id UUID FK users; recipient_name TEXT; phone VARCHAR(20); line1 TEXT; line2 TEXT; city TEXT; state TEXT; postal_code VARCHAR(12); country_code CHAR(2); landmark TEXT; is_default BOOLEAN; deleted_at TIMESTAMPTZ                                One user can have multiple addresses. Validate postal code and serviceability at checkout.

  user_preferences        user_id UUID PK/FK users; email_order_updates BOOLEAN; email_marketing BOOLEAN; in_app_updates BOOLEAN; restock_alerts BOOLEAN; price_drop_alerts BOOLEAN                                                                                                         Preferences are channel/category-specific. Transactional emails may be treated separately from marketing.
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 6.2 Catalogue

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                                                     **Notes / constraints**
  ----------------------- ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- -------------------------------------------------------------------------------------------------------------------------
  categories              id UUID PK; parent_id UUID FK categories NULL; name TEXT; slug CITEXT UNIQUE; description TEXT; image_url TEXT; is_active BOOLEAN; sort_order INT                                                                                                                                               Adjacency list supports nested categories. Prevent category cycles in service logic.

  brands                  id UUID PK; name TEXT UNIQUE; slug CITEXT UNIQUE; is_active BOOLEAN                                                                                                                                                                                                                             Optional brand directory.

  products                id UUID PK; category_id UUID FK categories; brand_id UUID FK brands NULL; name TEXT; slug CITEXT UNIQUE; description TEXT; ingredients TEXT; how_to_use TEXT; status ENUM(draft, published, archived); is_featured BOOLEAN; published_at TIMESTAMPTZ                                            Product is the catalogue concept, not a stock unit. Archive instead of deleting referenced products.

  product_variants        id UUID PK; product_id UUID FK products; title TEXT; sku CITEXT UNIQUE; barcode TEXT NULL; attributes JSONB; price_paise BIGINT; compare_at_price_paise BIGINT NULL; cost_price_paise BIGINT NULL; weight_grams INT; is_active BOOLEAN                                                          A variant is purchasable (e.g. 50ml/100ml). SKU belongs here. Check price \>= 0 and compare_at \>= price if used.

  product_images          id UUID PK; product_id UUID FK products; variant_id UUID FK product_variants NULL; storage_key TEXT; url TEXT; alt_text TEXT; sort_order INT; is_primary BOOLEAN                                                                                                                                Store object key as well as URL; files live in object storage, not database.

  product_attributes      id UUID PK; product_id UUID FK products; attribute_name TEXT; attribute_value TEXT                                                                                                                                                                                                              For structured filterable attributes; use controlled attributes where possible. Avoid uncontrolled JSON-only filtering.

  product_reviews         id UUID PK; product_id UUID FK products; variant_id UUID FK product_variants NULL; user_id UUID FK users; order_item_id UUID FK order_items NULL; rating SMALLINT; title TEXT; body TEXT; status ENUM(pending, approved, rejected); moderated_by UUID FK users NULL; moderated_at TIMESTAMPTZ   CHECK rating BETWEEN 1 AND 5. Consider one review per order item.
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Why Product and ProductVariant are separate: a product is the marketing/detail page; a variant is the actual purchasable unit with its own SKU, price and stock. Inventory should attach to the variant/SKU, not to the generic product.

## 6.3 Inventory

  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                            **Notes / constraints**
  ----------------------- ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------------------------------------------------------
  inventory_levels        id UUID PK; variant_id UUID FK product_variants UNIQUE; on_hand INT NOT NULL; reserved INT NOT NULL DEFAULT 0; low_stock_threshold INT; version INT NOT NULL DEFAULT 0; updated_at TIMESTAMPTZ                                                                         Available = on_hand - reserved. CHECK on_hand \>= 0 and reserved \>= 0 and reserved \<= on_hand. One location initially.

  inventory_movements     id UUID PK; variant_id UUID FK product_variants; movement_type ENUM(receipt, adjustment, reservation, release, sale, return, damage); quantity_delta INT; reference_type TEXT; reference_id UUID; reason TEXT; created_by UUID FK users NULL; created_at TIMESTAMPTZ   Append-only ledger of every stock movement. Never edit history; correct mistakes with compensating movements.

  stock_reservations      id UUID PK; order_id UUID FK orders; variant_id UUID FK product_variants; quantity INT; status ENUM(active, consumed, released, expired); expires_at TIMESTAMPTZ; created_at TIMESTAMPTZ                                                                               Reservation prevents two customers buying the last unit. Expire/release if payment is not completed within policy window.
  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Stock model: on_hand is physically recorded stock. reserved is stock temporarily held for unpaid/pending orders. Available stock is on_hand - reserved. On successful fulfilment/sale, reduce on_hand and reserved consistently and write ledger entries. Define whether the reservation is created at checkout start or order placement; for this project, create it when the pending order is created and release it on timeout/failure/cancellation.

## 6.4 Cart and checkout

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**                **Columns**                                                                                                                                                                                                                                                                                             **Notes / constraints**
  ------------------------ ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ----------------------------------------------------------------------------------------------------------------------------
  carts                    id UUID PK; user_id UUID FK users UNIQUE; currency_code CHAR(3); updated_at TIMESTAMPTZ                                                                                                                                                                                                                 One active cart per customer initially. Guest carts can stay client-side and merge after login.

  cart_items               id UUID PK; cart_id UUID FK carts; variant_id UUID FK product_variants; quantity INT; added_at TIMESTAMPTZ; UNIQUE(cart_id, variant_id)                                                                                                                                                                 Quantity \> 0. Revalidate price and stock on read and checkout.

  checkout_sessions        id UUID PK; user_id UUID FK users; cart_id UUID FK carts; address_id UUID FK addresses; status ENUM(created, pricing, pending_payment, completed, expired, failed); subtotal_paise BIGINT; discount_paise BIGINT; shipping_paise BIGINT; tax_paise BIGINT; total_paise BIGINT; expires_at TIMESTAMPTZ   Optional but useful to model checkout attempt separately from order. Snapshot quoted totals; final order is authoritative.

  checkout_session_items   id UUID PK; checkout_session_id UUID FK checkout_sessions; variant_id UUID FK product_variants; quantity INT; unit_price_paise BIGINT; product_name_snapshot TEXT; sku_snapshot TEXT                                                                                                                    Snapshot what was priced at checkout; do not rely on cart values later.
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 6.5 Orders, payments and refunds

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         **Notes / constraints**
  ----------------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ----------------------------------------------------------------------------------------------------------------------
  orders                  id UUID PK; order_number VARCHAR UNIQUE; user_id UUID FK users; address_snapshot JSONB; status ENUM(pending_payment, confirmed, processing, packed, shipped, delivered, cancelled, return_requested, returned, partially_refunded, refunded); payment_status ENUM(unpaid, pending, paid, failed, partially_refunded, refunded); currency_code CHAR(3); subtotal_paise BIGINT; discount_paise BIGINT; shipping_paise BIGINT; tax_paise BIGINT; total_paise BIGINT; placed_at TIMESTAMPTZ; cancelled_at TIMESTAMPTZ   Address snapshot preserves destination even if user edits address later. Keep order and payment statuses separate.

  order_items             id UUID PK; order_id UUID FK orders; product_id UUID FK products NULL; variant_id UUID FK product_variants NULL; product_name_snapshot TEXT; sku_snapshot TEXT; variant_snapshot JSONB; quantity INT; unit_price_paise BIGINT; discount_paise BIGINT; tax_paise BIGINT; line_total_paise BIGINT                                                                                                                                                                                                                     Immutable purchase snapshot. Product/variant FK may become null if catalogue record is purged, but snapshot remains.

  payments                id UUID PK; order_id UUID FK orders; provider VARCHAR; provider_order_id TEXT; provider_payment_id TEXT NULL; amount_paise BIGINT; currency_code CHAR(3); status ENUM(created, authorized, captured, failed, cancelled, refunded, partially_refunded); idempotency_key TEXT UNIQUE; provider_payload JSONB; paid_at TIMESTAMPTZ NULL                                                                                                                                                                                One order may have multiple payment attempts. Store provider references, never card data.

  payment_events          id UUID PK; provider VARCHAR; provider_event_id TEXT UNIQUE; event_type TEXT; payment_id UUID FK payments NULL; signature_verified BOOLEAN; payload JSONB; processed_at TIMESTAMPTZ NULL; received_at TIMESTAMPTZ                                                                                                                                                                                                                                                                                                   Webhook inbox/deduplication. Verify signature before trusting payload; process each provider event once.

  refunds                 id UUID PK; payment_id UUID FK payments; order_id UUID FK orders; provider_refund_id TEXT NULL; amount_paise BIGINT; reason TEXT; status ENUM(requested, processing, succeeded, failed); initiated_by UUID FK users; idempotency_key TEXT UNIQUE; completed_at TIMESTAMPTZ NULL                                                                                                                                                                                                                                     Support partial refunds. Total successful refunds must not exceed captured amount.

  order_status_history    id UUID PK; order_id UUID FK orders; from_status TEXT; to_status TEXT; note TEXT; changed_by UUID FK users NULL; created_at TIMESTAMPTZ                                                                                                                                                                                                                                                                                                                                                                             Append-only status timeline for customer support and audit.
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Why payment status is separate from order status: an order can be confirmed and later shipped while its payment remains paid; alternatively, a payment can fail while the order remains pending_payment. Combining both into one status creates ambiguous transitions.

## 6.6 Promotions

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                                                                                                       **Notes / constraints**
  ----------------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------------------------------------------------
  coupons                 id UUID PK; code CITEXT UNIQUE; description TEXT; discount_type ENUM(fixed, percentage); discount_value BIGINT; max_discount_paise BIGINT NULL; min_order_paise BIGINT; starts_at TIMESTAMPTZ; ends_at TIMESTAMPTZ; total_usage_limit INT NULL; per_user_limit INT NULL; usage_count INT DEFAULT 0; is_active BOOLEAN; first_order_only BOOLEAN   For percentage, discount_value is basis points (e.g. 1000 = 10%). Fixed value uses paise. Document this convention.

  coupon_products         coupon_id UUID FK coupons; product_id UUID FK products; PK(coupon_id, product_id)                                                                                                                                                                                                                                                                 Optional allow-list. Add coupon_categories similarly if required.

  coupon_redemptions      id UUID PK; coupon_id UUID FK coupons; user_id UUID FK users; order_id UUID FK orders UNIQUE; discount_paise BIGINT; redeemed_at TIMESTAMPTZ                                                                                                                                                                                                      Create in the same transaction as order placement/confirmation policy. Enforce usage limits under row lock.
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 6.7 Shipping and fulfilment

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**               **Columns**                                                                                                                                                                                                                                                                                **Notes / constraints**
  ----------------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ ------------------------------------------------------------------------------------------------------------------
  shipments               id UUID PK; order_id UUID FK orders; provider TEXT; service_name TEXT; tracking_number TEXT; tracking_url TEXT; status ENUM(pending, label_created, picked_up, in_transit, out_for_delivery, delivered, exception, returned); shipped_at TIMESTAMPTZ NULL; delivered_at TIMESTAMPTZ NULL   One order may have multiple shipments if split fulfilment is introduced; do not assume one-to-one forever.

  shipment_items          shipment_id UUID FK shipments; order_item_id UUID FK order_items; quantity INT; PK(shipment_id, order_item_id)                                                                                                                                                                             Supports partial shipments.

  shipment_events         id UUID PK; shipment_id UUID FK shipments; provider_event_id TEXT NULL; status TEXT; description TEXT; location TEXT; occurred_at TIMESTAMPTZ; raw_payload JSONB                                                                                                                           Append-only carrier tracking events; deduplicate provider events where IDs exist.

  shipping_zones          id UUID PK; name TEXT; postal_code_prefixes TEXT\[\]; state_code TEXT; is_active BOOLEAN                                                                                                                                                                                                   Basic zone model. For production, use a carrier serviceability API rather than hard-coded postal prefixes alone.

  shipping_rates          id UUID PK; zone_id UUID FK shipping_zones; min_order_paise BIGINT; max_weight_grams INT; fee_paise BIGINT; free_shipping_threshold_paise BIGINT NULL; is_active BOOLEAN                                                                                                                   Quote at checkout; snapshot actual charge on order.
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 6.8 Notifications, support and audit

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Table**                 **Columns**                                                                                                                                                                                                                                  **Notes / constraints**
  ------------------------- -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ------------------------------------------------------------------------------------------------------------------------------------
  notifications             id UUID PK; user_id UUID FK users; type TEXT; title TEXT; body TEXT; data JSONB; read_at TIMESTAMPTZ NULL; created_at TIMESTAMPTZ                                                                                                            In-app notification inbox. \`data\` should contain safe identifiers/deep-link metadata, not secrets.

  notification_deliveries   id UUID PK; notification_id UUID FK notifications; channel ENUM(email, in_app); destination TEXT; status ENUM(queued, sent, failed, skipped); provider_message_id TEXT; attempts INT; last_error TEXT; sent_at TIMESTAMPTZ                   Track delivery separately from notification content; retries are handled by worker.

  notification_templates    id UUID PK; key TEXT UNIQUE; channel TEXT; subject_template TEXT; body_template TEXT; is_active BOOLEAN                                                                                                                                      Version templates and avoid hardcoding email copy in business services.

  support_tickets           id UUID PK; user_id UUID FK users; order_id UUID FK orders NULL; subject TEXT; category TEXT; priority ENUM(low, normal, high, urgent); status ENUM(open, in_progress, waiting_customer, resolved, closed); assigned_to UUID FK users NULL   Customer can see own tickets; support agents see tickets allowed by role.

  support_messages          id UUID PK; ticket_id UUID FK support_tickets; sender_id UUID FK users; body TEXT; attachment_url TEXT NULL; created_at TIMESTAMPTZ                                                                                                          Append-only conversation; sanitize content and validate attachments.

  audit_logs                id UUID PK; actor_user_id UUID FK users NULL; action TEXT; entity_type TEXT; entity_id UUID; before_data JSONB; after_data JSONB; ip_address INET; created_at TIMESTAMPTZ                                                                    Record sensitive admin changes, stock adjustments, refunds, bans, role changes and settings. Restrict access.

  outbox_events             id UUID PK; aggregate_type TEXT; aggregate_id UUID; event_type TEXT; payload JSONB; created_at TIMESTAMPTZ; published_at TIMESTAMPTZ NULL; attempts INT DEFAULT 0                                                                            Written in same DB transaction as business change; worker publishes and marks processed. Prevents lost emails/events after commit.
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 7. Key relationships (high-level ER model)

> users 1\-\--N addresses\
> users 1\-\--1 carts 1\-\--N cart_items N\-\--1 product_variants N\-\--1 products\
> products N\-\--1 categories; products 1\-\--N product_images; products 1\-\--N product_variants\
> product_variants 1\-\--1 inventory_levels; product_variants 1\-\--N inventory_movements\
> users 1\-\--N orders 1\-\--N order_items\
> orders 1\-\--N payments 1\-\--N refunds\
> orders 1\-\--N shipments 1\-\--N shipment_events\
> orders 1\-\--N order_status_history\
> users 1\-\--N notifications; notifications 1\-\--N notification_deliveries\
> coupons 1\-\--N coupon_redemptions; users 1\-\--N coupon_redemptions\
> users N\-\--N roles N\-\--N permissions (through join tables)

Important: some logical relationships are intentionally not strict one-to-one. A customer can have several payment attempts, an order can have multiple shipments, and an order can have partial refunds.

# 8. Critical workflows

## 8.1 Product browsing

1.  Client requests published products with pagination, filters and sort.

2.  API applies visibility, active-variant and category rules; never returns draft/archived products.

3.  Use indexed database queries. Cache popular category/product responses in Redis only if needed; invalidate cache on product updates.

4.  Product detail returns variants, current price, images, stock availability indicator and review summary. Do not expose exact stock if the business does not want to.

## 8.2 Add to cart

5.  Authenticated customer sends variant_id and quantity.

6.  Backend verifies product is published, variant active, quantity positive and user not blocked.

7.  Backend upserts cart_items by (cart_id, variant_id).

8.  Return authoritative cart lines and calculated display totals. Prices are recalculated at checkout, not trusted from cart payload.

## 8.3 Checkout and inventory reservation

9.  Customer chooses address and starts checkout.

10. Backend fetches cart, current variant prices, applicable taxes, shipping quote and coupon eligibility.

11. Begin database transaction. Lock relevant inventory rows in a consistent order (e.g. sorted variant IDs) to reduce deadlocks.

12. Revalidate available stock = on_hand - reserved. If insufficient, reject checkout with a clear item-level error.

13. Calculate totals server-side. Create order and order_items snapshots. Create stock_reservations and increment inventory_levels.reserved.

14. Create payment record and idempotency key. Commit transaction.

15. Create provider payment order through payment adapter. Persist provider order ID. If provider call fails, mark attempt failed and release reservation according to policy.

16. Customer completes payment. Browser redirect is informational only; wait for verified provider webhook or server-to-server verification.

17. On verified capture: mark payment captured, mark order confirmed, consume reservation (reduce on_hand and reserved), write inventory movement and order history, write outbox event.

18. If payment fails or reservation expires: release reserved quantity, update order/payment state and notify customer.

Design decision: never decrement stock directly from the browser or trust a cart\'s displayed stock. The stock reservation transaction is what prevents two concurrent checkouts from buying the same final unit.

## 8.4 Payment webhook

19. Receive provider webhook on a public endpoint.

20. Verify provider signature using raw request body and configured secret.

21. Insert provider_event_id into payment_events with a unique constraint. Duplicate event IDs are acknowledged without repeating side effects.

22. Locate payment using provider references; validate amount, currency and expected order.

23. Apply allowed state transition inside a transaction. Record event and update payment/order/reservation.

24. Write outbox event for email/in-app notification. Return success quickly; perform slow email work asynchronously.

25. Run periodic reconciliation against provider records to catch missed webhooks or mismatched states.

## 8.5 Cancellation, return and refund

26. Customer requests cancellation only while order is in an allowed pre-dispatch state; backend checks ownership and current state.

27. After dispatch, use return request rather than cancellation. Capture reason and optional evidence.

28. Admin approves/rejects return. On returned goods receipt, decide restockable/damaged quantity and create inventory movement.

29. Initiate refund through provider using an idempotency key. Persist refund request before/with provider call.

30. Update refund only from verified provider response/webhook. Recalculate order payment_status based on total successful refunds.

## 8.6 Shipping and tracking

31. Admin marks order ready to fulfil and creates shipment record.

32. Shipment can be created manually for MVP or through a carrier adapter.

33. Store tracking number, carrier and tracking URL; append each carrier update to shipment_events.

34. Update shipment status using valid transition rules. A shipment delivery event may update order to delivered only when all shipment items are delivered.

35. Notify customer asynchronously on meaningful milestones.

## 8.7 Coupon redemption

36. Validate active dates, minimum spend, eligible products/categories, customer eligibility and per-user usage.

37. Calculate discount on server using integer arithmetic and configured rounding policy.

38. During checkout transaction, lock coupon row or use atomic conditional update to enforce global usage limit.

39. Create coupon_redemption linked uniquely to order. Never rely on a frontend validation result as final.

# 9. State machines

## Order state

> pending_payment -\> confirmed -\> processing -\> packed -\> shipped -\> delivered
>
> pending_payment -\> cancelled \| failed
>
> confirmed/processing -\> cancelled (only if fulfilment policy permits)
>
> delivered -\> return_requested -\> returned

Refund state is tracked separately. A delivered order may be partially refunded without changing its fulfilment state.

## Payment state

> created -\> authorized -\> captured
>
> created/authorized -\> failed \| cancelled
>
> captured -\> partially_refunded -\> refunded

Only verified provider events or trusted server-side provider checks can advance payment state. Reject invalid backwards transitions except controlled reconciliation.

## Shipment state

> pending -\> label_created -\> picked_up -\> in_transit -\> out_for_delivery -\> delivered
>
> in_transit/out_for_delivery -\> exception
>
> exception -\> in_transit \| returned

Carrier event order is not guaranteed. Store raw events and apply monotonic/allowed transitions rather than blindly overwriting status with the latest-arriving webhook.

# 10. API design baseline

Use versioned REST endpoints under /api/v1. Return consistent error shapes, pagination metadata and request IDs. Validate request bodies with DTO/schema validation. The list below is a starting contract, not a complete OpenAPI specification.

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Area**                            **Example endpoints**
  ----------------------------------- -------------------------------------------------------------------------------------------------------------------------------------
  Auth                                POST /auth/register, POST /auth/login, POST /auth/refresh, POST /auth/logout, POST /auth/forgot-password, POST /auth/reset-password

  Profile                             GET /me, PATCH /me, DELETE /me, GET/POST/PATCH/DELETE /me/addresses

  Catalogue                           GET /products, GET /products/:slug, GET /categories, GET /products/:id/reviews

  Cart                                GET /cart, POST /cart/items, PATCH /cart/items/:id, DELETE /cart/items/:id

  Checkout                            POST /checkout/quote, POST /checkout, GET /checkout/:id

  Orders                              GET /me/orders, GET /me/orders/:id, POST /me/orders/:id/cancel, POST /me/orders/:id/returns

  Wishlist                            GET /me/wishlist, POST /me/wishlist/items, DELETE /me/wishlist/items/:id

  Notifications                       GET /me/notifications, PATCH /me/notifications/:id/read, PATCH /me/preferences

  Admin products                      POST /admin/products, PATCH /admin/products/:id, POST /admin/products/:id/archive, POST /admin/products/:id/variants

  Admin inventory                     GET /admin/inventory, POST /admin/inventory/adjustments, GET /admin/inventory/movements

  Admin orders                        GET /admin/orders, GET /admin/orders/:id, POST /admin/orders/:id/fulfil, POST /admin/orders/:id/refunds

  Admin customers                     GET /admin/customers, POST /admin/customers/:id/block, POST /admin/customers/:id/unblock

  Promotions                          GET/POST/PATCH /admin/coupons, POST /checkout/validate-coupon

  Payments                            POST /payments/webhooks/razorpay

  Shipping                            POST /admin/orders/:id/shipments, GET /me/orders/:id/tracking

  Support                             GET/POST /me/tickets, POST /me/tickets/:id/messages, GET /admin/tickets
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 11. Security and reliability requirements

-   Use HTTPS only; secure, HttpOnly, SameSite cookies for browser sessions where applicable. Protect state-changing cookie-authenticated requests against CSRF.

-   Hash passwords with Argon2id or bcrypt using appropriate cost. Add login throttling, password reset expiry and email verification.

-   Enforce RBAC and resource ownership in backend services. Admin routes require explicit permissions.

-   Validate and normalize all inputs. Use ORM parameterization; never build SQL by string concatenation.

-   Rate-limit login, password reset, coupon validation, reviews and public endpoints.

-   Verify Razorpay webhook signatures; never trust payment success query parameters from the browser.

-   Use idempotency keys for checkout/payment/refund operations. Make webhook processing safe to retry.

-   Use signed URLs for private uploads; validate MIME type, extension and size; scan files where feasible.

-   Keep secrets in environment/secret manager, never in source control or frontend bundles.

-   Do not log passwords, tokens, full payment payload secrets or unnecessary personal data.

-   Back up PostgreSQL and test restore. Define retention policy for user and financial records.

# 12. Background jobs and events

  --------------------------------------------------------------------------------------------------------------------------------------------------------
  **Job/event**                **Trigger**                                   **Expected behaviour**
  ---------------------------- --------------------------------------------- -----------------------------------------------------------------------------
  order.confirmed              Verified payment captured                     Send confirmation email and in-app notification; enqueue invoice generation

  order.shipped                Shipment marked picked up/shipped             Send tracking notification

  order.delivered              All shipment items delivered                  Send delivery notification; optionally request review later

  payment.reservation_expiry   Reservation timeout reached                   Check payment state; release stock only if payment not captured

  inventory.low_stock          Available quantity crosses threshold          Notify admin; deduplicate alerts until stock recovers

  wishlist.restock_alert       Stock changes from unavailable to available   Notify opted-in users, throttled and deduplicated

  coupon.expiry                Scheduled time                                Deactivate or mark coupon expired

  abandoned_cart               Cart inactive for configured duration         Send marketing reminder only with appropriate consent; avoid spam

  daily.sales_summary          Scheduled daily                               Generate admin report from settled payment/refund data
  --------------------------------------------------------------------------------------------------------------------------------------------------------

Queue jobs must be retryable and idempotent. Use exponential backoff for transient failures, a dead-letter/failure queue for exhausted jobs, and operational visibility into failed jobs.

# 13. Admin analytics definitions

  ------------------------------------------------------------------------------------------------------------------------------------------------------
  **Metric**                          **Recommended definition**
  ----------------------------------- ------------------------------------------------------------------------------------------------------------------
  Gross sales                         Sum of order item line totals before refunds, excluding cancelled/unpaid orders according to a documented policy

  Net revenue                         Captured payment amount minus successful refunds; define treatment of tax/shipping explicitly

  Orders                              Count of orders by placed_at and selected status scope

  Average order value                 Eligible gross/net sales divided by eligible paid orders; state which definition the dashboard uses

  Refund rate                         Successful refund amount divided by captured payment amount for the selected period

  Low stock                           Available quantity (on_hand - reserved) \<= low_stock_threshold

  Top products                        Rank by units sold or net sales; label which measure is used
  ------------------------------------------------------------------------------------------------------------------------------------------------------

For a first version, calculate dashboard metrics with indexed SQL queries and date filters. Add materialized views or a reporting pipeline only when query performance warrants it.

# 14. Testing strategy and acceptance criteria

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Area**                            **Tests that must exist**
  ----------------------------------- ------------------------------------------------------------------------------------------------------------------------------------------------------
  Auth/RBAC                           Unauthenticated access rejected; customer cannot access another user\'s resources; blocked user cannot place order; admin permission checks enforced

  Catalogue                           Draft product hidden publicly; inactive variant cannot be purchased; pagination/filter/sort behave correctly

  Cart                                Duplicate variant merges quantity; invalid quantity rejected; price is not accepted from client

  Inventory                           Two simultaneous purchases cannot oversell; reservation expiry releases stock once; duplicate release does not double-increment

  Checkout                            Totals computed server-side; coupon limits enforced under concurrency; order item snapshots remain stable

  Payments                            Invalid webhook signature rejected; duplicate event does not double-confirm; amount/currency mismatch flagged; failed payment handled

  Refunds                             Refund cannot exceed captured amount; duplicate refund request is idempotent

  Shipping                            Out-of-order carrier event does not regress delivered state; partial shipment supported if enabled

  Notifications                       Failed email retries; duplicate event does not send duplicate transactional email

  Admin                               Sensitive changes create audit log; product deletion does not destroy historical order details
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Release gate: every critical purchase-path workflow must have integration tests against a real test database (e.g. PostgreSQL test container), not only mocked repository tests. Include at least one concurrency test for inventory reservation.

# 15. Observability and operations

-   Structured application logs with request_id, user_id (where safe), route, status and duration.

-   Centralized error reporting and alerting for 5xx spikes, payment webhook failures, queue backlog and job failures.

-   Health endpoints: liveness and readiness; readiness checks database and Redis connectivity.

-   Metrics: API latency, error rate, payment success/failure, checkout conversion, inventory reservation conflicts, queue age and email failure rate.

-   Audit logs for admin and financial actions.

-   Database migrations committed with code; deploy migrations safely and avoid destructive changes without a backfill plan.

# 16. Suggested repository structure

> cozy/\
> apps/\
> web/ \# Next.js customer storefront\
> admin/ \# Next.js admin UI (can share app initially)\
> api/ \# NestJS API\
> worker/ \# BullMQ processors (can live in api initially)\
> packages/\
> database/ \# Prisma schema, migrations, seed\
> contracts/ \# shared DTO/types, API contracts\
> config/ \# lint, TypeScript and environment config\
> infra/\
> docker/\
> compose.yaml\
> docs/\
> architecture.md\
> api-openapi.yaml\
> decisions/\
> .github/workflows/ \# CI pipelines

A monorepo is optional. A single Next.js app plus a separate NestJS API repository is also valid. Choose the structure you can maintain; do not add deployment complexity merely to look enterprise-like.

# 17. Delivery roadmap

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Phase**                **Scope**                                                                                        **Definition of done**
  ------------------------ ------------------------------------------------------------------------------------------------ ---------------------------------------------------------------------------------------
  0\. Foundation           Repo structure, environment config, Docker Compose for PostgreSQL/Redis, Prisma migrations, CI   Fresh clone can run locally; migrations and seed work; CI runs lint/typecheck/tests

  1\. Identity             Users, sessions, addresses, RBAC, account settings                                               Registration/login/reset flows work; resource ownership and role tests pass

  2\. Catalogue            Categories, products, variants, images, search/filter                                            Admin can manage catalogue; public API exposes published products only

  3\. Cart & wishlist      Persistent cart, guest merge, wishlist                                                           Cart is server-authoritative for signed-in users; duplicate items handled

  4\. Orders & inventory   Checkout quote, order snapshots, reservations, stock ledger                                      Concurrent checkout cannot oversell; order state transitions tested

  5\. Payments             Razorpay order creation, webhook inbox, refunds                                                  Verified webhooks update payment/order exactly once; test mode end-to-end

  6\. Admin operations     Orders, stock adjustments, customers, coupons, dashboard                                         Admin actions permission-checked and audited

  7\. Fulfilment           Shipments, tracking events, cancellation/returns                                                 Customer can see shipment status; admin can process fulfilment and returns

  8\. Notifications        In-app inbox, email templates, BullMQ jobs                                                       Transactional notifications retry safely and are deduplicated

  9\. Hardening            Integration tests, rate limits, monitoring, backups, deployment                                  Critical path stable in staging; logs/alerts/backups and restore procedure documented
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Suggested order is deliberate: catalogue and identity precede cart; inventory and order rules precede payments; reliable domain events precede notifications. Avoid building analytics before the underlying event and payment data is trustworthy.

# 18. Product decisions to confirm before implementation

-   Are product variants required for every product, or can a product have one default variant? Recommendation: always create at least one variant so all sellable stock maps consistently to a SKU.

-   Is checkout allowed for guests? Recommendation: allow guest checkout only if you implement verified email/phone and a secure order lookup flow; otherwise require account login for the first release.

-   At what point is stock reserved? Recommendation: when pending order/payment is created, with a short expiry and reliable release job.

-   How long can a payment reservation remain active? Set a provider-aware timeout and reconcile late payment success before releasing or refunding.

-   Which shipping provider will be used? Start with manual shipment entry and a provider adapter interface; integrate a carrier API later.

-   Are taxes calculated by product category/HSN and destination? If yes, define the tax model and obtain appropriate accounting guidance before production use.

-   Can customers cancel after shipment? Recommendation: no direct cancellation after dispatch; create a return workflow.

-   Can admins edit an order after payment? Recommendation: do not mutate paid order lines or totals. Use cancellation/refund/reorder adjustments with audit history.

-   Will the app support multiple warehouses? Recommendation: not in MVP, but add a location_id to inventory tables before multi-warehouse support if it becomes likely.

# 19. Recommended MVP boundary

For the first usable full-stack release, implement: customer authentication and addresses; product/category/variant catalogue; persistent cart and wishlist; checkout; inventory reservation; Razorpay test-mode payments and verified webhooks; order history; basic admin catalogue/inventory/order management; email and in-app order notifications; Docker, tests and deployment.

Defer advanced loyalty, multiple warehouses, AI recommendations, complex campaign automation, multi-carrier orchestration and elaborate BI. These add scope without proving the core commerce lifecycle more effectively.

# 20. Final engineering principles

40. Treat the database as the source of truth, not browser storage.

41. Never trust client-supplied price, discount, stock, role or payment status.

42. Make every money/stock operation transactional and safe to retry.

43. Preserve historical order snapshots.

44. Keep order, payment, refund and shipment lifecycles separate.

45. Use an append-only movement/event history for stock, payments and administrative changes.

46. Prefer a modular monolith with clean boundaries over premature microservices.

47. Write tests for failure paths and concurrent requests, not only happy paths.
