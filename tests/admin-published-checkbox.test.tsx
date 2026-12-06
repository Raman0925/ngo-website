import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";
import { PublishedCheckbox } from "~/features/admin/published-checkbox";

/** A tiny form around the checkbox, reporting what it submits. */
function TestForm({ published, onSubmit }: { published: boolean; onSubmit: (v: unknown) => void }) {
  const { register, handleSubmit } = useForm({ defaultValues: { published } });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PublishedCheckbox
        idPrefix="job"
        hint="Leave it unticked to save a draft."
        registration={register("published")}
      />
      <button type="submit">Save</button>
    </form>
  );
}

describe("PublishedCheckbox", () => {
  it("is labelled and described by its hint", () => {
    render(<TestForm published={false} onSubmit={() => {}} />);
    const box = screen.getByRole("checkbox", { name: "Show on the website" });
    expect(box).toHaveAccessibleDescription("Leave it unticked to save a draft.");
    expect(box).toHaveAttribute("aria-describedby", "job-published-hint");
  });

  it("starts from the form's value", () => {
    render(<TestForm published onSubmit={() => {}} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("feeds the form when ticked", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<TestForm published={false} onSubmit={onSubmit} />);
    await user.click(screen.getByText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith({ published: true }, expect.anything());
  });

  it("uses the brand colour for the tick", () => {
    render(<TestForm published onSubmit={() => {}} />);
    expect(screen.getByRole("checkbox")).toHaveClass("accent-brand");
  });
});
