
import { z } from "zod";

function normalizeCanadianPhone(phone: string): string | null {
  if (!/^\+?[\d\s().-]+$/.test(phone)) return null;

  let digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10 || !/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) {
    return null;
  }

  return `+1${digits}`;
}

export const leadSources = [
  "website",
  "instagram",
  "facebook",
  "phone",
  "referral",
] as const;

export const leadStatuses = [
  "new",
  "contacted",
  "qualified",
  "closed_won",
  "closed_lost",
] as const;

export const createLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),

  phone: z.string()
    .trim()
    .min(1, "Phone is required")
    .transform((phone, ctx) => {
      const normalized = normalizeCanadianPhone(phone);

      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid Canadian phone number",
        });
        return z.NEVER;
      }

      return normalized;
    }),

  email: z.union([
    z.string().trim().email("Invalid email"),
    z.literal(""),
  ]).optional(),

  source: z.enum(leadSources),

  budget: z.number()
    .nonnegative("Budget cannot be negative")
    .optional(),

  looking_for: z.string().trim().optional(),
});

export const updateLeadSchema = z.object({
  status: z.enum(leadStatuses).optional(),
  note: z.string().trim().min(1, "Note cannot be empty").optional(),
}).refine(
  (data) => data.status !== undefined || data.note !== undefined,
  {
    message: "Provide a status or a note to update",
  }
);