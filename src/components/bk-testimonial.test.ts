import { afterEach, describe, expect, it } from "vitest";
import "./bk-testimonial.js";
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
});
