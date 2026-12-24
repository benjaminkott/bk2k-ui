import { afterEach, describe, expect, it } from "vitest";
import "./bk-meter.js";
import { meterTone, type BkMeter } from "./bk-meter.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkMeter> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-meter") as BkMeter;
  await el.updateComplete;
  return el;
}
const track = (el: BkMeter) => el.shadowRoot!.querySelector("[role=meter]")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-meter", () => {
  it("derives the tone like a native meter", () => {
    // optimum low: usage
    expect(meterTone({ value: 30, max: 100, low: 60, high: 85, optimum: 0 })).toBe("success");
    expect(meterTone({ value: 70, max: 100, low: 60, high: 85, optimum: 0 })).toBe("warning");
    expect(meterTone({ value: 90, max: 100, low: 60, high: 85, optimum: 0 })).toBe("danger");
    // optimum high: battery
    expect(meterTone({ value: 90, max: 100, low: 20, high: 50, optimum: 100 })).toBe("success");
    expect(meterTone({ value: 30, max: 100, low: 20, high: 50, optimum: 100 })).toBe("warning");
    expect(meterTone({ value: 10, max: 100, low: 20, high: 50, optimum: 100 })).toBe("danger");
    // optimum in the middle: both sides suboptimal
    expect(meterTone({ value: 50, max: 100, low: 20, high: 80 })).toBe("success");
    expect(meterTone({ value: 90, max: 100, low: 20, high: 80 })).toBe("warning");
    expect(meterTone({ value: 0.5 })).toBe("success");
  });

  it("is a named meter with values and a locale percentage", async () => {
    const el = await mount(`<div lang="de"><bk-meter label="Speicher" value="82" max="100" low="60" high="80" optimum="0" show-value></bk-meter></div>`);
    const t = track(el);
    expect(t.getAttribute("aria-valuenow")).toBe("82");
    expect(t.getAttribute("aria-valuemin")).toBe("0");
    expect(t.getAttribute("aria-valuemax")).toBe("100");
    expect(t.getAttribute("aria-valuetext")).toMatch(/^82\s%$/);
    expect(el.shadowRoot!.getElementById(t.getAttribute("aria-labelledby")!)!.textContent).toBe("Speicher");
    expect(el.currentTone).toBe("danger");
    expect(t.classList.contains("danger")).toBe(true);
  });

  it("clamps, takes an explicit tone and value-text, and falls back to aria-label", async () => {
    const el = await mount(`<bk-meter value="5" tone="accent" value-text="Full" aria-label="Context"></bk-meter>`);
    expect(track(el).getAttribute("aria-valuenow")).toBe("1");
    expect(track(el).getAttribute("aria-valuetext")).toBe("Full");
    expect(track(el).getAttribute("aria-label")).toBe("Context");
    expect(el.currentTone).toBe("accent");
  });
});

describe("bk-meter ring", () => {
  it("is a meter named by its label, with the value after the ring in the tone's text colour", async () => {
    const el = await mount(`<bk-meter variant="ring" label="Context used" value="82" max="100" low="60" high="90" optimum="0" show-value></bk-meter>`);
    const ring = track(el) as HTMLElement;
    expect(ring.getAttribute("aria-label")).toBe("Context used");
    expect(ring.getAttribute("aria-valuenow")).toBe("82");
    expect(el.shadowRoot!.querySelector(".ring-value")!.textContent).toBe(ring.getAttribute("aria-valuetext"));
    expect(el.currentTone).toBe("warning");
    const box = ring.getBoundingClientRect();
    expect(box.width).toBe(box.height);
    expect(box.width).toBeGreaterThan(0);
    // In the line: the host is inline.
    expect(getComputedStyle(el).display).toBe("inline-flex");
  });
});


