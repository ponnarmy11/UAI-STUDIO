import { defineConfig } from "vite";

const hostUrl = process.env.OPENDIRECTOR_API_URL || "http://127.0.0.1:18000";

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: hostUrl,
        changeOrigin: true
      }
    }
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
    proxy: {
      "/api": {
        target: hostUrl,
        changeOrigin: true
      }
    }
  }
});