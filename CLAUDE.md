# Project guidance

This Cloudflare Workers example uses Ruwuter, Vite, Tailwind CSS, and TypeScript.

- `pnpm run dev` starts the Cloudflare Vite dev server through `cf`.
- `pnpm run cf-typegen` generates Worker environment types. `pnpm run build` generates those types
  and the production bundle.
- Run `pnpm run fmt`, `pnpm run lint`, and `pnpm run typecheck` when editing.
- Routes in `app/routes/` export HTTP method handlers. The official Ruwuter Vite plugin generates
  `app/routes.ts` and `app/controllers.ts`. Change the corresponding source files to update them.
- `worker/main.ts` exports the Ruwuter Fetch handler. `app/document.tsx` is the shared HTML layout.
- `cloudflare.config.ts` defines the Worker. `pnpm run deploy` builds and deploys it through `cf`.
