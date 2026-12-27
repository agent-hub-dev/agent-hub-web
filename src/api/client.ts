import createClient from "openapi-fetch";

import type { paths } from "./schema.ts";

function apiBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL;
  if (url) return url;
  // Local development: the Vite proxy forwards /api/ to the API (vite.config.ts).
  if (import.meta.env.DEV) return "/api";
  throw new Error("VITE_API_URL must be set when building for production");
}

export const api = createClient<paths>({ baseUrl: apiBaseUrl() });
