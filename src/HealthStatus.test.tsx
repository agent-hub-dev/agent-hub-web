import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api/client.ts";
import { HealthStatus } from "./HealthStatus.tsx";

vi.mock("./api/client.ts", () => ({ api: { GET: vi.fn() } }));

const get = vi.mocked(api.GET);

describe("HealthStatus", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("shows status, version and environment when the API answers", async () => {
    get.mockResolvedValue({
      data: { status: "ok", version: "0.2.0", env: "local" },
      response: new Response(null, { status: 200 }),
    } as never);

    render(<HealthStatus />);

    expect(screen.getByRole("status")).toHaveTextContent("Checking the API");
    expect(await screen.findByText("0.2.0")).toBeInTheDocument();
    expect(screen.getByText("local")).toBeInTheDocument();
  });

  it("shows an error when the API answers with an error", async () => {
    get.mockResolvedValue({
      data: undefined,
      response: new Response(null, { status: 503 }),
    } as never);

    render(<HealthStatus />);

    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
  });

  it("shows an error when the API is not reachable", async () => {
    get.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<HealthStatus />);

    expect(await screen.findByRole("alert")).toHaveTextContent("not reachable");
  });
});
