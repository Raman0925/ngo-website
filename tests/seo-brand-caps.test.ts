import { describe, expect, it } from "vitest";
import { seo } from "~/lib/seo";

describe("social sharing tags", () => {
  it.each(["/", "/donate"])("writes SAHAS in capitals on %s", (path) => {
    const tags = JSON.stringify(
      seo({ title: "Donate to Sahas", description: "Join Sahas' drives", path }),
    );
    expect(tags).toContain("SAHAS Welfare Society");
    expect(tags).toContain("Join SAHAS' drives");
    expect(tags).not.toMatch(/\bSahas\b/);
  });
});
