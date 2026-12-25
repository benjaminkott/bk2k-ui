import { afterEach, describe, expect, it, vi } from "vitest";
import "../components/bk-icon.js";
import { lateIcons } from "../components/bk-icon.js";
import type { BkIcon } from "../components/bk-icon.js";
import { flagCodes } from "./flag-codes.js";
import { iconLoaders } from "./load.js";
import { getIcon } from "./registry.js";

// This file imports no flag: a flag loads when an element names it.
async function flag(code: string, color = "rgb(10, 20, 30)") {
  const host = document.createElement("div");
  host.style.cssText = `color: ${color}; font-size: 20px`;
  host.innerHTML = `<bk-icon name="flag-${code}"></bk-icon>`;
  document.body.append(host);
  const el = host.querySelector<BkIcon>("bk-icon")!;
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector("svg")).not.toBeNull());
  return el;
}

// The late load is under test here: the check of the test setup for icons without an import does not apply.
afterEach(() => lateIcons.clear());

describe("flags", () => {
  it("a flag without an import loads when a page names it, and only that flag", async () => {
    expect(getIcon("flag-de")).toBeUndefined();
    const el = await flag("de");
    expect(getIcon("flag-de")).toBeDefined();
    expect(getIcon("flag-fr")).toBeUndefined();
    el.parentElement!.remove();
  });

  it("each code has a loader, and the codes contain the countries and the organisations", () => {
    for (const code of flagCodes) expect(iconLoaders, code).toHaveProperty([`flag-${code}`]);
    for (const code of ["de", "gb", "us", "fr", "es", "jp", "cn", "sa", "in", "eu", "un", "gb-sct"]) expect(flagCodes, code).toContain(code);
  });

  it("the flag is 4:3 in the middle of the square of the icon and keeps its own colours", async () => {
    const el = await flag("de");
    const box = el.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([20, 20]);
    const inner = el.shadowRoot!.querySelector("svg svg")!;
    const r = inner.getBoundingClientRect();
    expect([r.width, r.height]).toEqual([20, 15]);
    expect(r.top - box.top).toBeCloseTo(box.bottom - r.bottom, 5);
    // The stripes are black, red and gold, not the colour of the text.
    const fills = [...inner.querySelectorAll("path")].map((p) => getComputedStyle(p).fill);
    expect(fills.sort()).toEqual(["rgb(0, 0, 1)", "rgb(221, 0, 0)", "rgb(255, 206, 0)"]);
    el.parentElement!.remove();
  });

  it("a shape without a fill stays black, and the hairline has the colour of the text", async () => {
    const el = await flag("jp", "rgb(200, 100, 50)");
    const svg = el.shadowRoot!.querySelector("svg")!;
    expect(getComputedStyle(svg.querySelector("svg")!).fill).toBe("rgb(0, 0, 0)");
    const line = svg.querySelector(":scope > rect")!;
    expect(getComputedStyle(line).stroke).toBe("rgb(200, 100, 50)");
    expect(getComputedStyle(line).fill).toBe("none");
    el.parentElement!.remove();
  });

  it("a shape takes the colour of its group in the flag, not the colour of the text", async () => {
    const el = await flag("mn", "rgb(200, 100, 50)");
    expect(getComputedStyle(el.shadowRoot!.querySelector("svg svg g > circle:not([fill])")!).fill).toBe("rgb(255, 217, 0)");
    el.parentElement!.remove();
  });

  it("the drawing of the flag is hidden from assistive technology: the name stands next to it", async () => {
    const el = await flag("fr");
    expect(el.shadowRoot!.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    el.parentElement!.remove();
  });

  it("every flag is a module that parses to one drawing", async () => {
    const modules = import.meta.glob<{ icon: string }>("./flags/*.ts");
    expect(Object.keys(modules)).toHaveLength(flagCodes.length);
    const parser = new DOMParser();
    for (const [path, load] of Object.entries(modules)) {
      const doc = parser.parseFromString((await load()).icon, "image/svg+xml");
      expect(doc.querySelector("parsererror"), path).toBeNull();
      expect(doc.documentElement.getAttribute("viewBox"), path).toBe("0 0 24 24");
      expect(doc.querySelectorAll("svg > g > svg"), path).toHaveLength(1);
      expect(doc.querySelectorAll("[style]"), path).toHaveLength(0);
    }
  });
});
