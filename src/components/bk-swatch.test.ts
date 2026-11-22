import { afterEach, describe, expect, it } from "vitest";
import "./bk-swatch.js";
import type { BkSwatch } from "./bk-swatch.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as T & { updateComplete: Promise<unknown> };
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-swatch", () => {
  it("draws the variants: stripes, empty, dashed ring", async () => {
    document.body.innerHTML = `<bk-swatch color="rgb(255, 0, 0)" variant="hatched"></bk-swatch><bk-swatch variant="outline" color="red"></bk-swatch><bk-swatch variant="dashed"></bk-swatch>`;
    const [h, o, d] = [...document.querySelectorAll("bk-swatch")];
    await Promise.all([h, o, d].map((x) => (x as unknown as { updateComplete: Promise<unknown> }).updateComplete));
    const box = (x: Element) => getComputedStyle(x.shadowRoot!.querySelector(".swatch")!);
    expect(box(h).backgroundImage).toContain("repeating-linear-gradient");
    expect(box(o).backgroundImage).toBe("none");
    expect(box(d).borderTopStyle).toBe("dashed");
  });

  it("is an image named by label, decorative without", async () => {
    const named = await mount<BkSwatch>(`<bk-swatch color="red" label="Red"></bk-swatch>`);
    const i = (named as unknown as { internals: ElementInternals }).internals;
    expect(i.role).toBe("img");
    expect(i.ariaLabel).toBe("Red");
    const plain = await mount<BkSwatch>(`<bk-swatch color="red"></bk-swatch>`);
    expect((plain as unknown as { internals: ElementInternals }).internals.ariaHidden).toBe("true");
  });

  it("paints one colour or two halves", async () => {
    const el = await mount<BkSwatch>(`<bk-swatch color="rgb(255, 0, 0)" color2="rgb(0, 0, 255)"></bk-swatch>`);
    const bg = getComputedStyle(el.shadowRoot!.querySelector(".swatch")!).backgroundImage;
    expect(bg).toContain("rgb(255, 0, 0)");
    expect(bg).toContain("rgb(0, 0, 255)");
  });

  it("sizes follow size", async () => {
    const sm = await mount<BkSwatch>(`<bk-swatch size="sm" color="red"></bk-swatch>`);
    const lg = await mount<BkSwatch>(`<bk-swatch size="lg" color="red"></bk-swatch>`);
    expect(lg.getBoundingClientRect().width).toBeGreaterThan(sm.getBoundingClientRect().width);
  });
});
