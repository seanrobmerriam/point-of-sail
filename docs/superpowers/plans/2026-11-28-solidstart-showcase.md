# Point of Sail SolidStart showcase plan

**Goal**  
Build on the existing SolidStart v2 app. Server-render the register and admin
pages, use SolidStart server functions for business reads and writes, and keep
Ark UI for the sidebar. Use Solid Router for application
data and Zod for validation at the server boundary.

## 1. Establish the SSR and server-function baseline

- [x] Keep the Vite/Nitro setup in `vite.config.ts`, the document in
  `src/entry-server.tsx`, and the Solid Router shell in `src/app.tsx`.
  Capture the current route URLs, category filtering, order updates, and
  404 response in production-build smoke tests.
- [x] Add `src/features/catalog/queries.ts` with a named `query` for the
  register and one for filtered products. Put `"use server"` inside each
  async query function. Move the sample data behind those functions first.
  Parse category input with Zod on the server and return view models with
  only the fields the UI needs.
- [x] Export `route.preload` from the register and Products route modules to
  start their queries early. Read those same queries with `createAsync`,
  using identical validated arguments for preload and render. Keep the
  catalog and categories in SSR, with narrow Suspense and ErrorBoundary
  boundaries.
- [x] Verify that a direct request renders product content with JavaScript
  disabled, valid category URLs still filter, and hydration reuses initial
  data. Check that client navigation and intent preloading work and server
  implementation code stays out of the browser bundle.

## 2. Add durable data and request-scoped authorization

SQLite-backed catalog reads, request ID middleware, and operator sessions
are in place. Signed-in catalog reads are scoped to the session location.
Managers can save tax rates, manage products, and update their location name
through server actions.

- [x] Add SQLite migrations and seed data for locations, operators,
  categories, products, tax settings, and draft orders. Put database access,
  secret configuration, and repository code under `src/server/`. Validate
  server environment variables with Zod at startup.
- [x] Wire SolidStart middleware through the `solidStart()` Vite plugin for
  request IDs and private cache policy. Resolve and memoize sessions per
  request in the server layer. Use SolidStart HTTP
  cookie/session helpers and secure session cookies. Keep middleware scoped
  to shared request concerns. Enforce session, role, and location permissions
  inside each protected server function and API handler, including calls made
  independently of the corresponding page.
- [x] Replace sample catalog query internals with location-scoped repository
  reads. Add product, tax, and settings forms with Solid Router `action`,
  server-side Zod validation, field errors, and targeted revalidation.
  Keep HTML and data for authenticated routes private.
- [x] Test direct server-function calls with missing sessions, wrong locations,
  malformed inputs, and cross-origin mutation attempts. Check the pinned
  SolidStart version's request protections and enforce same-origin mutations
  wherever the app relies on cookie authentication.

## 3. Make the order server-authoritative

- [ ] Add `src/features/orders/queries.ts` and `actions.ts` for the current
  order, add item, set quantity, and remove item. Use server-only query and
  action bodies. In `src/server/orders/`, resolve the draft from the session
  and location. Accept product IDs and quantities and resolve prices and tax
  rules from server records.
- [ ] Calculate line totals, subtotal, tax, and total in integer minor units.
  Document tax rounding and snapshot the amounts on completion. Persist
  mutation IDs with each write and check revisions for edits that could
  overwrite a newer change. Keep missing tax configuration explicit.
- [ ] SSR the order count and an order review page. Reuse the server order
  query in the inline order panel and use `useSubmission` to show pending
  and error states. Revalidate the
  order query when an action succeeds. Verify single-flight mutation and
  revalidation behavior in the pinned Solid Router/SolidStart versions.
- [ ] Provide native POST forms for basic add and quantity changes, with an
  SSR order page as the no-JavaScript destination. Use the live order
  panel for hydrated interactions.
- [ ] Test persistence after refresh, repeated clicks, retry deduplication,
  concurrent updates, stale prices, rounding, and the no-JavaScript form
  path. Verify callers cannot change totals by supplying their own prices.

## 4. Complete the Stripe and Sales workflows

- [ ] Confirm the Stripe Terminal reader/platform and tax behavior before
  implementing payment capture. Start in test mode. Use server functions
  for checkout initiation, payment status, and any reader credentials needed
  by the chosen integration. Keep hardware and browser SDK calls in the
  interactive reader UI.
- [ ] Persist a checkout attempt with its Stripe idempotency key before
  calling Stripe. Lock the priced order while payment is pending and
  reconcile ambiguous results before starting another attempt.
- [ ] Add `src/routes/api/stripe/webhook.ts` with a SolidStart `POST` handler.
  Verify signatures against the raw body and apply provider events
  idempotently in the database. Use API routes for external callbacks and
  operational HTTP endpoints.
- [ ] Render Sales from recorded orders and payments with validated URL
  filters and pagination. Rank Most Ordered from completed sales within
  the current location and a documented reporting window.
- [ ] Test Stripe test-mode success, decline, timeouts, replayed and
  out-of-order events, and process restart recovery. Verify successful
  payment appears exactly once in Sales.

## 5. Verify the SolidStart showcase in production

| Feature | Demonstration and acceptance check |
| --- | --- |
| Full-document SSR | Register, Products, Sales, Taxes, Settings, and order review deliver meaningful HTML on direct requests, subject to authentication. |
| Streaming and Suspense | Render the primary Sales list with the page and stream slower secondary aggregates through a separate boundary. Verify chunks arrive before the slow query completes on the production host. |
| Server functions and preloading | SSR and client navigation use the same queries. Verify deduplication, serialized data reuse, and targeted revalidation after mutations. |
| Progressive enhancement | Verify native order forms submit and return useful server-rendered feedback with JavaScript disabled. Verify hydration adds sidebar and live order updates. |
| Client-only integration | SSR a reader status shell and load browser-dependent Stripe hardware code when its widget is needed. |
| File routing and HTTP semantics | Verify route metadata, redirects, 404 status, and API route responses. |
| Deployment and observability | Run type checking, unit tests for money and order invariants, production builds, and SSR/browser smoke tests in CI. Use SolidStart's development toolbar to inspect server function calls and request IDs to trace production failures. |

**References**  
[SolidStart v2](https://docs.solidjs.com/solid-start/v2) ·
[Data fetching](https://docs.solidjs.com/solid-start/v2/building-your-application/data-fetching) ·
[Solid Router actions](https://docs.solidjs.com/solid-router/concepts/actions) ·
[API routes](https://docs.solidjs.com/solid-start/v2/building-your-application/api-routes)
