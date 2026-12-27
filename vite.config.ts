import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

// The "check" mode only verifies that the app compiles; it is never deployed.
const CHECK_MODE = "check";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const isCheck = mode === CHECK_MODE;

  // Reads .env files and environment variables starting with VITE_.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  if (command === "build" && !isCheck && !env.VITE_API_URL) {
    throw new Error(
      `VITE_API_URL must be set for "${mode}" builds (the API's own URL, for example https://api.example.com)`,
    );
  }

  return {
    plugins: [react()],
    build: {
      // A check build has no API URL, so it must never land in dist/.
      write: !isCheck,
    },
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
