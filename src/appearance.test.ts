import { afterEach, describe, expect, it } from "vitest";
import { APPEARANCE_CHANGE_EVENT, PALETTE_STORAGE_KEY, TEXT_SCALE_STORAGE_KEY, getPalette, getTextScale, initAppearance, setPalette, setTextScale } from "./appearance.js";
import { palettes } from "./palettes.js";
import "./components/bk-swatch-palette.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const root = document.documentElement;
afterEach(() => {
  setPalette("neutral");
  setTextScale(1);
  localStorage.removeItem(PALETTE_STORAGE_KEY);
  localStorage.removeItem(TEXT_SCALE_STORAGE_KEY);
  document.body.innerHTML = "";
});

describe("appearance", () => {
  it("setPalette applies, stores and notifies; neutral clears", () => {
    const seen: unknown[] = [];
    const on = (e: Event) => seen.push((e as CustomEvent).detail);
    window.addEventListener(APPEARANCE_CHANGE_EVENT, on);
    setPalette("ocean");
    expect(root.style.getPropertyValue("--bk-accent")).toBe(palettes.ocean.colors.accent);
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe("ocean");
    expect(getPalette()).toBe("ocean");
    setPalette({ accent: "#e8590c" });
    expect(JSON.parse(localStorage.getItem(PALETTE_STORAGE_KEY)!)).toEqual({ accent: "#e8590c" });
    setPalette("neutral");
    expect(root.style.getPropertyValue("--bk-accent")).toBe("");
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBeNull();
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, on);
    expect(seen).toHaveLength(3);
  });

  it("setTextScale sets the knob and scales the controls", () => {
    const probe = document.createElement("div");
    probe.style.height = "var(--bk-control-md)";
    document.body.append(probe);
    const before = probe.getBoundingClientRect().height;
    setTextScale(1.25);
    expect(getTextScale()).toBe(1.25);
    expect(localStorage.getItem(TEXT_SCALE_STORAGE_KEY)).toBe("1.25");
    expect(probe.getBoundingClientRect().height).toBeGreaterThan(before);
    setTextScale(1);
    expect(root.style.getPropertyValue("--bk-text-scale")).toBe("");
  });

  it("initAppearance restores the stored choice and follows other windows", () => {
    localStorage.setItem(PALETTE_STORAGE_KEY, "grape");
    localStorage.setItem(TEXT_SCALE_STORAGE_KEY, "1.1");
    const got = initAppearance();
    expect(got.palette).toBe("grape");
    expect(got.textScale).toBe(1.1);
    expect(root.style.getPropertyValue("--bk-accent")).toBe(palettes.grape.colors.accent);
    window.dispatchEvent(new StorageEvent("storage", { key: PALETTE_STORAGE_KEY, newValue: "rose", storageArea: localStorage }));
    expect(getPalette()).toBe("rose");
    window.dispatchEvent(new StorageEvent("storage", { key: TEXT_SCALE_STORAGE_KEY, newValue: null, storageArea: localStorage }));
    expect(getTextScale()).toBe(1);
  });
});

describe("bk-swatch-palette", () => {
  it("a preview derives the palette's colours inside its own shadow tree", async () => {
    document.body.innerHTML = `<bk-swatch-palette palette="ocean"></bk-swatch-palette><bk-swatch-palette palette="sunset"></bk-swatch-palette>`;
    const [a, b] = [...document.querySelectorAll("bk-swatch-palette")];
    await a.updateComplete;
    await b.updateComplete;
    const fill = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector(".side i")!).backgroundColor;
    expect(fill(a)).not.toBe(fill(b));
    expect(internals(a).ariaHidden).toBe("true");
  });
});
