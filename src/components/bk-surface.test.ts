import { afterEach, describe, expect, it } from "vitest";
import "./bk-surface.js";
import type { BkSurface } from "./bk-surface.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("bk-surface")].map((el) => (el as BkSurface).updateComplete));
  return host;
}
/** OKLCH lightness of the computed background of the element, and of a token read inside it. */
const lightness = (color: string) => Number(/oklch\(([\d.]+)/.exec(color)?.[1]);
const bg = (el: Element) => lightness(getComputedStyle(el).backgroundColor);
const token = (el: Element, name: string) => {
  const probe = document.createElement("div");
  probe.style.background = `var(${name})`;
  el.append(probe);
  const value = lightness(getComputedStyle(probe).backgroundColor);
  probe.remove();
  return value;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-surface layered", () => {
  for (const theme of ["light", "dark"]) {
    it("takes a role as padding: none, sm, md, lg", async () => {
    const host = await mount(`<div style="--bk-space-3: 12px; --bk-space-6: 24px; --bk-padding-container: 18px">
      <bk-surface padding="none"></bk-surface><bk-surface padding="sm"></bk-surface><bk-surface padding="md"></bk-surface>
      <bk-surface padding="lg"></bk-surface><bk-surface padding="sm" style="--bk-surface-padding-sm: 6px"></bk-surface></div>`);
    const pads = [...host.querySelectorAll("bk-surface")].map((el) => getComputedStyle(el).paddingTop);
    expect(pads).toEqual(["0px", "12px", "18px", "24px", "6px"]);
  });

  it(`is the base of its content (${theme})`, async () => {
      const host = await mount(`<div data-theme="${theme}">
        <bk-surface id="plain"><bk-surface id="in-plain"></bk-surface></bk-surface>
        <bk-surface id="layered" layered><bk-surface id="in-layered"></bk-surface></bk-surface></div>`);
      const [plain, inPlain, layered, inLayered] = ["plain", "in-plain", "layered", "in-layered"].map((id) => host.querySelector(`#${id}`)!);
      // The layered surface looks like any raised surface.
      expect(bg(layered)).toBe(bg(plain));
      // Inside it, the base is its own colour.
      expect(token(layered, "--bk-bg")).toBe(bg(layered));
      // A raised surface in a plain one has the same colour; in a layered one it steps up in dark mode.
      expect(bg(inPlain)).toBe(bg(plain));
      if (theme === "dark") expect(bg(inLayered)).toBeGreaterThan(bg(layered));
    });
  }

  it("becomes a scope root and leaves one it did not make", async () => {
    const host = await mount(`<bk-surface layered></bk-surface><bk-surface data-bk-scope></bk-surface>`);
    const [a, b] = host.querySelectorAll<BkSurface>("bk-surface");
    const scoped = (el: Element) => (el as unknown as { internals: ElementInternals }).internals.states.has("bk-scope");
    expect(scoped(a)).toBe(true);
    expect(a.getAttributeNames()).toEqual(["layered"]);
    expect(b.hasAttribute("data-bk-scope")).toBe(true);
    a.layered = false;
    await a.updateComplete;
    expect(scoped(a)).toBe(false);
    expect(b.hasAttribute("data-bk-scope")).toBe(true);
  });
});


describe("bk-surface container inset", () => {
  it("follows the global inset unless padding or the component token overrides it", async () => {
    const host = await mount(`<div style="--bk-padding-container: 30px">
      <bk-surface></bk-surface><bk-surface padding="sm" style="--bk-space-3: 16px"></bk-surface>
      <bk-surface padding="none"></bk-surface>
      <bk-surface padding="sm" style="--bk-surface-padding: 12px"></bk-surface></div>`);
    const [automatic, explicit, none, token] = [...host.querySelectorAll("bk-surface")];
    expect(getComputedStyle(automatic).paddingTop).toBe("30px");
    expect(getComputedStyle(explicit).paddingTop).toBe("16px");
    expect(getComputedStyle(none).paddingTop).toBe("0px");
    expect(getComputedStyle(token).paddingTop).toBe("12px");
    explicit.removeAttribute("padding");
    await explicit.updateComplete;
    expect(getComputedStyle(explicit).paddingTop).toBe("30px");
    automatic.style.setProperty("--bk-padding-container", "20px");
    expect(getComputedStyle(automatic).paddingTop).toBe("20px");
  });
});

describe("bk-surface radius", () => {
  it("does not take the radius of the surface around it", async () => {
    const host = await mount(`<bk-surface radius="none"><bk-surface radius="lg"></bk-surface><bk-surface></bk-surface><bk-surface radius="sm"></bk-surface></bk-surface>
      <bk-surface></bk-surface><bk-surface radius="sm"></bk-surface>`);
    const radius = (el: Element) => getComputedStyle(el).borderTopLeftRadius;
    const [outer, large, automatic, small] = [...host.querySelectorAll("bk-surface")];
    const [plain, plainSmall] = [...host.querySelectorAll(":scope > bk-surface")].slice(1);
    expect(radius(outer)).toBe("0px");
    expect(radius(plain)).not.toBe("0px");
    expect(radius(large)).toBe(radius(plain));
    expect(radius(automatic)).toBe(radius(plain));
    expect(radius(small)).toBe(radius(plainSmall));
  });
});