describe("bk-meter mark", () => {
  const mark = (el: BkMeter) => el.shadowRoot!.querySelector<HTMLElement>("[part=mark]");
  const markup = (attrs: string, dir = "ltr") => `<div dir="${dir}" style="inline-size: 200px"><bk-meter size="sm" label="Limit" value="58" max="100" ${attrs}></bk-meter></div>`;

  it("draws a line at the value, higher than the bar, and describes the meter with its text", async () => {
    const el = await mount(markup(`mark="71" mark-text="Day 5 of 7"`));
    const bar = track(el).getBoundingClientRect();
    const line = mark(el)!.getBoundingClientRect();
    expect(line.width).toBe(2);
    expect(line.left - bar.left).toBe(141); // round((200 - 2) * 0.71)
    expect(line.top).toBeLessThan(bar.top);
    expect(line.bottom).toBeGreaterThan(bar.bottom);
    const text = el.shadowRoot!.getElementById(track(el).getAttribute("aria-describedby")!)!;
    expect(text.textContent).toBe("Day 5 of 7");
    expect(text.getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it("stays inside the bar at both ends, clamps to the range and mirrors in right to left", async () => {
    for (const [value, dir, side] of [["0", "ltr", "left"], ["-5", "ltr", "left"], ["100", "ltr", "right"], ["140", "ltr", "right"], ["0", "rtl", "right"], ["100", "rtl", "left"]] as const) {
      const el = await mount(markup(`mark="${value}"`, dir));
      expect(mark(el)!.getBoundingClientRect()[side], `${value} ${dir}`).toBe(track(el).getBoundingClientRect()[side]);
    }
  });

  it("shows its text below the line and never past the ends of the bar", async () => {
    for (const dir of ["ltr", "rtl"]) for (const width of [90, 200]) for (const value of [0, 20, 50, 71, 100]) {
      const el = await mount(`<div dir="${dir}" style="inline-size: ${width}px"><bk-meter label="Limit" value="58" max="100" mark="${value}" mark-text="Day 5 of 7">Resets on Monday</bk-meter></div>`);
      const text = el.shadowRoot!.querySelector<HTMLElement>("#mark-text")!;
      const box = text.getBoundingClientRect(), bar = track(el).getBoundingClientRect(), line = mark(el)!.getBoundingClientRect();
      const place = `${value} ${dir} ${width}`;
      expect(box.left, place).toBeGreaterThanOrEqual(bar.left - 0.1);
      expect(box.right, place).toBeLessThanOrEqual(bar.right + 0.1);
      expect(line.left, place).toBeGreaterThanOrEqual(box.left - 1);
      expect(line.right, place).toBeLessThanOrEqual(box.right + 1);
      // Centred where the room allows it.
      if (width === 200 && value > 20 && value < 80) expect((box.left + box.right) / 2, place).toBeCloseTo((line.left + line.right) / 2, -0.5);
      expect(text.scrollWidth, place).toBeLessThanOrEqual(text.clientWidth);
    }
  });

  it("tints the bar up to the line and cuts a gap for it, only with a mark", async () => {
    const el = await mount(markup(`mark="71"`));
    const reach = el.shadowRoot!.querySelector("[part=reach]")!;
    expect(reach.getBoundingClientRect().width).toBeCloseTo(142, 0);
    expect(getComputedStyle(track(el)).maskImage).toContain("linear-gradient");
    el.removeAttribute("mark");
    await el.updateComplete;
    expect(getComputedStyle(track(el)).maskImage).toBe("none");
    expect(el.shadowRoot!.querySelector("[part=reach]")).toBeNull();
  });

  it("shows no line and no text without a mark, also after its removal", async () => {
    const el = await mount(markup(`mark="0" mark-text="Day 1 of 7"`));
    expect(mark(el)).not.toBeNull();
    el.removeAttribute("mark");
    await el.updateComplete;
    expect(mark(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("#mark-text")).toBeNull();
    expect(track(el).hasAttribute("aria-describedby")).toBe(false);
    expect(el.shadowRoot!.querySelector(".extra")!.getBoundingClientRect().height).toBe(0);
  });
});

describe("bk-meter fill", () => {
  it("keeps its round end: the fill moves, it does not scale", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const el = await mount(`<div dir="${dir}" style="inline-size: 200px"><bk-meter label="Limit" value="25" max="100"></bk-meter></div>`);
      const fill = el.shadowRoot!.querySelector("[part=indicator]")!;
      await Promise.all(fill.getAnimations().map((a) => a.finished));
      const box = fill.getBoundingClientRect(), bar = track(el).getBoundingClientRect();
      expect(box.width).toBe(200);
      expect(dir === "ltr" ? box.right - bar.left : bar.right - box.left).toBeCloseTo(50, 1);
    }
  });
});
