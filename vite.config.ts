import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Reads .env files and environment variables starting with VITE_.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  if (command === "build" && mode === "production" && !env.VITE_API_URL) {
    throw new Error(
      "VITE_API_URL must be set for production builds (the API's own URL, for example https://api.example.com)",
    );
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        // Local development only: the browser calls /api/ on the Vite server, which forwards to the API.
        "/api/": {
          target: "http://localhost:8000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});
