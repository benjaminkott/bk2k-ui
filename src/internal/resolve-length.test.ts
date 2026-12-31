import { afterEach, describe, expect, it, vi } from "vitest";
import "../components/bk-split.js";
import { currentLength, currentLengths, keptLength } from "./resolve-length.js";

const frames = (n = 2) => new Promise<void>((r) => { const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r()); step(n); });

function host() {
  const el = document.createElement("div");
  el.attachShadow({ mode: "open" });
  document.body.append(el);
  return el;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("keptLength", () => {
  it("reads a length once, and again after its token changes", async () => {
    const el = host();
    el.style.setProperty("--x", "calc(10px * 4)");
    expect(keptLength(el, "--x")).toBe(40);
    await frames();
    const read = vi.spyOn(window, "getComputedStyle");
    expect(keptLength(el, "--x")).toBe(40);
    expect(read).not.toHaveBeenCalled();
    el.style.setProperty("--x", "60px");
    await frames();
    expect(keptLength(el, "--x")).toBe(60);
  });

  it("has the new value when an observer of the element runs in the same frame", async () => {
    const el = host();
    el.style.cssText = "width: 100px; --x: 40px";
    const seen: number[] = [];
    const ro = new ResizeObserver(() => seen.push(keptLength(el, "--x")));
    ro.observe(el);
    await frames();
    el.style.cssText = "width: 200px; --x: 70px";
    await frames();
    ro.disconnect();
    expect(seen).toEqual([40, 70]);
  });

  it("keeps the values of two elements apart, and adds no room to the element", async () => {
    const [a, b] = [host(), host()];
    a.style.setProperty("--x", "4000px");
    b.style.setProperty("--x", "20px");
    a.style.overflow = "auto";
    expect([keptLength(a, "--x"), keptLength(b, "--x")]).toEqual([4000, 20]);
    expect(a.scrollWidth).toBe(a.clientWidth);
  });

  it("elements with the same token text share one probe; a length in em does not", async () => {
    const make = (size: string, x: string) => {
      const el = host();
      el.style.cssText = `font-size: ${size}; --x: ${x}`;
      return el;
    };
    expect(keptLength(make("10px", "calc(3rem + 1px)"), "--x")).toBe(49);
    const second = make("20px", "calc(3rem + 1px)");
    const added = vi.spyOn(second.shadowRoot!, "appendChild");
    expect(keptLength(second, "--x")).toBe(49);
    expect(keptLength(second, "var(--y, calc(3rem + 1px))")).toBe(49);
    expect(added).not.toHaveBeenCalled();
    expect([keptLength(make("10px", "2em"), "--x"), keptLength(make("20px", "2em"), "--x")]).toEqual([20, 40]);
    document.documentElement.style.fontSize = "20px";
    try { expect(keptLength(make("10px", "calc(3rem + 1px)"), "--x")).toBe(61); }
    finally { document.documentElement.style.fontSize = ""; }
  });

  it("returns the fallback for an element that is not connected", () => {
    const el = host();
    el.style.setProperty("--x", "5px");
    expect(keptLength(el, "--x", 7)).toBe(5);
    el.remove();
    expect(keptLength(el, "--x", 7)).toBe(7);
  });

  it("bk-split does not force the styles on each step of a resize", async () => {
    document.body.innerHTML = `<div style="width: 900px; height: 300px; display: flex"><bk-split stack-below="sm" style="flex: 1"><div data-min="2xs">A</div><div data-min="xs">B</div></bk-split></div>`;
    await frames(4);
    const box = document.body.firstElementChild as HTMLElement;
    const read = vi.spyOn(window, "getComputedStyle");
    for (let i = 1; i <= 5; i++) {
      box.style.width = `${900 - i * 10}px`;
      await frames();
    }
    expect(read).not.toHaveBeenCalled();
  });
});

describe("currentLength", () => {
  it("gives the changed value at once", () => {
    const el = document.createElement("div");
    document.body.append(el);
    el.style.setProperty("--x", "calc(2rem + 1px)");
    expect(currentLength(el, "var(--x, 5px)")).toBe(33);
    el.style.setProperty("--x", "2em");
    el.style.fontSize = "10px";
    expect(currentLength(el, "var(--x, 5px)")).toBe(20);
    el.style.removeProperty("--x");
    expect(currentLength(el, "var(--x, 5px)")).toBe(5);
    el.remove();
    expect(currentLength(el, "var(--x, 5px)", 7)).toBe(7);
  });
});

describe("currentLengths", () => {
  it("reads all tokens with one probe, and the next element with none", () => {
    const make = () => document.body.appendChild(document.createElement("div"));
    const a = make(), b = make(), append = vi.spyOn(Node.prototype, "appendChild");
    for (const el of [a, b]) { el.style.setProperty("--x", "calc(3rem + 7px)"); el.style.setProperty("--y", "calc(1rem + 7px)"); }
    expect(currentLengths(a, { "--x": 1, "--y": 2, "--none": 3 })).toEqual({ "--x": 55, "--y": 23, "--none": 3 });
    expect(append).toHaveBeenCalledTimes(1);
    expect(currentLengths(b, { "--x": 1, "--y": 2 })).toEqual({ "--x": 55, "--y": 23 });
    expect(append).toHaveBeenCalledTimes(1);
    append.mockRestore();
    a.remove(); b.remove();
  });
});
