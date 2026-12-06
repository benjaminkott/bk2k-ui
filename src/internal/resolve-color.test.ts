import { afterEach, describe, expect, it } from "vitest";
import { resolveColor, observeColors } from "./resolve-color.js";
import { adoptTokens } from "../tokens.js";

adoptTokens();

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

describe("resolveColor", () => {
  afterEach(() => document.body.replaceChildren());

  const mount = () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    outer.append(inner);
    document.body.append(outer);
    return { outer, inner };
  };

  it("resolves a token to a computed colour and leaves no node", () => {
    const { inner } = mount();
    const c = resolveColor(inner, "--bk-accent-solid");
    expect(c).toMatch(/^(rgb|oklch|color|lab|oklab)/);
    expect(c).not.toContain("var(");
    expect(c).not.toContain("light-dark(");
    expect(inner.childNodes.length).toBe(0);
  });

  it("follows data-theme of an ancestor", () => {
    const { outer, inner } = mount();
    outer.setAttribute("data-theme", "light");
    const light = resolveColor(inner, "--bk-line");
    outer.setAttribute("data-theme", "dark");
    expect(resolveColor(inner, "--bk-line")).not.toBe(light);
  });

  it("passes a plain colour and a var() expression", () => {
    const { inner } = mount();
    expect(resolveColor(inner, "rgb(1, 2, 3)")).toBe("rgb(1, 2, 3)");
    expect(resolveColor(inner, "var(--bk-line)")).not.toContain("var(");
  });

  it("reads inside a shadow root", () => {
    const { inner } = mount();
    inner.attachShadow({ mode: "open" });
    expect(resolveColor(inner, "rgb(4, 5, 6)")).toBe("rgb(4, 5, 6)");
    expect(inner.shadowRoot!.childNodes.length).toBe(0);
  });
});

describe("observeColors", () => {
  it("calls once after a change of data-theme and not after stop()", async () => {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    outer.append(inner);
    document.body.append(outer);
    let calls = 0;
    const stop = observeColors(inner, () => calls++);
    outer.setAttribute("data-theme", "dark");
    outer.setAttribute("data-bk-scope", "");
    await frame();
    expect(calls).toBe(1);
    stop();
    outer.setAttribute("data-theme", "light");
    await frame();
    expect(calls).toBe(1);
    outer.remove();
  });
});
