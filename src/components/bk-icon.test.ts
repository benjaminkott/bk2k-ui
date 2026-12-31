import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-icon.js";
import { registerIcons } from "../icons/registry.js";
import type { BkIcon } from "./bk-icon.js";

/** The computed colour of a probe that takes a token as its colour. */
function resolved(token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

/** The computed width of a probe that takes a token as its width. */
function resolvedLength(token: string) {
  const probe = document.createElement("span");
  probe.style.cssText = `position: absolute; width: var(${token})`;
  document.body.append(probe);
  const w = getComputedStyle(probe).width;
  probe.remove();
  return w;
}

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.color = "rgb(1, 2, 3)";
  host.innerHTML = markup;
  document.body.append(host);
  const icon = host.querySelector<BkIcon>("bk-icon")!;
  await icon.updateComplete;
  return icon;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-icon", () => {
  it("takes the colour of the text around it by default", async () => {
    const icon = await mount(`<bk-icon name="check"></bk-icon>`);
    expect(getComputedStyle(icon).color).toBe("rgb(1, 2, 3)");
  });

  it("takes the text colour of its tone", async () => {
    for (const tone of ["accent", "info", "success", "warning", "danger", "attention"]) {
      const icon = await mount(`<bk-icon name="check" tone=${tone}></bk-icon>`);
      expect(getComputedStyle(icon).color, tone).toBe(resolved(`--bk-${tone}-text`));
      document.body.innerHTML = "";
    }
  });

  it("is quiet when muted, and the tone wins over muted", async () => {
    const icon = await mount(`<bk-icon name="check" muted></bk-icon>`);
    expect(getComputedStyle(icon).color).toBe(resolved("--bk-text-muted"));
    icon.tone = "danger";
    await icon.updateComplete;
    expect(getComputedStyle(icon).color).toBe(resolved("--bk-danger-text"));
  });

  it("lets --bk-icon-color override the tone", async () => {
    const icon = await mount(`<bk-icon name="check" tone="success" style="--bk-icon-color: rgb(4, 5, 6)"></bk-icon>`);
    expect(getComputedStyle(icon).color).toBe("rgb(4, 5, 6)");
  });

  it("sizes come from the icon tokens in whole pixels", async () => {
    for (const size of ["xs", "sm", "md", "lg", "xl"]) {
      const icon = await mount(`<bk-icon name="check" size="${size}"></bk-icon>`);
      const w = icon.getBoundingClientRect().width;
      expect(Number.isInteger(w), size).toBe(true);
      expect(w, size).toBe(parseFloat(resolvedLength(`--bk-icon-${size}`)));
      document.body.innerHTML = "";
    }
    const xs = await mount(`<bk-icon name="check" size="xs"></bk-icon>`);
    expect(xs.getBoundingClientRect().width).toBe(12);
  });

  it("draws the marks of the three desktop systems in the colour of the text, at one size", async () => {
    const heights: number[] = [];
    for (const name of ["windows", "linux", "macos"]) {
      const icon = await mount(`<bk-icon name="${name}" size="xl"></bk-icon>`);
      const svg = icon.shadowRoot!.querySelector("svg")!;
      expect(svg.getAttribute("viewBox"), name).toBe("0 0 24 24");
      expect(getComputedStyle(svg.querySelector("path")!).fill, name).toBe("rgb(1, 2, 3)");
      // The height of the drawing, in the units of the 24 box.
      const paths = [...svg.querySelectorAll("path")].map((path) => path.getBoundingClientRect());
      const scale = 24 / svg.getBoundingClientRect().height;
      heights.push((Math.max(...paths.map((r) => r.bottom)) - Math.min(...paths.map((r) => r.top))) * scale);
      document.body.innerHTML = "";
    }
    for (const height of heights) expect(Math.abs(height - 18)).toBeLessThan(0.75);
  });

  it("spin rotates the svg", async () => {
    const icon = await mount(`<bk-icon name="sync" spin></bk-icon>`);
    const svg = icon.shadowRoot!.querySelector("svg")!;
    expect(getComputedStyle(svg).animationName).toBe("bk-icon-spin");
    expect(parseFloat(getComputedStyle(svg).animationDuration)).toBeGreaterThan(0);
    document.body.innerHTML = "";
    const still = await mount(`<bk-icon name="sync"></bk-icon>`);
    expect(getComputedStyle(still.shadowRoot!.querySelector("svg")!).animationName).toBe("none");
  });

  it("keeps the fill and the stroke of a stroke icon", async () => {
    registerIcons({
      "test-stroke": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16"/></svg>',
    });
    const icon = await mount(`<bk-icon name="test-stroke"></bk-icon>`);
    const path = icon.shadowRoot!.querySelector("path")!;
    expect(getComputedStyle(path).fill).toBe("none");
    expect(getComputedStyle(path).stroke).toBe("rgb(1, 2, 3)");
  });

  it("fills an icon that has no fill of its own", async () => {
    const icon = await mount(`<bk-icon name="check"></bk-icon>`);
    const svg = icon.shadowRoot!.querySelector("svg")!;
    expect(getComputedStyle(svg).fill).toBe("rgb(1, 2, 3)");
  });
});

it("new icons render only the elements that draw one of them", async () => {
  document.body.innerHTML = `<bk-icon name="home"></bk-icon><bk-icon name="late-mark"></bk-icon>`;
  const [home, late] = [...document.querySelectorAll<BkIcon>("bk-icon")];
  await Promise.all([home.updateComplete, late.updateComplete]);
  registerIcons({ "late-mark": `<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>` });
  expect([home.isUpdatePending, late.isUpdatePending]).toEqual([false, true]);
  await late.updateComplete;
  expect(late.shadowRoot!.querySelector("path")).not.toBeNull();
  document.body.innerHTML = "";
});
