
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockFrom, mockRpc, mockIsAuthorized } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockRpc: vi.fn(),
  mockIsAuthorized: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: mockFrom,
    rpc: mockRpc,
  },
}));

vi.mock("@/lib/auth", () => ({
  isAuthorized: mockIsAuthorized,
}));

import { GET as getLeads } from "@/app/api/leads/route";
import {
  GET as getLeadById,
  PATCH,
} from "@/app/api/leads/[id]/route";

const leadId = "bc418323-4ec5-4e42-92d6-aa083c0a69ac";

const savedLead = {
  id: leadId,
  name: "Test Lead",
  phone: "+14165552671",
  email: "test@example.com",
  source: "website",
  budget: 50000,
  looking_for: "Apartment",
  status: "contacted",
  lead_notes: [{ id: "note-1", note: "Called lead" }],
};

function makeRequest(url: string, method = "GET", body?: unknown) {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "test-api-key",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function makeQuery(data: unknown, count = 1) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    range: vi.fn(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  };

  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.order.mockReturnValue(query);

  query.range.mockResolvedValue({
    data: [data],
    error: null,
    count,
  });

  query.single.mockResolvedValue({
    data,
    error: null,
  });

  query.maybeSingle.mockResolvedValue({
    data,
    error: null,
  });

  return query;
}

describe("GET and PATCH lead endpoints", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthorized.mockReturnValue(true);
    mockRpc.mockResolvedValue({ data: null, error: null });
  });

  it("lists leads with pagination", async () => {
    mockFrom.mockReturnValue(makeQuery(savedLead));

    const request = makeRequest(
      "http://localhost:3000/api/leads?page=1&limit=10"
    );

    const response = await getLeads(request as never);
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.leads).toHaveLength(1);
    expect(result.pagination.page).toBe(1);
  });

  it("retrieves a lead by ID", async () => {
    mockFrom.mockReturnValue(makeQuery(savedLead));

    const request = makeRequest(
      `http://localhost:3000/api/leads/${leadId}`
    );

    const response = await getLeadById(request as never, {
      params: Promise.resolve({ id: leadId }),
    } as never);

    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.lead.id).toBe(leadId);
  });

  it("updates a lead and adds a note", async () => {
    mockFrom.mockReturnValue(makeQuery(savedLead));

    const request = makeRequest(
      `http://localhost:3000/api/leads/${leadId}`,
      "PATCH",
      {
        status: "contacted",
        note: "Called lead",
      }
    );

    const response = await PATCH(request as never, {
      params: Promise.resolve({ id: leadId }),
    } as never);

    const result = await response.json();

    expect(response.status).toBe(200);

    expect(mockRpc).toHaveBeenCalledWith(
      "update_lead_with_note",
      {
        p_lead_id: leadId,
        p_status: "contacted",
        p_note: "Called lead",
      }
    );

    expect(result.lead.id).toBe(leadId);
    expect(result.message).toBe("Lead updated successfully.");
  });
});
