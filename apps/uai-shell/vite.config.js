import { defineConfig } from "vite";

const hostUrl = process.env.OPENDIRECTOR_API_URL || "http://127.0.0.1:18000";
const comfyUrl = process.env.COMFYUI_API_URL || "http://127.0.0.1:8188";
const comfyTarget = new URL(comfyUrl);
if (comfyTarget.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(comfyTarget.hostname)) {
  throw new Error("COMFYUI_API_URL must use an HTTP loopback address (127.0.0.1, localhost, or [::1]).");
}

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: hostUrl,
        changeOrigin: true
      },
      "/comfyui": {
        target: comfyUrl,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comfyui/, "")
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
      },
      "/comfyui": {
        target: comfyUrl,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comfyui/, "")
      }
    }
  }
});