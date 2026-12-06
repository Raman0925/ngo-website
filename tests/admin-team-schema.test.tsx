import { describe, expect, it } from "vitest";
import {
  DEFAULT_SORT_ORDER,
  emptyTeamForm,
  formToMember,
  memberToForm,
  teamFormSchema,
  type TeamFormInput,
} from "~/features/admin/team/team-form-schema";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

const valid: TeamFormInput = {
  name: "Sunita Devi",
  role: "Program Lead",
  group: "Leadership",
  bio: "Runs our learning centres.",
  linkedin: "",
  sortOrder: "100",
  published: true,
};

/** The first error message for `field`, or undefined when it's valid. */
function errorFor(field: keyof TeamFormInput, value: unknown) {
  const result = teamFormSchema.safeParse({ ...valid, [field]: value });
  return result.success ? undefined : result.error.issues.find((i) => i.path[0] === field)?.message;
}

describe("teamFormSchema", () => {
  it("accepts a complete person, trimming text and reading the order as a number", () => {
    const data = teamFormSchema.parse({ ...valid, name: "  Sunita Devi ", sortOrder: " 5 " });
    expect(data).toEqual({
      name: "Sunita Devi",
      role: "Program Lead",
      group: "Leadership",
      bio: "Runs our learning centres.",
      linkedin: null,
      sortOrder: 5,
      published: true,
    });
  });

  it.each([
    ["name", "S", "At least 2 characters"],
    ["name", "x".repeat(81), "Up to 80 characters"],
    ["role", "x", "What do they do?"],
    ["role", "x".repeat(81), "Up to 80 characters"],
    ["group", "Staff", "Pick a group"],
    ["bio", "x".repeat(401), "under 400 characters"],
    ["linkedin", "http://linkedin.com/in/x", "starts with https://"],
    ["linkedin", "linkedin.com/in/x", "starts with https://"],
    ["linkedin", `https://linkedin.com/${"x".repeat(300)}`, "under 300 characters"],
    ["sortOrder", "", "Enter a whole number"],
    ["sortOrder", "1.5", "Enter a whole number"],
    ["sortOrder", "-1", "Enter a whole number"],
    ["sortOrder", "10001", "from 0 to 10000"],
  ] as const)("%s = %o → %s", (field, value, message) => {
    expect(errorFor(field, value)).toContain(message);
  });

  it.each(["Founders", "Leadership", "Board of Trustees", "Advisors", "Volunteers"])(
    "allows the %s group",
    (group) => {
      expect(errorFor("group", group)).toBeUndefined();
    },
  );

  it("allows values at their limits", () => {
    expect(errorFor("name", "Al")).toBeUndefined();
    expect(errorFor("name", "x".repeat(80))).toBeUndefined();
    expect(errorFor("bio", "x".repeat(400))).toBeUndefined();
    expect(errorFor("sortOrder", "0")).toBeUndefined();
    expect(errorFor("sortOrder", "10000")).toBeUndefined();
  });

  it("turns an empty bio and LinkedIn into null", () => {
    const data = teamFormSchema.parse({ ...valid, bio: "   ", linkedin: "" });
    expect(data.bio).toBeNull();
    expect(data.linkedin).toBeNull();
  });

  it("keeps a valid LinkedIn link", () => {
    const url = "https://www.linkedin.com/in/sunita";
    expect(teamFormSchema.parse({ ...valid, linkedin: url }).linkedin).toBe(url);
  });
});

describe("helpers", () => {
  it("emptyTeamForm starts shown on the website, order 100", () => {
    const form = emptyTeamForm();
    expect(form.published).toBe(true);
    expect(form.sortOrder).toBe(String(DEFAULT_SORT_ORDER));
    expect(DEFAULT_SORT_ORDER).toBe(100);
  });

  it("memberToForm and formToMember round-trip a person, with the photo path given", () => {
    const member: TeamMemberRow = {
      id: "m1",
      name: "Sunita Devi",
      role: "Program Lead",
      team_group: "Advisors",
      bio: null,
      photo_path: "team/old.jpg",
      linkedin: "https://www.linkedin.com/in/sunita",
      sort_order: 7,
      published: false,
      created_at: "",
      updated_at: "",
    };
    const form = memberToForm(member);
    expect(form).toMatchObject({ bio: "", sortOrder: "7", group: "Advisors", published: false });
    expect(formToMember(teamFormSchema.parse(form), "team/new.jpg")).toEqual({
      name: "Sunita Devi",
      role: "Program Lead",
      team_group: "Advisors",
      bio: null,
      linkedin: "https://www.linkedin.com/in/sunita",
      sort_order: 7,
      published: false,
      photo_path: "team/new.jpg",
    });
  });
});
