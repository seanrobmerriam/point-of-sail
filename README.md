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
