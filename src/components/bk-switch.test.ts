import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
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

describe("the native input and the name", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    window.scrollTo(0, 0);
  });

  it("the input lies on the indicator: a click on the label toggles and does not scroll the page", async () => {
    const host = await mount(`<div style="height: 2000px"></div>
      <div style="display: grid; grid-template-columns: 1fr 1fr">
        <bk-switch label-position="start" label="Notifications" description="Send an e-mail for each change."></bk-switch>
        <bk-checkbox variant="card" label="Featured" description="Show this item on the home page."></bk-checkbox>
      </div><div style="height: 2000px"></div>`);
    const controls = [host.querySelector("bk-switch")!, host.querySelector("bk-checkbox")!];
    controls[0].scrollIntoView({ block: "center" });
    for (const el of controls) {
      const input = box(el, "input");
      const indicator = box(el, ".indicator");
      expect(input.left).toBeGreaterThanOrEqual(indicator.left);
      expect(input.right).toBeLessThanOrEqual(indicator.right);
      expect(input.top).toBeGreaterThanOrEqual(indicator.top);
      expect(input.bottom).toBeLessThanOrEqual(indicator.bottom);
      const y = window.scrollY;
      await userEvent.click(el.shadowRoot!.querySelector("[part=label]")!);
      await el.updateComplete;
      expect(el.checked).toBe(true);
      expect(window.scrollY).toBe(y);
    }
  });

  it("the label part names the input; the description describes it and stays clickable", async () => {
    const host = await mount(`<bk-checkbox label="Featured" description="Show this model on the home page."></bk-checkbox>
      <bk-switch description="Send an e-mail for each change.">Notifications</bk-switch>`);
    await new Promise((r) => setTimeout(r, 0));
    await expect.element(page.getByRole("checkbox", { name: "Featured", exact: true })).toBeInTheDocument();
    await expect.element(page.getByRole("switch", { name: "Notifications", exact: true })).toBeInTheDocument();
    const checkbox = host.querySelector("bk-checkbox")!;
    const input = checkbox.shadowRoot!.querySelector("input")!;
    const described = checkbox.shadowRoot!.getElementById(input.getAttribute("aria-describedby")!)!;
    expect(described.textContent).toBe("Show this model on the home page.");
    await userEvent.click(described);
    expect(checkbox.checked).toBe(true);
  });

  it("keyboard focus shows the ring on the indicator", async () => {
    const host = await mount(`<button>Before</button><bk-switch label="Notifications"></bk-switch>`);
    host.querySelector("button")!.focus();
    await userEvent.keyboard("{Tab}");
    const el = host.querySelector("bk-switch")!;
    expect(getComputedStyle(el.shadowRoot!.querySelector(".indicator")!).outlineStyle).not.toBe("none");
  });

  it("whitespace in the light DOM keeps the label attribute", async () => {
    const host = await mount(`<bk-checkbox label="Featured">
      </bk-checkbox>`);
    await new Promise((r) => setTimeout(r, 0));
    const el = host.querySelector("bk-checkbox")!;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=label]")!.getBoundingClientRect().width).toBeGreaterThan(0);
    expect((el.shadowRoot!.querySelector("[part=label]") as HTMLElement).innerText.trim()).toBe("Featured");
    await expect.element(page.getByRole("checkbox", { name: "Featured", exact: true })).toBeInTheDocument();
  });
});

describe("pointer target", () => {
  afterEach(() => (document.body.innerHTML = ""));

  // A test tool clicks the element with the role. The native input is on top of the box, the mark and the thumb.
  it("a click on the element with the role toggles the checkbox and the switch", async () => {
    const host = await mount(`<bk-checkbox checked>Checked</bk-checkbox><bk-checkbox>Box</bk-checkbox><bk-switch>Track</bk-switch>`);
    await page.getByRole("checkbox", { name: "Checked" }).click({ timeout: 2000 });
    await page.getByRole("checkbox", { name: "Box" }).click({ timeout: 2000 });
    await page.getByRole("switch", { name: "Track" }).click({ timeout: 2000 });
    const [checked, plain] = host.querySelectorAll("bk-checkbox");
    expect(checked.checked).toBe(false);
    expect(plain.checked).toBe(true);
    expect(host.querySelector("bk-switch")!.checked).toBe(true);
  });

  it("the input under the pointer is the input of the control", async () => {
    const host = await mount(`<bk-checkbox checked>Box</bk-checkbox><bk-switch checked>Track</bk-switch>`);
    for (const el of host.querySelectorAll("bk-checkbox, bk-switch")) {
      const r = box(el, ".indicator");
      const hit = el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      expect(hit).toBe(el.shadowRoot!.querySelector("input"));
    }
  });
});

describe("whole pixels", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("the track of a switch is on the middle of the first line of its label, in whole pixels", async () => {
    const host = await mount(`<bk-switch size="sm">Option</bk-switch><bk-switch>Option</bk-switch>`);
    for (const el of host.querySelectorAll("bk-switch")) {
      const track = box(el, ".indicator");
      const text = box(el, "[part=label]");
      expect((track.top - el.getBoundingClientRect().top) % 1, el.size).toBe(0);
      expect(Math.abs((track.top + track.bottom) / 2 - (text.top + text.bottom) / 2), el.size).toBeLessThanOrEqual(0.5);
    }
  });

  it("the box of a checkbox stands on whole pixels at each size", async () => {
    const host = await mount(`<bk-checkbox size="sm">Option</bk-checkbox><bk-checkbox>Option</bk-checkbox><bk-checkbox size="lg">Option</bk-checkbox>`);
    for (const el of host.querySelectorAll("bk-checkbox")) {
      expect((box(el, ".indicator").top - el.getBoundingClientRect().top) % 1, el.size).toBe(0);
    }
  });
});

describe("a checkbox and a switch without a label", () => {
  it("are as wide as the box or the track; a label, a description and the required marker keep their text", async () => {
    await import("./bk-checkbox.js");
    for (const [tag, name] of [["bk-checkbox", "box"], ["bk-switch", "track"]]) {
      const host = document.createElement("div");
      host.innerHTML = `<${tag} aria-label="On"></${tag}><${tag} label="On"></${tag}><${tag} aria-label="On" description="More"></${tag}><${tag} aria-label="On" required></${tag}>`;
      document.body.append(host);
      const els = [...host.children] as (HTMLElement & { updateComplete: Promise<boolean> })[];
      await Promise.all(els.map((el) => el.updateComplete));
      const rest = els.map((el) => el.getBoundingClientRect().width - el.shadowRoot!.querySelector(`[part=${name}]`)!.getBoundingClientRect().width);
      expect(rest[0], tag).toBe(0);
      for (const width of rest.slice(1)) expect(width, tag).toBeGreaterThan(8);
      host.remove();
    }
  });
});
