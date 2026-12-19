import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.QORDIC_API_PROXY_TARGET || "http://127.0.0.1:8000";

  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return "three-core";
            if (/[\\/]node_modules[\\/]@react-three[\\/]fiber[\\/]/.test(id)) {
              return "react-three-fiber";
            }
          },
        },
      },
    },
    server: {
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          // Sends X-Forwarded-Host so the API's same-origin check (admin sign-in and
          // content saves) sees the dev server's host rather than the proxy target.
          xfwd: true,
        },
        "/health": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
