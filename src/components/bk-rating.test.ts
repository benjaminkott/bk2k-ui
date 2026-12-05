import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../test-utils.js";
import "./bk-rating.js";
import type { BkRating } from "./bk-rating.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-rating") as BkRating;
}
const stars = (el: BkRating) => el.shadowRoot!.querySelector<HTMLElement>("[part=stars]")!;
const fills = (el: BkRating) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".filled")].map((f) => Number(f.style.getPropertyValue("--_bk-stars-fill")));

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-rating", () => {
  it("is one image named with the value in words", async () => {
    const el = await mount(`<bk-rating value="4.8"></bk-rating>`);
    expect(stars(el).getAttribute("role")).toBe("img");
    expect(stars(el).getAttribute("aria-label")).toBe("Rated 4.8 out of 5");
    expect(el.shadowRoot!.querySelectorAll("[part=star]")).toHaveLength(5);
    expect(el.shadowRoot!.querySelector("[tabindex]")).toBeNull();
  });

  it("fills the stars to the exact value and keeps the value inside 0 and max", async () => {
    const el = await mount(`<bk-rating value="3.25" max="4"></bk-rating>`);
    expect(fills(el)).toEqual([1, 1, 1, 0.25]);
    el.value = 9;
    await el.updateComplete;
    expect(fills(el)).toEqual([1, 1, 1, 1]);
    expect(stars(el).getAttribute("aria-label")).toBe("Rated 4 out of 4");
    el.value = -1;
    await el.updateComplete;
    expect(fills(el)).toEqual([0, 0, 0, 0]);
  });

  it("label replaces the name; the German catalog and the locale format the number", async () => {
    const el = await mount(`<bk-rating value="4.5" label="Average of the reviews: 4.5 stars"></bk-rating><div lang="de"><bk-rating id="de" value="4.5"></bk-rating></div>`);
    expect(stars(el).getAttribute("aria-label")).toBe("Average of the reviews: 4.5 stars");
    const de = document.querySelector<BkRating>("#de")!;
    await settled(de);
    expect(stars(de).getAttribute("aria-label")).toBe("Bewertet mit 4,5 von 5");
  });

  it("the size sets the stars on whole pixels, side by side in one line", async () => {
    const el = await mount(`<bk-rating value="2" size="sm"></bk-rating>`);
    const boxes = [...el.shadowRoot!.querySelectorAll("[part=star]")].map((s) => s.getBoundingClientRect());
    const top = boxes[0].top;
    for (const b of boxes) {
      expect(b.top).toBe(top);
      expect(b.width).toBe(Math.round(b.width));
      expect(b.left).toBe(Math.round(b.left));
    }
  });
});
