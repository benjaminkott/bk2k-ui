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

