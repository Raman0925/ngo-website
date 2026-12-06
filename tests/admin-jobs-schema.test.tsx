import { describe, expect, it } from "vitest";
import {
  emptyJobForm,
  formToJob,
  isApplyLink,
  jobFormSchema,
  jobToForm,
  linesToList,
  type JobFormInput,
} from "~/features/admin/jobs/job-form-schema";
import type { JobRow } from "~/lib/supabase/database.types";

const valid: JobFormInput = {
  title: "Program Coordinator",
  location: "Rohtak",
  type: "Full-time",
  summary: "Lead our learning centres in Rohtak.",
  responsibilities: "Plan classes\nTrain facilitators",
  requirements: "Graduate",
  applyUrl: "",
  published: true,
};

/** The first error message for `field`, or undefined when it's valid. */
function errorFor(field: keyof JobFormInput, value: unknown) {
  const result = jobFormSchema.safeParse({ ...valid, [field]: value });
  return result.success ? undefined : result.error.issues.find((i) => i.path[0] === field)?.message;
}

describe("jobFormSchema", () => {
  it("accepts a complete job and trims text", () => {
    const data = jobFormSchema.parse({ ...valid, title: "  Program Coordinator  " });
    expect(data.title).toBe("Program Coordinator");
    expect(data.responsibilities).toEqual(["Plan classes", "Train facilitators"]);
    expect(data.applyUrl).toBeNull();
  });

  it.each([
    ["title", "ab", "At least 3 characters"],
    ["title", "x".repeat(121), "Up to 120 characters"],
    ["location", "R", "Where is the job?"],
    ["location", "x".repeat(81), "Up to 80 characters"],
    ["summary", "Too short", "at least 10 characters"],
    ["summary", "x".repeat(401), "Up to 400 characters"],
    ["type", "Contract", "Pick a job type"],
  ] as const)("%s = %o → %s", (field, value, message) => {
    expect(errorFor(field, value)).toContain(message);
  });

  it.each(["Full-time", "Part-time", "Volunteer", "Fellowship", "Internship"])(
    "allows the %s type",
    (type) => {
      expect(errorFor("type", type)).toBeUndefined();
    },
  );

  it("allows title and summary at their limits", () => {
    expect(errorFor("title", "x".repeat(120))).toBeUndefined();
    expect(errorFor("summary", "x".repeat(400))).toBeUndefined();
    expect(errorFor("location", "UP")).toBeUndefined();
  });

  describe("one item per line", () => {
    it("trims lines and drops blank ones", () => {
      const data = jobFormSchema.parse({
        ...valid,
        requirements: "  Hindi  \n\n   \r\nEnglish\n",
      });
      expect(data.requirements).toEqual(["Hindi", "English"]);
    });

    it("allows an empty list", () => {
      expect(jobFormSchema.parse({ ...valid, responsibilities: " \n " }).responsibilities).toEqual(
        [],
      );
    });

    it("allows up to 15 lines but not 16", () => {
      const lines = (n: number) => Array.from({ length: n }, (_, i) => `Item ${i}`).join("\n");
      expect(errorFor("responsibilities", lines(15))).toBeUndefined();
      expect(errorFor("responsibilities", lines(16))).toBe("Up to 15 lines (you have 16)");
    });

    it("says which line is too long", () => {
      expect(errorFor("requirements", `Fine\n${"x".repeat(201)}`)).toBe(
        "Line 2 is too long. Keep each line under 200 characters",
      );
      expect(errorFor("requirements", "x".repeat(200))).toBeUndefined();
    });
  });

  describe("apply link", () => {
    it.each([
      "https://forms.gle/abc",
      "mailto:jobs@example.org",
      "mailto:jobs@example.org?subject=Application",
    ])("accepts %s", (url) => {
      expect(errorFor("applyUrl", url)).toBeUndefined();
      expect(jobFormSchema.parse({ ...valid, applyUrl: ` ${url} ` }).applyUrl).toBe(url);
    });

    it.each([
      "http://example.org",
      "www.example.org",
      "javascript:alert(1)",
      "mailto:",
      "https://",
    ])("rejects %s", (url) => {
      expect(errorFor("applyUrl", url)).toContain("https://");
    });

    it("rejects a link over 500 characters", () => {
      expect(errorFor("applyUrl", `https://example.org/${"a".repeat(500)}`)).toContain("500");
    });
  });
});

describe("helpers", () => {
  it("linesToList splits on any line ending", () => {
    expect(linesToList("a\r\nb\n\nc ")).toEqual(["a", "b", "c"]);
  });

  it("isApplyLink only allows https and mailto", () => {
    expect(isApplyLink("https://example.org")).toBe(true);
    expect(isApplyLink("mailto:a@b.co")).toBe(true);
    expect(isApplyLink("ftp://example.org")).toBe(false);
  });

  it("emptyJobForm starts as a hidden draft and is invalid until filled in", () => {
    const form = emptyJobForm();
    expect(form.published).toBe(false);
    expect(jobFormSchema.safeParse(form).success).toBe(false);
  });

  it("jobToForm and formToJob round-trip a job", () => {
    const job: JobRow = {
      id: "j1",
      title: "Teacher",
      location: "Rohtak",
      type: "Part-time",
      summary: "Teach evening classes for children.",
      responsibilities: ["Teach", "Mentor"],
      requirements: [],
      apply_url: "mailto:jobs@example.org",
      published: true,
      created_by: null,
      created_at: "2026-12-01T00:00:00Z",
      updated_at: "2026-12-01T00:00:00Z",
    };
    const form = jobToForm(job);
    expect(form.responsibilities).toBe("Teach\nMentor");
    expect(form.requirements).toBe("");
    expect(formToJob(jobFormSchema.parse(form))).toEqual({
      title: "Teacher",
      location: "Rohtak",
      type: "Part-time",
      summary: "Teach evening classes for children.",
      responsibilities: ["Teach", "Mentor"],
      requirements: [],
      apply_url: "mailto:jobs@example.org",
      published: true,
    });
  });

  it("jobToForm turns a missing apply link into an empty box", () => {
    expect(
      jobToForm({
        id: "j",
        title: "T",
        location: "L",
        type: "Volunteer",
        summary: "S",
        responsibilities: [],
        requirements: [],
        apply_url: null,
        published: false,
        created_by: null,
        created_at: "",
        updated_at: "",
      }).applyUrl,
    ).toBe("");
  });
});
