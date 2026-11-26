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

Catalog, cart, and account sections stream through `Deferred`. The catalog search works as a normal
GET form and uses an HTML fragment swap when its browser controller is active. Only the results
animate during a search. Reduced-motion preferences disable both effects. The cart starts with sample
products. Quantity changes and removals update its estimated totals and are saved in the current
browser.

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
