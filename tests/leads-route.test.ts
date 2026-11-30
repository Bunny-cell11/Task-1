import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

vi.mock("../src/lib/supabase", () => ({
  supabase: {
    from: vi.fn(),
  },
}));

import { POST, GET } from "../src/app/api/leads/route";

const API_KEY = "test-api-key";

function makeRequest(
  url: string,
  method: string,
  options: {
    apiKey?: string;
    body?: string;
  } = {}
) {
  const headers = new Headers();

  if (options.apiKey) {
    headers.set("x-api-key", options.apiKey);
  }

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  return new Request(url, {
    method,
    headers,
    body: options.body,
  }) as NextRequest;
}

describe("Leads API routes", () => {
  beforeEach(() => {
    process.env.LEADS_API_KEY = API_KEY;
  });

  it("rejects POST requests without an API key", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/leads",
      "POST"
    );

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it("rejects GET requests with an incorrect API key", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/leads",
      "GET",
      { apiKey: "wrong-key" }
    );

    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it("rejects invalid JSON in POST requests", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/leads",
      "POST",
      {
        apiKey: API_KEY,
        body: "{invalid-json",
      }
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it("rejects invalid lead data", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/leads",
      "POST",
      {
        apiKey: API_KEY,
        body: JSON.stringify({
          name: "",
          phone: "123",
          source: "invalid",
        }),
      }
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it("rejects unsupported status filters", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/leads?status=invalid",
      "GET",
      { apiKey: API_KEY }
    );

    const response = await GET(request);

    expect(response.status).toBe(400);
  });
});