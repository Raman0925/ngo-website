import { z } from "zod";
import { TEAM_GROUPS } from "~/features/team/members";
import type { TeamGroup, TeamMemberInsert, TeamMemberRow } from "~/lib/supabase/database.types";

export const DEFAULT_SORT_ORDER = 100;

function isHttpsUrl(value: string): boolean {
  try {
    return value.startsWith("https://") && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * The team member form (the photo is handled separately, as a file). Inputs are what the
 * browser gives; the parsed output is ready for the database. Limits mirror the checks on
 * public.team_members.
 */
export const teamFormSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(80, "Up to 80 characters"),
  role: z
    .string()
    .trim()
    .min(2, "What do they do? e.g. “Treasurer”")
    .max(80, "Up to 80 characters"),
  group: z.enum(TEAM_GROUPS as [TeamGroup, ...TeamGroup[]], { message: "Pick a group" }),
  bio: z
    .string()
    .trim()
    .max(400, "Keep it under 400 characters")
    .transform((v) => v || null),
  linkedin: z
    .string()
    .trim()
    .max(300, "Keep the link under 300 characters")
    .refine((v) => v === "" || isHttpsUrl(v), "Paste a link that starts with https://")
    .transform((v) => v || null),
  sortOrder: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v), "Enter a whole number, e.g. 100")
    .transform(Number)
    .refine((n) => n >= 0 && n <= 10000, "Enter a number from 0 to 10000"),
  published: z.boolean(),
});

/** What the form fields hold. */
export type TeamFormInput = z.input<typeof teamFormSchema>;
/** What the form produces after validation. */
export type TeamFormData = z.output<typeof teamFormSchema>;

/** A blank form for a new person. Shown on the website by default, like the database. */
export function emptyTeamForm(): TeamFormInput {
  return {
    name: "",
    role: "",
    group: "Leadership",
    bio: "",
    linkedin: "",
    sortOrder: String(DEFAULT_SORT_ORDER),
    published: true,
  };
}

/** An existing person → form fields. */
export function memberToForm(member: TeamMemberRow): TeamFormInput {
  return {
    name: member.name,
    role: member.role,
    group: member.team_group,
    bio: member.bio ?? "",
    linkedin: member.linkedin ?? "",
    sortOrder: String(member.sort_order),
    published: member.published,
  };
}

/** Validated form data plus the photo's storage path → the row to insert or update. */
export function formToMember(data: TeamFormData, photoPath: string | null): TeamMemberInsert {
  return {
    name: data.name,
    role: data.role,
    team_group: data.group,
    bio: data.bio,
    linkedin: data.linkedin,
    sort_order: data.sortOrder,
    published: data.published,
    photo_path: photoPath,
  };
}
