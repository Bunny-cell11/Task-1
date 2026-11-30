import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockFrom, mockIsAuthorized } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockIsAuthorized: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: mockFrom,
  },
}));

vi.mock("@/lib/auth", () => ({
  isAuthorized: mockIsAuthorized,
}));

import { POST } from "@/app/api/leads/route";

const validLead = {
  name: "Test Lead",
  phone: "4165552671",
  email: "test@example.com",
  source: "website",
  budget: 50000,
  looking_for: "Apartment",
};

function makeRequest(body: unknown) {
  return new Request("http://localhost:3000/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "test-api-key",
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthorized.mockReturnValue(true);
  });

  it("creates a lead and returns 201", async () => {
    const savedLead = {
      id: "test-lead-id",
      ...validLead,
      phone: "+14165552671",
      status: "new",
    };

    const single = vi.fn().mockResolvedValue({
      data: savedLead,
      error: null,
    });

    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });

    mockFrom.mockReturnValue({ insert });

    const response = await POST(makeRequest(validLead) as never);
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toBeTruthy();
    expect(insert).toHaveBeenCalled();
  });

  it("returns 409 when the phone number already exists", async () => {
    const single = vi.fn().mockResolvedValue({
      data: null,
      error: {
        code: "23505",
        message: "Duplicate phone number",
      },
    });

    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });

    mockFrom.mockReturnValue({ insert });

    const response = await POST(makeRequest(validLead) as never);

    expect(response.status).toBe(409);
  });

  it("returns 401 when the API key is invalid", async () => {
    mockIsAuthorized.mockReturnValue(false);

    const response = await POST(makeRequest(validLead) as never);

    expect(response.status).toBe(401);
    expect(mockFrom).not.toHaveBeenCalled();
  });
});