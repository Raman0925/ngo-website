import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoadFailed } from "~/features/admin/load-failed";

describe("LoadFailed", () => {
  it("shows the message as an alert", () => {
    render(<LoadFailed message="Could not load jobs." onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load jobs.");
  });

  it("tries again when asked", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<LoadFailed message="Offline" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("uses the same 40px-tall button in every tab", () => {
    render(<LoadFailed message="Offline" onRetry={() => {}} />);
    expect(screen.getByRole("button", { name: "Try again" })).toHaveClass("h-10");
  });
});
