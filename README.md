# Ruwuter E-commerce Example

ModernStore is a Cloudflare Workers storefront demo built with Ruwuter 0.7, Vite, and Tailwind CSS.
It uses the Fake Store API for product data and serves a small sample catalog when the API is unavailable.

## Development

Use Node.js 24.22 or newer in the Node 24 line and pnpm 12.23.0.

```sh
pnpm install
pnpm run cf-typegen
pnpm run dev
```

The official Ruwuter Vite plugin generates `app/routes.ts` and `app/controllers.ts` from the app's
routes and `*.client.ts` files. Routes export HTTP methods and return Fetch responses. The shared
layout opts into native cross-document View Transitions for the catalog and product detail pages.
Product artwork moves between a product card and its detail page in both directions. The return
link takes you to the matching card when it is in the catalog. Top-level navigation changes pages
without a fade.

Browsers with the Navigation API keep the storefront shell in place and update the main content
as visitors follow links or submit demo forms. Back and Forward restore the active page and scroll
position. Links and forms also work as native navigations.

The catalog and related products arrive in the initial HTML, with fixed image frames that hold
their size while the artwork loads. The catalog search works as a normal GET form and swaps the
results when its browser controller is active. Searches update the URL, and browser Back and
Forward restore the query and results. Product cards and detail pages show the current cart
quantity. Their controls and the cart page work as native forms and update in place when their
controllers are active. The product detail wishlist button toggles in place.

## Demo sessions

The first saved change creates a session cookie. New carts start empty. Each session has its own
SQLite-backed Durable Object for the cart, wishlist, profile,
address, preferences, demo orders, and support requests. Orders and support requests are
simulated. Use sample details. Account settings can reset the session's demo data.

The pool has 128 reusable slots and caps the serialized payload at 12 KiB per slot, for at most
1.5 MiB of live demo payload plus the small registry and Cloudflare storage overhead. On admission
at capacity, the least recently used session is evicted. Its next visit starts a new demo instead
of restoring the previous data. Cloudflare meters requests separately. The first deploy provisions
two SQLite-backed Durable Object classes, `DemoRegistry` and `DemoSession`.

## Checks and deployment

```sh
pnpm run fmt
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run deploy
```

Authenticate with `pnpm exec cf auth login` or set a Cloudflare API token before deploying. The
Worker's name and Fake Store API URL are configured in `cloudflare.config.ts`.

For Cloudflare Workers Builds, use the repository root and the commands `pnpm run build` and
`npx cf deploy`.
