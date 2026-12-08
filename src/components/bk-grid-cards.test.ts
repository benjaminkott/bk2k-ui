import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { settled } from "../test-utils.js";
import "./bk-grid.js";
import "./bk-card.js";
import "./bk-button.js";

afterEach(() => { document.body.innerHTML = ""; });
const box = (el: Element) => el.getBoundingClientRect();
const region = (el: Element, name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`)!;
async function mount(width: number, theme = "light") {
  await page.viewport(width, 1200);
  document.body.innerHTML = `<div data-theme="${theme}"><bk-grid>
    ${["Draft", "Review the changes with the entire project team before publishing", "Publish", "Archive"].map((heading, i) => `<bk-card heading="${heading}" ${i === 1 ? 'description="Read every proposed change and leave a comment."' : ""}>
      <div>${i === 0 ? "Short content." : "Read the document and check the changes. ".repeat(i + 1)}</div>
      <bk-button slot="footer">${i === 1 ? "Review all changes" : "Continue"}</bk-button>
    </bk-card>`).join("")}</bk-grid></div>`;
  await settled();
  return document.querySelector("bk-grid")!;
}

describe("card row composition", () => {
  for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) {
    it(`aligns regions per row and preserves content at ${width}px (${theme})`, async () => {
      const grid = await mount(width, theme);
      const cards = [...grid.children];
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth + 1);
        const header = region(card, "header");
        const body = region(card, "body");
        const footer = region(card, "footer");
        const content = card.querySelector("div")!;
        expect(box(content).bottom).toBeLessThanOrEqual(box(body).bottom + 1);
        expect(box(body).top).toBeGreaterThanOrEqual(box(header).bottom);
        expect(box(footer).top).toBeGreaterThanOrEqual(box(body).bottom);
        expect(box(footer).bottom).toBeLessThanOrEqual(box(card).bottom);
        for (const other of cards.slice(0, i)) {
          if (Math.abs(box(other).top - box(card).top) < 1) {
            expect(box(body).top).toBeCloseTo(box(region(other, "body")).top, 0);
            expect(box(region(card, "heading")).top).toBeCloseTo(box(region(other, "heading")).top, 0);
            expect(box(footer).top).toBeCloseTo(box(region(other, "footer")).top, 0);
            expect(box(card).bottom).toBeCloseTo(box(other).bottom, 0);
          }
        }
      }
      if (width === 390) {
        expect(grid.matches(":state(card-rows)")).toBe(false);
        expect(box(cards[0]).height).toBeLessThan(box(cards[1]).height);
      } else expect(grid.matches(":state(card-rows)")).toBe(true);
    });
  }

  it("returns to natural layout when a region disappears and restores shared rows", async () => {
    const grid = await mount(1280);
    const footer = grid.querySelector<HTMLElement>('[slot="footer"]')!;
    footer.hidden = true;
    await settled();
    expect(grid.matches(":state(card-rows)")).toBe(false);
    footer.hidden = false;
    await settled();
    expect(grid.matches(":state(card-rows)")).toBe(true);
    grid.align = "start";
    await settled();
    expect(grid.matches(":state(card-rows)")).toBe(false);
  });

  it("recalculates rows on resize and does not pass its layout into nested content", async () => {
    const grid = await mount(1280);
    const body = grid.querySelector("bk-card > div")!;
    body.innerHTML = "<bk-card heading='Nested content'>Details</bk-card>";
    await settled();
    const nested = body.querySelector("bk-card")!;
    expect(getComputedStyle(nested.shadowRoot!.querySelector(".card")!).display).toBe("flex");
    await page.viewport(390, 1200);
    await expect.poll(() => grid.matches(":state(card-rows)")).toBe(false);
    await page.viewport(1280, 1200);
    await expect.poll(() => grid.matches(":state(card-rows)")).toBe(true);
  });

  for (const attribute of ['padding="none"', 'data-span="2"']) {
    it(`preserves ordinary layout with ${attribute}`, async () => {
      const grid = await mount(1280);
      const [name, value] = attribute.replaceAll('"', "").split("=");
      grid.firstElementChild!.setAttribute(name, value);
      await settled();
      expect(grid.matches(":state(card-rows)")).toBe(false);
    });
  }
});
