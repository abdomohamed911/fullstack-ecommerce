import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In development the dev server proxies /api to the local API on port 4000.
// In the Docker image nginx does the same proxying (see nginx.conf).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  preview: { port: 4173 },
});
