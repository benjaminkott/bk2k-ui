import { describe, expect, it } from "vitest";
import { MAX_LIGHTNESS, MIN_LIGHTNESS, limitLightness } from "./lightness.js";

const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encode = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const rgb = (hex: string) => [1, 3, 5].map((i) => decode(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number];
const limit = (hex: string) => "#" + limitLightness(...rgb(hex)).map((c) => Math.round(encode(c) * 255).toString(16).padStart(2, "0")).join("");

describe("limitLightness", () => {
  it("lifts black and lowers white to the limits, and keeps them grey", () => {
    expect(MIN_LIGHTNESS).toBeLessThan(MAX_LIGHTNESS);
    expect(limit("#000000")).toBe("#404040");
    expect(limit("#ffffff")).toBe("#e4e4e4");
  });

  it("keeps the hue of navy and of cream", () => {
    const [nr, ng, nb] = rgb(limit("#000060"));
    expect(nb).toBeGreaterThan(rgb("#000060")[2]);
    expect(nb).toBeGreaterThan(2 * nr);
    expect(nb).toBeGreaterThan(2 * ng);
    const [cr, cg, cb] = rgb(limit("#fffbe0"));
    expect(cr).toBeGreaterThan(cg);
    expect(cg).toBeGreaterThan(cb);
  });

  it("does not change a colour between the limits", () => {
    for (const hex of ["#3060c0", "#e07020", "#808080", "#4f3f24"]) {
      const colour = rgb(hex);
      expect(limitLightness(...colour)).toEqual(colour);
    }
  });

  it("gives colours that sRGB can show", () => {
    for (const hex of ["#ffff00", "#0000ff", "#00ffff", "#000033", "#330000"]) {
      for (const c of limitLightness(...rgb(hex))) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(1);
      }
    }
  });
});
