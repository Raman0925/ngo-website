import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useObjectUrl } from "~/features/admin/use-object-url";

let created = 0;

beforeEach(() => {
  created = 0;
  // jsdom has no object URLs.
  URL.createObjectURL = vi.fn(() => `blob:${++created}`);
  URL.revokeObjectURL = vi.fn();
});

const photo = () => new File(["x"], "a.jpg", { type: "image/jpeg" });

describe("useObjectUrl", () => {
  it("is empty without a file", () => {
    const { result } = renderHook(() => useObjectUrl(null));
    expect(result.current).toBe("");
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it("gives a preview URL for a file", () => {
    const file = photo();
    const { result } = renderHook(() => useObjectUrl(file));
    expect(result.current).toBe("blob:1");
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
  });

  it("frees the old URL when the file changes", () => {
    const { result, rerender } = renderHook(({ file }) => useObjectUrl(file), {
      initialProps: { file: photo() as File | null },
    });
    rerender({ file: photo() });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
    expect(result.current).toBe("blob:2");

    rerender({ file: null });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:2");
    expect(result.current).toBe("");
  });

  it("frees the URL when the component goes away", () => {
    const file = photo();
    const { unmount } = renderHook(() => useObjectUrl(file));
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
  });
});
