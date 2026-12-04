import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-bullet.js";
import { bulletVerdict, type BkChartBullet } from "./bk-chart-bullet.js";
import "../i18n/de.js";
import { mount } from "../charts/test-utils.js";

const percent = `value-format='{"style":"percent"}'`;
const part = (el: BkChartBullet, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
/** Text with plain spaces: Intl puts a no-break space before "%" in German. */
const plain = (t: string | null) => (t ?? "").replace(/\s+/g, " ").trim();
const text = (el: BkChartBullet, name: string) => plain(part(el, name).textContent);
const bullet = (attrs: string) => mount<BkChartBullet>(`<bk-chart-bullet ${attrs}></bk-chart-bullet>`, "bk-chart-bullet");

/** The start and the end of a part along the plot, in px from the start of the plot. */
function span(el: BkChartBullet, name: string) {
  const plot = part(el, "plot").getBoundingClientRect(), r = part(el, name).getBoundingClientRect();
  return { start: r.left - plot.left, end: r.right - plot.left, width: plot.width };
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-bullet", () => {
  it("draws the bar from 0 to the value, the marker at the reference and the band from its start to its end", async () => {
    const el = await bullet(`label="Print rate" value="0.12" reference="0.08" band-from="0.06" band-to="0.1" max="0.2" ${percent}`);
    const bar = span(el, "bar"), marker = span(el, "marker"), band = span(el, "band");
    expect(bar.start).toBe(0);
    expect(Math.abs(bar.end - bar.width * 0.6)).toBeLessThanOrEqual(1);
    expect(Math.abs((marker.start + marker.end) / 2 - marker.width * 0.4)).toBeLessThanOrEqual(1);
    expect(Math.abs(band.start - band.width * 0.3)).toBeLessThanOrEqual(1);
    expect(Math.abs(band.end - band.width * 0.5)).toBeLessThanOrEqual(1);
    // Whole pixels: the parts start on a pixel.
    for (const s of [bar, marker, band]) expect(s.start % 1).toBe(0);
  });

  it("scales to a round value above the largest number without max, and clamps to max", async () => {
    const el = await bullet(`value="7" reference="4"`);
    expect(Math.abs(span(el, "bar").end - span(el, "bar").width * 0.875)).toBeLessThanOrEqual(1);
    el.max = 5;
    await el.updateComplete;
    expect(Math.abs(span(el, "bar").end - span(el, "bar").width)).toBeLessThanOrEqual(1);
  });

  it("prints the value and the signed relative deviation", async () => {
    const el = await bullet(`value="0.12" reference="0.08" ${percent}`);
    expect(text(el, "value")).toBe("12%");
    expect(text(el, "deviation")).toBe("+50%");
    el.value = 0.06;
    await el.updateComplete;
    expect(text(el, "deviation")).toBe("-25%");
    el.reference = 0;
    el.valueFormat = undefined;
    el.value = 3;
    await el.updateComplete;
    expect(text(el, "deviation")).toBe("+3");
    el.reference = undefined;
    await el.updateComplete;
    expect(text(el, "deviation")).toBe("");
  });

  it("takes the tone by better and keeps no verdict inside the neutral range", async () => {
    const el = await bullet(`value="12" reference="9" better="higher" neutral="0.1"`);
    const row = () => el.shadowRoot!.querySelector(".row")!;
    const fill = () => getComputedStyle(part(el, "bar")).backgroundColor;
    expect(el.verdict).toBe("better");
    expect(row().classList.contains("better")).toBe(true);
    const better = fill();
    el.better = "lower";
    await el.updateComplete;
    expect(el.verdict).toBe("worse");
    expect(fill()).not.toBe(better);
    el.value = 9.5;
    await el.updateComplete;
    expect(el.verdict).toBe("neutral");
    el.better = undefined;
    el.value = 20;
    await el.updateComplete;
    expect(el.verdict).toBe("neutral");
  });

  it("decides the verdict at the edges of the neutral range", () => {
    expect(bulletVerdict(11, 10, "higher", 0.1)).toBe("neutral");
    expect(bulletVerdict(11.1, 10, "higher", 0.1)).toBe("better");
    expect(bulletVerdict(8.9, 10, "higher", 0.1)).toBe("worse");
    expect(bulletVerdict(8.9, 10, "lower", 0.1)).toBe("better");
    expect(bulletVerdict(1, 0, "lower", 0.5)).toBe("worse");
    expect(bulletVerdict(12, 9, undefined)).toBe("neutral");
  });

  it("names the plot with a one-line summary in English", async () => {
    const el = await bullet(`label="Print rate" value="0.12" reference="0.087" reference-label="market" ${percent}`);
    const plot = part(el, "plot");
    expect(plot.getAttribute("role")).toBe("img");
    expect(plot.getAttribute("aria-label")).toBe("Print rate 12%, market 8.7%, 38% above");
    el.value = 0.06;
    el.bandFrom = 0.07;
    el.bandTo = 0.11;
    await el.updateComplete;
    expect(plot.getAttribute("aria-label")).toBe("Print rate 6%, market 8.7%, 31% below. Typical range: 7% to 11%");
    el.summary = "Own text";
    await el.updateComplete;
    expect(plot.getAttribute("aria-label")).toBe("Own text");
  });

  it("names the plot in German and formats the numbers in the locale", async () => {
    const el = await mount<BkChartBullet>(`<div lang="de"><bk-chart-bullet label="Druckrate" value="0.12" reference="0.087" reference-label="Markt" ${percent}></bk-chart-bullet></div>`, "bk-chart-bullet");
    expect(plain(part(el, "plot").getAttribute("aria-label"))).toBe("Druckrate 12 %, Markt 8,7 %, 38 % darüber");
    expect(text(el, "deviation")).toBe("+38 %");
  });

  it("adds the unit to the numbers", async () => {
    const el = await bullet(`label="Response time" value="180" reference="250" reference-label="target" unit="ms" better="lower"`);
    expect(part(el, "plot").getAttribute("aria-label")).toBe("Response time 180 ms, target 250 ms, 28% below");
    expect(text(el, "value")).toBe("180 ms");
    expect(el.verdict).toBe("better");
  });
});
