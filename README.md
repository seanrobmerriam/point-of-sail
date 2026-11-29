# Point of Sail

A TypeScript and SolidStart v2 starter for a Stripe-based point of sale. Ark UI
provides interactive primitives, with shared styles in `src/app.css`.

## Local development

Requires Node.js 24 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

Vite prints the local URL at startup. The register page lives in
`src/routes/index.tsx`.

## Verification and production

```sh
pnpm typecheck
pnpm build
node scripts/smoke-ssr.mjs
pnpm start
```

## Stripe

The starter runs without Stripe credentials. Payment processing is pending.
When adding checkout, keep Stripe secret keys and payment creation on the
server. The browser should only receive public configuration and the client
data needed to complete a payment.

## SQLite demo catalog

Without `SQLITE_PATH`, the app runs with its bundled sample catalog. For
persistent local storage, set a file path and initialize the SQLite database:

```sh
export SQLITE_PATH=./data/point-of-sail.sqlite
node scripts/init-db.mjs --seed-demo
pnpm dev
```

The initializer applies pending migrations and can be run again. Use
`--seed-demo` to populate or expand the demo catalog. SQLite uses Node's built-in
driver. Any existing PostgreSQL data requires a separate migration.

The seed can be rerun. Public catalog reads are scoped to active products
at the demo location. Signed-in operators see the catalog for the location
associated with their access key. The open order still lives in browser memory.

### Operator access

With the database configured, provision a key for an existing location:

```sh
node scripts/provision-operator.mjs demo operator@example.invalid cashier
```

The command prints the access key once. Share it securely with the operator,
who enters it under Settings. Reissuing a key revokes the previous key and
its sessions. Sessions expire after eight hours and sign-out revokes the
current session. Sign-in requires HTTPS outside local loopback development.

Managers can open **Manage products** from Settings to add, edit, or deactivate
products at their location. Managers can also change the location name from
Settings and set the location rate from Taxes.
