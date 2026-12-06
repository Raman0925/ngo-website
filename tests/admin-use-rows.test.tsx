import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useRows } from "~/features/admin/use-rows";

const rows = [{ id: "a" }, { id: "b" }];

describe("useRows", () => {
  it("starts loading straight away, then has the rows", async () => {
    const loader = vi.fn().mockResolvedValue(rows);
    const { result } = renderHook(() => useRows(loader, "Could not load."));
    expect(result.current.rows).toBeNull();
    await waitFor(() => expect(result.current.rows).toEqual(rows));
    expect(result.current.loadError).toBe("");
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("shows the loader's error message", async () => {
    const loader = vi.fn().mockRejectedValue(new Error("Only staff can see this."));
    const { result } = renderHook(() => useRows(loader, "Could not load."));
    await waitFor(() => expect(result.current.loadError).toBe("Only staff can see this."));
    expect(result.current.rows).toBeNull();
  });

  it("falls back to the given message for odd errors", async () => {
    const loader = vi.fn().mockRejectedValue("boom");
    const { result } = renderHook(() => useRows(loader, "Could not load jobs."));
    await waitFor(() => expect(result.current.loadError).toBe("Could not load jobs."));
  });

  it("clears the error and loads again on reload", async () => {
    const loader = vi.fn().mockRejectedValueOnce(new Error("Offline")).mockResolvedValue(rows);
    const { result } = renderHook(() => useRows(loader, "Could not load."));
    await waitFor(() => expect(result.current.loadError).toBe("Offline"));

    await act(() => result.current.reload());
    expect(result.current.loadError).toBe("");
    expect(result.current.rows).toEqual(rows);
  });

  it("lets the tab change the rows after a save or delete", async () => {
    const loader = vi.fn().mockResolvedValue(rows);
    const { result } = renderHook(() => useRows(loader, "Could not load."));
    await waitFor(() => expect(result.current.rows).toEqual(rows));
    act(() => result.current.setRows((current) => (current ?? []).slice(1)));
    expect(result.current.rows).toEqual([{ id: "b" }]);
  });
});
