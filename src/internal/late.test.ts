import { describe, expect, it, vi } from "vitest";
import { LateLoad } from "./late.js";

describe("LateLoad", () => {
  it("loads each element of the feature once, and the promise ends after the loads", async () => {
    const load = vi.fn(async () => {
      customElements.define("x-late-one", class extends HTMLElement {});
    });
    const parts = new LateLoad({ "x-late-one": load }, "x-late-one");
    const first = parts.start();
    expect(parts.start()).toBe(first);
    await first;
    expect(parts.loaded).toBe(true);
    expect(parts.start()).toBeUndefined();
    expect(load).toHaveBeenCalledTimes(1);
    expect(customElements.get("x-late-one")).toBeDefined();
  });

  it("does not load an element that is defined already", async () => {
    customElements.define("x-late-two", class extends HTMLElement {});
    const load = vi.fn(async () => {});
    await new LateLoad({ "x-late-two": load }, "x-late-two").start();
    expect(load).not.toHaveBeenCalled();
  });

  // The condition `bk-static` gives every component an empty list of late parts (internal/late/static.ts).
  it("without a loader, an element that no code defines shows a warning once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const parts = new LateLoad({}, "x-late-missing");
    await parts.start();
    await new LateLoad({}, "x-late-missing").start();
    expect(parts.loaded).toBe(true);
    const calls = warn.mock.calls.filter((c) => String(c[0]).includes("<x-late-missing>"));
    expect(calls).toHaveLength(1);
    expect(String(calls[0][0])).toContain('import "@bk2k/ui/x-late-missing.js"');
    warn.mockRestore();
  });
});
