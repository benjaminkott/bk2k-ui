import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-switch.js";
import "./bk-checkbox.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const box = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();

describe("label-position", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("end (default): the control first, the label after it", async () => {
    const host = await mount(`<bk-switch>Option</bk-switch>`);
    const s = host.querySelector("bk-switch")!;
    expect(box(s, ".indicator").right).toBeLessThanOrEqual(box(s, "[part=label]").left);
  });

  it("start: the label first, the control at the end of the row (switch and checkbox)", async () => {
    const host = await mount(`<bk-switch label-position="start" style="display: flex">Option</bk-switch><bk-checkbox label-position="start" style="display: flex">Option</bk-checkbox>`);
    for (const el of [host.querySelector("bk-switch")!, host.querySelector("bk-checkbox")!]) {
      expect(box(el, "[part=label]").right).toBeLessThanOrEqual(box(el, ".indicator").left);
      expect(Math.round(box(el, ".indicator").right)).toBe(Math.round(el.getBoundingClientRect().right));
    }
  });
});

describe("state-labels", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows On and Off in the track, hidden from assistive tech", async () => {
    const host = await mount(`<bk-switch state-labels>Option</bk-switch><bk-switch state-labels lang="de" checked>Option</bk-switch><bk-switch>Plain</bk-switch>`);
    const [off, on, plain] = [...host.querySelectorAll("bk-switch")];
    const text = (el: Element) => el.shadowRoot!.querySelector(".state");
    expect(text(off)!.textContent).toBe("Off");
    expect(text(off)!.getAttribute("aria-hidden")).toBe("true");
    expect(text(on)!.textContent).toBe("An");
    expect(text(plain)).toBeNull();
    (off as HTMLElement & { toggle(): void }).toggle();
    await (off as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(text(off)!.textContent).toBe("On");
  });
});

describe("bk-switch track boundary", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("draws the off track with a --bk-line-strong boundary", async () => {
    const host = await mount(`<bk-switch label="A"></bk-switch><bk-switch label="B" checked></bk-switch>`);
    const [off, on] = [...host.querySelectorAll("bk-switch")].map((s) => getComputedStyle(s.shadowRoot!.querySelector("[part=track]")!).boxShadow);
    expect(off).not.toBe("none");
    expect(off).not.toContain("rgba(0, 0, 0, 0)");
    expect(on).toBe("none");
  });

  it("the knob keeps the same gap to the track on every side, also on half pixels", async () => {
    // A transform paints between the pixels: a knob moved with translate sat a pixel off its track.
    for (const off of [0, 0.3, 0.5, 0.7]) for (const size of ["sm", "md", "lg"]) {
      const host = await mount(`<div style="padding: ${4 + off}px 4px 4px ${4 + off}px; background: #333"><bk-switch size="${size}" checked>Email</bk-switch></div>`);
      const sw = host.querySelector("bk-switch")!;
      await new Promise((r) => setTimeout(r, 400)); // the knob slides in
      const track = sw.shadowRoot!.querySelector<HTMLElement>(".indicator")!;
      // Without a file, the screenshot comes back as a base64 string.
      const shot: unknown = await page.screenshot({ element: track, base64: true, save: false });
      const img = new Image();
      img.src = `data:image/png;base64,${typeof shot === "string" ? shot : (shot as { base64: string }).base64}`;
      await img.decode();
      const g = document.createElement("canvas").getContext("2d")!;
      g.canvas.width = img.width;
      g.canvas.height = img.height;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      // The bounding boxes of the white knob and of the accent track.
      const knob = { x1: -1, y0: Infinity, y1: -1 }, fill = { x1: -1, y0: Infinity, y1: -1 };
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
        const i = (y * img.width + x) * 4;
        const box = d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200 ? knob : d[i + 2] > 150 && d[i] < 120 ? fill : null;
        if (box) { box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); }
      }
      const gaps = [fill.x1 - knob.x1, knob.y0 - fill.y0, fill.y1 - knob.y1];
      expect(new Set(gaps).size, `${size} at ${off}px: end, top, bottom ${gaps.join(", ")}`).toBe(1);
      host.remove();
    }
  });
});

describe("input event", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("the host has the new state in input, as in change (switch and checkbox)", async () => {
    const host = await mount(`<bk-switch>Option</bk-switch><bk-checkbox indeterminate>Option</bk-checkbox>`);
    for (const el of [host.querySelector("bk-switch")!, host.querySelector("bk-checkbox")!]) {
      const log: string[] = [];
      el.addEventListener("input", () => log.push(`input:${el.checked}`));
      el.addEventListener("change", () => log.push(`change:${el.checked}`));
      el.shadowRoot!.querySelector("input")!.click();
      el.shadowRoot!.querySelector("input")!.click();
      expect(log).toEqual(["input:true", "change:true", "input:false", "change:false"]);
    }
  });

  it("a required checkbox says in the language of the element what is missing", async () => {
    const host = await mount(`<div lang="de"><bk-checkbox required>Terms</bk-checkbox></div>`);
    const el = host.querySelector("bk-checkbox")!;
    expect(el.validity.valueMissing).toBe(true);
    expect(el.validationMessage).toBe("Wählen Sie diese Option, um fortzufahren.");
  });
});
