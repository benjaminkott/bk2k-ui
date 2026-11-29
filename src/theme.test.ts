import { afterEach, describe, expect, it, vi } from "vitest";
import { applyWithTransition } from "./theme.js";

afterEach(() => vi.restoreAllMocks());

describe("applyWithTransition", () => {
  it("runs the change inside a view transition", async () => {
    const change = vi.fn();
    const start = vi.fn((cb: () => void) => { cb(); return { finished: Promise.resolve() }; });
    Object.defineProperty(document, "startViewTransition", { value: start, configurable: true });
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
    await applyWithTransition(change);
    expect(start).toHaveBeenCalledOnce();
    expect(change).toHaveBeenCalledOnce();
    delete (document as unknown as Record<string, unknown>).startViewTransition;
  });

  it("runs the change at once with reduced motion", async () => {
    const change = vi.fn();
    const start = vi.fn();
    Object.defineProperty(document, "startViewTransition", { value: start, configurable: true });
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    await applyWithTransition(change);
    expect(start).not.toHaveBeenCalled();
    expect(change).toHaveBeenCalledOnce();
    delete (document as unknown as Record<string, unknown>).startViewTransition;
  });
});
