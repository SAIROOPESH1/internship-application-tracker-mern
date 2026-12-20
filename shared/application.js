import { z } from "zod";

export const statuses = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
];
const required = (label) =>
  z
    .string({ error: label + " is required" })
    .trim()
    .min(1, label + " is required")
    .max(100);
const date = z.iso
  .date({ error: "Enter a valid date (YYYY-MM-DD)" })
  .refine((s) => s >= "1000-01-01", "Use a four-digit year");
export const applicationSchema = z.strictObject({
  company: required("Company"),
  role: required("Role"),
  location: z.string().trim().max(100).default(""),
  stipend: z.string().trim().max(60).default(""),
  appliedDate: z
    .union([date, z.literal("")])
    .refine(
      (value) => !value || value <= dayOffset(),
      "Applied date cannot be in the future (UTC)",
    )
    .default(""),
  deadline: date,
  status: z.enum(statuses, { error: "Select a valid status" }),
  link: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (value) => !value || (/^https?:\/\//i.test(value) && URL.canParse(value)),
      "Enter a full http:// or https:// URL",
    )
    .default(""),
  notes: z.string().trim().max(2000).default(""),
});

export function dayOffset(days = 0, now = new Date()) {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
