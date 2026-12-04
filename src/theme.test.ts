import { afterEach, describe, expect, it, vi } from "vitest";
import { applyWithTransition, getTheme, initTheme, resetThemeWarning, resolvedTheme, setTheme, supportedThemes } from "./theme.js";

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

describe("one scheme", () => {
  const meta = (content?: string) => {
    document.querySelectorAll('meta[name="color-scheme"]').forEach((m) => m.remove());
    if (content === undefined) return;
    const m = document.createElement("meta");
    m.name = "color-scheme";
    m.content = content;
    document.head.append(m);
  };
  const dark = () => vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  afterEach(() => {
    meta();
    delete document.documentElement.dataset.theme;
    localStorage.clear();
    resetThemeWarning();
  });

  it("supportedThemes reads the meta", () => {
    expect(supportedThemes()).toEqual(["light", "dark"]);
    meta("light dark");
    expect(supportedThemes()).toEqual(["light", "dark"]);
    meta("only light");
    expect(supportedThemes()).toEqual(["light"]);
    meta("dark");
    expect(supportedThemes()).toEqual(["dark"]);
  });

  it("ignores the stored choice and the system preference", () => {
    meta("light");
    dark();
    localStorage.setItem("bk-theme", "dark");
    expect(initTheme()).toBe("light");
    expect(getTheme()).toBe("light");
    expect(resolvedTheme()).toBe("light");
  });

  it("setTheme keeps the scheme and warns once", () => {
    meta("light");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    initTheme();
    setTheme("dark");
    setTheme("system");
    expect(getTheme()).toBe("light");
    expect(localStorage.getItem("bk-theme")).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });

  it("works as before without the meta", () => {
    dark();
    localStorage.setItem("bk-theme", "dark");
    expect(initTheme()).toBe("dark");
    setTheme("light");
    expect(getTheme()).toBe("light");
    setTheme("system");
    expect(resolvedTheme()).toBe("dark");
  });
});
