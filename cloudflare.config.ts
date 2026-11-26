import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "ruwuter-example",
    entrypoint: "./worker/main.ts",
    compatibilityDate: "2026-11-26",
    compatibilityFlags: ["nodejs_compat"],
    env: { FAKE_STORE_API_URL: bindings.text("https://fakestoreapi.com") },
    observability: { logs: { enabled: true } },
  },
});
