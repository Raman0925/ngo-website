import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormError } from "~/features/admin/form-error";

describe("FormError", () => {
  it("renders nothing without a message", () => {
    const { container } = render(<FormError message="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the message as an alert and moves focus to it", () => {
    render(<FormError message="Could not save the job." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Could not save the job.");
    expect(alert).toHaveFocus();
  });

  it("moves focus again when a different message appears", () => {
    const { rerender } = render(<FormError message="First problem" />);
    screen.getByRole("alert").blur();
    rerender(<FormError message="Second problem" />);
    expect(screen.getByRole("alert")).toHaveFocus();
  });

  it("leaves focus alone when the message stays the same", () => {
    const { rerender } = render(
      <>
        <input aria-label="Title" />
        <FormError message="Same problem" />
      </>,
    );
    screen.getByLabelText("Title").focus();
    rerender(
      <>
        <input aria-label="Title" />
        <FormError message="Same problem" />
      </>,
    );
    expect(screen.getByLabelText("Title")).toHaveFocus();
  });
});
