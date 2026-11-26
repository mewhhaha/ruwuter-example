/// <reference types="vite/client" />

declare module "*?ruwuter-controller-url" {
  const href: string;
  export default href;
}

declare module "cloudflare:workers" {
  export const DurableObject: typeof import("@cloudflare/workers-types/index.ts").CloudflareWorkersModule.DurableObject;
}
