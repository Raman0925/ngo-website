import { describe, expect, it } from "vitest";
import { avatarUrl, displayName, initial } from "~/features/auth/user-display";

const user = (email: string | undefined, metadata: Record<string, unknown>) => ({
  email,
  user_metadata: metadata,
});

describe("displayName", () => {
  it("uses the Google full name", () => {
    expect(displayName(user("a@x.org", { full_name: " Asha Rani " }))).toBe("Asha Rani");
  });

  it("falls back to name, then the email before @", () => {
    expect(displayName(user("a@x.org", { name: "Asha" }))).toBe("Asha");
    expect(displayName(user("asha.rani@x.org", {}))).toBe("asha.rani");
  });

  it("is empty with no name or email", () => {
    expect(displayName(user(undefined, {}))).toBe("");
  });
});

describe("avatarUrl", () => {
  it("reads avatar_url or picture", () => {
    expect(avatarUrl(user("a@x.org", { avatar_url: "https://lh3.googleusercontent.com/a" }))).toBe(
      "https://lh3.googleusercontent.com/a",
    );
    expect(avatarUrl(user("a@x.org", { picture: "https://lh3.googleusercontent.com/b" }))).toBe(
      "https://lh3.googleusercontent.com/b",
    );
  });

  it("ignores missing or non-https URLs", () => {
    expect(avatarUrl(user("a@x.org", {}))).toBeNull();
    expect(avatarUrl(user("a@x.org", { avatar_url: "http://example.com/a" }))).toBeNull();
    expect(avatarUrl(user("a@x.org", { avatar_url: "javascript:alert(1)" }))).toBeNull();
  });
});

describe("initial", () => {
  it("is the capitalised first letter of the name", () => {
    expect(initial(user("a@x.org", { full_name: "asha" }))).toBe("A");
    expect(initial(user(undefined, {}))).toBe("?");
  });
});
