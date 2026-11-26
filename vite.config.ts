import { cloudflare } from "@cloudflare/vite-plugin";
// A package import lets Vite bundle Ruwuter's TypeScript plugin when loading this config.
import { ruwuter } from "#ruwuter-vite";
import tailwindcss from "@tailwindcss/vite";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

function publishRuwuterModules(): Plugin {
  const modules = new Map<string, string>();

  return {
    name: "publish-ruwuter-modules",
    sharedDuringBuild: true,
    apply: "build",
    generateBundle(_options, bundle) {
      const entries = Object.values(bundle).filter(
        (output) =>
          output.type === "chunk" && /^assets\/ruwuter-.+-[a-f0-9]{8}\.js$/.test(output.fileName),
      );
      const pending = entries.map(({ fileName }) => fileName);

      // Publish the browser graph, including shared chunks, without exposing the Worker entry.
      for (const fileName of pending) {
        if (modules.has(fileName)) continue;
        const chunk = bundle[fileName];
        if (chunk?.type !== "chunk" || !fileName.startsWith("assets/")) {
          this.error(`Unexpected import in a Ruwuter browser module: ${fileName}`);
        }
        modules.set(fileName, chunk.code);
        pending.push(...chunk.imports, ...chunk.dynamicImports);
      }
    },
    buildApp: {
      order: "post",
      async handler({ config, environments }) {
        if (!modules.size) throw new Error("Ruwuter emitted no browser modules.");
        const directory = resolve(config.root, environments.client.config.build.outDir);
        await Promise.all(
          Array.from(modules, async ([fileName, code]) => {
            const output = resolve(directory, fileName);
            await mkdir(dirname(output), { recursive: true });
            await writeFile(output, code);
          }),
        );
        modules.clear();
      },
    },
  };
}

export default defineConfig({
  plugins: [cloudflare(), tailwindcss(), ruwuter({ appFolder: "./app" }), publishRuwuterModules()],
});
