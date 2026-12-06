import { z } from "zod";

/** The "Add staff" form: an email and a role. */
export const addStaffSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter their email address")
    .email("Enter an email address like name@example.com")
    .transform((v) => v.toLowerCase()),
  role: z.enum(["admin", "coordinator"], { message: "Pick a role" }),
});

export type AddStaffInput = z.input<typeof addStaffSchema>;
export type AddStaffData = z.output<typeof addStaffSchema>;

export const emptyAddStaffForm = (): AddStaffInput => ({ email: "", role: "coordinator" });
