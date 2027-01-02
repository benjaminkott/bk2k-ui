import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-deviation.js";
import type { BkChartDeviation } from "./bk-chart-deviation.js";
import "../i18n/de.js";
import { mount } from "../charts/test-utils.js";

const part = (el: BkChartDeviation, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const text = (el: BkChartDeviation) => part(el, "value").textContent!.replace(/\s+/g, " ").trim();
const deviation = (attrs: string, dir = "ltr") => mount<BkChartDeviation>(`<div dir="${dir}" style="inline-size: 301px"><bk-chart-deviation ${attrs}></bk-chart-deviation></div>`, "bk-chart-deviation");
/** The edges of the bar and the line, in px from the left of the plot. */
function boxes(el: BkChartDeviation) {
  const plot = part(el, "plot").getBoundingClientRect();
  const of = (name: string) => { const r = part(el, name).getBoundingClientRect(); return { left: r.left - plot.left, right: r.right - plot.left, width: r.width }; };
  return { plot: plot.width, bar: of("bar"), line: of("line") };
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-deviation", () => {
  it("draws the bar from the line to the side of its sign, in proportion to max, on whole pixels", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const up = boxes(await deviation(`value="0.25" max="0.5"`, dir)), down = boxes(await deviation(`value="-0.25" max="0.5"`, dir));
      const [right, left] = dir === "ltr" ? [up, down] : [down, up];
      expect(right.bar.left).toBeCloseTo(right.line.right, 1);
      expect(left.bar.right).toBeCloseTo(left.line.left, 1);
      for (const b of [up, down]) {
        expect(Math.abs(b.bar.width - b.plot / 4)).toBeLessThanOrEqual(1);
        expect(b.bar.width % 1).toBe(0);
      }
      expect(up.bar.width).toBe(down.bar.width);
    }
  });

  it("keeps a bar inside its side and marks it as cut above max only", async () => {
    const cut = (el: BkChartDeviation) => getComputedStyle(part(el, "bar")).maskImage !== "none";
    const full = await deviation(`value="0.5" max="0.5"`);
    expect(cut(full)).toBe(false);
    for (const value of [2.59, -0.78]) {
      const el = await deviation(`value="${value}" max="0.5"`), b = boxes(el);
      expect(cut(el)).toBe(true);
      expect(b.bar.left).toBeGreaterThanOrEqual(0);
      expect(b.bar.right).toBeLessThanOrEqual(b.plot);
    }
  });

  it("has a verdict only with better and outside neutral", async () => {
    const verdict = async (attrs: string) => (await deviation(attrs)).verdict;
    expect(await verdict(`value="0.2" better="higher"`)).toBe("better");
    expect(await verdict(`value="-0.2" better="higher"`)).toBe("worse");
    expect(await verdict(`value="-0.2" better="lower"`)).toBe("better");
    expect(await verdict(`value="0.2"`)).toBe("neutral");
    expect(await verdict(`value="0.1" better="higher" neutral="0.1"`)).toBe("neutral");
    expect(await verdict(`value="0" better="higher"`)).toBe("neutral");
    const el = await deviation(`value="-0.2" better="higher"`);
    expect(getComputedStyle(part(el, "value")).color).not.toBe(getComputedStyle(part(await deviation(`value="-0.2"`), "value")).color);
  });

  it("shows the number with its sign in the language of the page, and no bar for 0 and for no value", async () => {
    expect(text(await deviation(`value="0.27"`))).toBe("+27%");
    expect(text(await deviation(`value="-12" max="20" value-format='{"style":"unit","unit":"minute"}'`))).toMatch(/^[-−]12 min$/);
    expect(text(await deviation(`lang="de" value="0.275" value-format='{"style":"percent","maximumFractionDigits":1}'`))).toBe("+27,5 %");
    for (const [attrs, shown] of [[`value="0"`, "0%"], ["", "–"]]) {
      const el = await deviation(attrs);
      expect(text(el)).toBe(shown);
      expect(part(el, "bar")).toBeNull();
    }
  });

  it("gives a screen reader the number as text and adds no tab stop", async () => {
    const el = await deviation(`value="-0.27"`);
    expect(part(el, "plot").getAttribute("aria-hidden")).toBe("true");
    expect(el.shadowRoot!.querySelector("[tabindex], button, a")).toBeNull();
  });
});
