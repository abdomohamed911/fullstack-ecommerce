import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { resolve } from "node:path";
const root = new URL(".", import.meta.url).pathname;
export default defineConfig({
  root,
  base: "./",
  plugins: [react()],
  build: {
    outDir: "/tmp/rb",
    emptyOutDir: true,
    rollupOptions: { input: { render: resolve(root, "render.html") } },
  },
});
