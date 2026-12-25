import { afterEach, describe, expect, it } from "vitest";
import "./bk-testimonial.js";
import "./bk-page-section.js";
import "./bk-avatar.js";
import type { BkTestimonial } from "./bk-testimonial.js";
import { settled } from "../test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

async function mount(markup: string) {
  document.body.innerHTML = markup;
  await settled();
  return document.querySelector("bk-testimonial") as BkTestimonial;
}
const part = (el: BkTestimonial, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`);

describe("bk-testimonial", () => {
  it("writes a figure with a blockquote and a figcaption", async () => {
    const el = await mount(`<bk-testimonial name="Alex Rivera" byline="Staff engineer, Mossgate" cite="https://example.com/review">Great.</bk-testimonial>`);
    const figure = part(el, "base")!;
    expect(figure.localName).toBe("figure");
    const quote = part(el, "quote")!;
    expect(quote.localName).toBe("blockquote");
    expect(quote.getAttribute("cite")).toBe("https://example.com/review");
    expect(part(el, "person")!.localName).toBe("figcaption");
    expect(part(el, "name")!.textContent).toBe("Alex Rivera");
    expect(part(el, "byline")!.textContent).toBe("Staff engineer, Mossgate");
    expect(part(el, "mark")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("hides the row of the person without a name, a byline, an avatar or a logo", async () => {
    const el = await mount(`<bk-testimonial>Great.</bk-testimonial>`);
    expect(part(el, "person")!.hidden).toBe(true);
    expect(getComputedStyle(part(el, "person")!).display).toBe("none");
  });

  it("the quote grows with the size", async () => {
    document.body.innerHTML = ["sm", "md", "lg"].map((s) => `<bk-testimonial size="${s}" name="A">Quote</bk-testimonial>`).join("");
    await settled();
    const sizes = [...document.querySelectorAll("bk-testimonial")].map((el) => parseFloat(getComputedStyle(el.shadowRoot!.querySelector("blockquote")!).fontSize));
    expect(sizes[0]).toBeLessThan(sizes[1]);
    expect(sizes[1]).toBeLessThan(sizes[2]);
  });

  it("centres the avatar, the quote and the mark in a centred bk-page-section", async () => {
    document.body.innerHTML = `<bk-page-section align="center"><bk-testimonial size="lg" name="Alex Rivera" byline="Staff engineer, Mossgate">
      The preview for every pull request ended our staging queue.
      <bk-avatar slot="avatar" name="Alex Rivera" decorative></bk-avatar>
    </bk-testimonial></bk-page-section>`;
    await settled();
    const el = document.querySelector("bk-testimonial") as BkTestimonial;
    const centre = (r: DOMRect) => r.left + r.width / 2;
    const quote = centre(part(el, "quote")!.getBoundingClientRect());
    const host = el.getBoundingClientRect();
    expect(Math.abs(quote - centre(host))).toBeLessThanOrEqual(1);
    expect(Math.abs(centre(part(el, "mark")!.getBoundingClientRect()) - quote)).toBeLessThanOrEqual(1);
    expect(Math.abs(centre(part(el, "person")!.getBoundingClientRect()) - quote)).toBeLessThanOrEqual(1);
    const avatar = document.querySelector("bk-avatar")!.getBoundingClientRect();
    expect(avatar.left).toBeGreaterThan(host.left + 40);
  });

  it("in a centred band, the name and the byline start at one edge beside an avatar or a logo", async () => {
    const lines = async (extra: string) => {
      const el = await mount(`<bk-page-section align="center"><bk-testimonial name="Alex Rivera" byline="Staff engineer, Mossgate">
        Great.${extra}</bk-testimonial></bk-page-section>`);
      return ["name", "byline"].map((name) => {
        const range = document.createRange();
        range.selectNodeContents(part(el, name)!);
        return range.getBoundingClientRect();
      });
    };
    for (const extra of [`<bk-avatar slot="avatar" name="Alex Rivera" decorative></bk-avatar>`, `<svg slot="logo" viewBox="0 0 40 20"></svg>`]) {
      const [name, byline] = await lines(extra);
      expect(name.width).toBeLessThan(byline.width - 20);
      expect(Math.abs(name.left - byline.left)).toBeLessThanOrEqual(1);
    }
    // Without a neighbour, the two lines stay centred.
    const [name, byline] = await lines("");
    expect(Math.abs(name.left + name.width / 2 - (byline.left + byline.width / 2))).toBeLessThanOrEqual(1);
  });

  it("the ink of the quote mark starts on the edge of the content and keeps the gap to the quote", async () => {
    document.body.innerHTML = ["sm", "md", "lg"].map((s) => `<bk-testimonial size="${s}" name="A">Quote</bk-testimonial>`).join("");
    await settled();
    for (const el of document.querySelectorAll<BkTestimonial>("bk-testimonial")) {
      const host = el.getBoundingClientRect();
      const mark = part(el, "mark")!.getBoundingClientRect();
      const quote = part(el, "quote")!.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(part(el, "base")!).rowGap);
      // The glyph leaves a sixth of its box empty at the start and a quarter above and below.
      expect(mark.left + mark.width / 6).toBeCloseTo(host.left, 0);
      expect(mark.top + mark.height / 4).toBeCloseTo(host.top, 0);
      expect(quote.top - (mark.bottom - mark.height / 4)).toBeCloseTo(gap, 0);
      expect(mark.left).toBe(Math.round(mark.left));
    }
  });

  it("lg writes the quote in the heading register", async () => {
    document.body.innerHTML = `<bk-testimonial size="lg" name="A" style="--bk-text-heading: rgb(1, 2, 3); --bk-tracking-heading: -1px">Quote</bk-testimonial>`;
    await settled();
    const quote = getComputedStyle(part(document.querySelector<BkTestimonial>("bk-testimonial")!, "quote")!);
    expect(quote.color).toBe("rgb(1, 2, 3)");
    expect(quote.letterSpacing).toBe("-1px");
  });
});
