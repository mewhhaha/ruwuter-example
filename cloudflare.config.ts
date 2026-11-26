import { bindings, defineConfig, exports as workerExports } from "cf/config";

export default defineConfig({
  worker: {
    name: "ruwuter-example",
    entrypoint: "./worker/main.ts",
    compatibilityDate: "2026-11-26",
    compatibilityFlags: ["nodejs_compat"],
    exports: {
      DemoRegistry: workerExports.durableObject({ storage: "sqlite" }),
      DemoSession: workerExports.durableObject({ storage: "sqlite" }),
    },
    env: {
      FAKE_STORE_API_URL: bindings.text("https://fakestoreapi.com"),
      DEMO_REGISTRY: bindings.durableObject({
        worker: "ruwuter-example",
        exportName: "DemoRegistry",
      }),
      DEMO_SESSIONS: bindings.durableObject({
        worker: "ruwuter-example",
        exportName: "DemoSession",
      }),
    },
    observability: { logs: { enabled: true } },
  },
});
