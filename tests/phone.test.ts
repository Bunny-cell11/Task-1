
import { describe, it, expect } from "vitest";
import { normalizeCanadianPhone } from "../src/lib/phone";

describe("Canadian phone number normalization", () => {
  it("should normalize a 10-digit phone number", () => {
    expect(normalizeCanadianPhone("4165551234"))
      .toBe("+14165551234");
  });

  it("should normalize a formatted phone number", () => {
    expect(normalizeCanadianPhone("(416) 555-1234"))
      .toBe("+14165551234");
  });

  it("should handle the country code", () => {
    expect(normalizeCanadianPhone("+1 416-555-1234"))
      .toBe("+14165551234");
  });

  it("should reject numbers with incorrect length", () => {
    expect(normalizeCanadianPhone("12345")).toBeNull();
  });

  it("should reject invalid area codes", () => {
    expect(normalizeCanadianPhone("1165551234")).toBeNull();
  });
});
