
import { describe, it, expect } from "vitest";
import {
  createLeadSchema,
  updateLeadSchema,
} from "../src/lib/validation";

describe("Create lead validation", () => {
  it("should accept valid lead data", () => {
    const result = createLeadSchema.safeParse({
      name: "John Smith",
      phone: "(416) 555-1234",
      email: "john@example.com",
      source: "website",
      budget: 500000,
      looking_for: "Detached house",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.phone).toBe("+14165551234");
    }
  });

  it("should reject an empty name", () => {
    const result = createLeadSchema.safeParse({
      name: "",
      phone: "4165551234",
      source: "website",
    });

    expect(result.success).toBe(false);
  });

  it("should reject an invalid email", () => {
    const result = createLeadSchema.safeParse({
      name: "John Smith",
      phone: "4165551234",
      email: "invalid-email",
      source: "website",
    });

    expect(result.success).toBe(false);
  });

  it("should reject an unsupported source", () => {
    const result = createLeadSchema.safeParse({
      name: "John Smith",
      phone: "4165551234",
      source: "telegram",
    });

    expect(result.success).toBe(false);
  });

  it("should reject a negative budget", () => {
    const result = createLeadSchema.safeParse({
      name: "John Smith",
      phone: "4165551234",
      source: "website",
      budget: -100,
    });

    expect(result.success).toBe(false);
  });
});

describe("Update lead validation", () => {
  it("should accept a valid status update", () => {
    const result = updateLeadSchema.safeParse({
      status: "contacted",
    });

    expect(result.success).toBe(true);
  });

  it("should accept a note", () => {
    const result = updateLeadSchema.safeParse({
      note: "Client requested a callback.",
    });

    expect(result.success).toBe(true);
  });

  it("should reject an empty update", () => {
    const result = updateLeadSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("should reject an invalid status", () => {
    const result = updateLeadSchema.safeParse({
      status: "pending",
    });

    expect(result.success).toBe(false);
  });
});
