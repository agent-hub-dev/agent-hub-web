import { useEffect, useState } from "react";

import { api } from "./api/client.ts";
import type { components } from "./api/schema.ts";

type HealthResponse = components["schemas"]["HealthResponse"];

type HealthState =
  | { kind: "loading" }
  | { kind: "ok"; health: HealthResponse }
  | { kind: "error"; message: string };

export function HealthStatus() {
  const [state, setState] = useState<HealthState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const { data, response } = await api.GET("/health", { signal: controller.signal });
        if (data) {
          setState({ kind: "ok", health: data });
        } else {
          setState({ kind: "error", message: `the request failed with HTTP ${response.status}` });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Health check failed", error);
        setState({ kind: "error", message: "the API is not reachable" });
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  if (state.kind === "loading") return <output>Checking the API…</output>;
  if (state.kind === "error") return <p role="alert">API unavailable: {state.message}.</p>;

  return (
    <dl>
      <dt>Status</dt>
      <dd>{state.health.status}</dd>
      <dt>Version</dt>
      <dd>{state.health.version}</dd>
      <dt>Environment</dt>
      <dd>{state.health.env}</dd>
    </dl>
  );
}
