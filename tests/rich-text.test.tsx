import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { headingsOf, RichText } from "~/components/shared/rich-text";

const source = `Intro paragraph with **bold** and *italic* text.

## First heading

- one
- two

### Sub heading

Closing <script>alert(1)</script> paragraph.`;

describe("RichText", () => {
  it("renders headings, lists and inline formatting", () => {
    render(<RichText source={source} />);
    expect(screen.getByRole("heading", { level: 2, name: "First heading" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Sub heading" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getByText("italic").tagName).toBe("EM");
  });

  it("never injects raw HTML", () => {
    const { container } = render(<RichText source={source} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<script>");
  });

  it("extracts h2 headings for a table of contents", () => {
    expect(headingsOf(source)).toEqual(["First heading"]);
  });
});
