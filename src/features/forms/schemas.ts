import { z } from "zod";

const name = z.string().trim().min(2, "Please enter your full name").max(80);
const phone = z
  .string()
  .trim()
  .regex(/^(\+?91[-\s]?)?[6-9]\d{4}[-\s]?\d{5}$/, "Enter a valid 10-digit Indian mobile number");
const email = z.string().trim().email("Enter a valid email address");
const optionalEmail = z.union([z.literal(""), email]);
/** Honeypot: real users never see or fill this field. */
const honeypot = z.string().max(0).optional();

export const contactSchema = z.object({
  name,
  phone,
  email: optionalEmail,
  subject: z.enum(["General enquiry", "Donation", "Volunteering", "Partnership / CSR", "Media", "Other"]),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(2000),
  website: honeypot,
});
export type ContactValues = z.infer<typeof contactSchema>;

export const volunteerSchema = z.object({
  name,
  phone,
  email: optionalEmail,
  city: z.string().trim().min(2, "Please enter your city"),
  role: z.enum(["Shiksha Kendra tutor", "Health camp support", "Plantation drives", "Events", "Relief", "Remote / skills-based"]),
  availability: z.enum(["Weekday evenings", "Weekends", "Flexible", "One-time event"]),
  skills: z.string().trim().max(500).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm to continue" }) }),
  website: honeypot,
});
export type VolunteerValues = z.infer<typeof volunteerSchema>;

export const partnerSchema = z.object({
  name,
  organisation: z.string().trim().min(2, "Please enter your organisation"),
  designation: z.string().trim().max(80).optional(),
  phone,
  email,
  interest: z.enum(["CSR project", "Employee volunteering", "Cause-marketing", "Foundation grant", "In-kind support"]),
  budget: z.enum(["Under ₹10 lakh", "₹10–50 lakh", "₹50 lakh – ₹1 crore", "Above ₹1 crore", "Not decided"]),
  message: z.string().trim().max(2000).optional(),
  website: honeypot,
});
export type PartnerValues = z.infer<typeof partnerSchema>;

export const updatesSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  website: honeypot,
});
export type UpdatesValues = z.infer<typeof updatesSchema>;
