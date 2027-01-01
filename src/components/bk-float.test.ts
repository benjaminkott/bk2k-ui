import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-float.js";
import "./bk-button.js";
import type { BkFloat } from "./bk-float.js";

afterEach(() => { document.body.innerHTML = ""; document.documentElement.removeAttribute("data-theme"); });

async function mount(contained = false) {
  const area = document.createElement("div");
  area.style.cssText = "position:relative;width:300px;height:200px;margin:20px";
  area.innerHTML = `<bk-float ${contained ? "contained" : ""}><bk-button>Upload documents</bk-button></bk-float>`;
  document.body.append(area);
  const float = area.querySelector<BkFloat>("bk-float")!;
  float.style.cssText = "--bk-float-inset:16px;--bk-safe-top:11px;--bk-safe-bottom:13px;--bk-safe-start:17px;--bk-safe-end:19px";
  await float.updateComplete;
  await area.querySelector("bk-button")!.updateComplete;
  return { area, float };
}

describe("bk-float", () => {
  for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) {
    it(`places every viewport corner with safe areas at ${width}px in ${theme}`, async () => {
      await page.viewport(width, 800);
      document.documentElement.dataset.theme = theme;
      const { float } = await mount();
      for (const dir of ["ltr", "rtl"]) {
        float.dir = dir;
        for (const placement of ["bottom-end", "bottom-start", "top-end", "top-start"] as const) {
          float.placement = placement;
          await float.updateComplete;
          const box = float.getBoundingClientRect();
          const left = placement.endsWith("start") === (dir === "ltr");
          expect(left ? box.left : document.documentElement.clientWidth - box.right).toBeCloseTo(16 + (left ? 17 : 19), 0);
          expect(placement.startsWith("top") ? box.top : document.documentElement.clientHeight - box.bottom).toBeCloseTo(16 + (placement.startsWith("top") ? 11 : 13), 0);
          const button = float.querySelector("bk-button")!.getBoundingClientRect();
          expect(button.left).toBeGreaterThanOrEqual(0);
          expect(button.right).toBeLessThanOrEqual(width);
        }
      }
    });
  }
  for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) {
    it(`centres on each edge at ${width}px in ${theme}, including RTL and containment`, async () => {
      await page.viewport(width, 800);
      document.documentElement.dataset.theme = theme;
      for (const contained of [false, true]) {
        const { area, float } = await mount(contained);
        const bounds = contained ? area.getBoundingClientRect() : { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight };
        for (const dir of ["ltr", "rtl"]) {
          float.dir = dir;
          for (const placement of ["top-center", "bottom-center", "center-start", "center-end"] as const) {
            float.placement = placement;
            await float.updateComplete;
            const b = float.getBoundingClientRect();
            if (placement.endsWith("center")) {
              const expected = (bounds.left + bounds.right + (contained ? 0 : 17 - 19)) / 2;
              expect((b.left + b.right) / 2).toBeCloseTo(expected, 0);
              const top = placement.startsWith("top");
              expect(top ? b.top - bounds.top : bounds.bottom - b.bottom).toBeCloseTo(16 + (contained ? 0 : top ? 11 : 13), 0);
            } else {
              const expected = (bounds.top + bounds.bottom + (contained ? 0 : 11 - 13)) / 2;
              expect((b.top + b.bottom) / 2).toBeCloseTo(expected, 0);
              const left = placement.endsWith("start") === (dir === "ltr");
              expect(left ? b.left - bounds.left : bounds.right - b.right).toBeCloseTo(16 + (contained ? 0 : left ? 17 : 19), 0);
            }
          }
        }
        area.remove();
      }
    });
  }
  it("uses the positioned ancestor without safe areas in contained mode", async () => {
    const { area, float } = await mount(true);
    const a = area.getBoundingClientRect();
    const b = float.getBoundingClientRect();
    expect(a.right - b.right).toBeCloseTo(16, 0);
    expect(a.bottom - b.bottom).toBeCloseTo(16, 0);
    expect(getComputedStyle(float).position).toBe("absolute");
  });
  it("leaves normal button focus and clicks intact, and respects hidden", async () => {
    const { float } = await mount();
    const button = float.querySelector("bk-button")!;
    let clicks = 0;
    button.addEventListener("click", () => clicks++);
    const control = button.shadowRoot!.querySelector("button")!;
    control.focus();
    expect(button.shadowRoot!.activeElement).toBe(control);
    control.click();
    expect(clicks).toBe(1);
    float.hidden = true;
    expect(getComputedStyle(float).display).toBe("none");
  });
});
