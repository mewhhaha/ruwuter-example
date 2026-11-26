import { cloudflare } from "@cloudflare/vite-plugin";
import { ruwuter } from "@mewhhaha/ruwuter/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare(), tailwindcss(), ruwuter({ appFolder: "./app" })],
});
