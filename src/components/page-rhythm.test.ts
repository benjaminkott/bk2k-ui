import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { pageComposition } from "../stories/page-composition.js";
import { settled } from "../test-utils.js";

afterEach(() => { document.body.innerHTML = ""; });
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const gap = (el: Element) => getComputedStyle(el).rowGap;

async function mount(reading: boolean, width = 1280, theme = "light") {
  await page.viewport(width, 1800);
  const host = document.createElement("div");
  host.dataset.theme = theme;
  document.body.append(host);
  render(pageComposition(reading), host);
  await settled();
  return host;
}

describe("page rhythm", () => {
  for (const width of [390, 768, 1280, 1920]) for (const theme of ["light", "dark"]) {
    it(`composes page relationships at ${width}px (${theme})`, async () => {
      const host = await mount(true, width, theme);
      const hero = host.querySelector("bk-page-hero")!;
      const section = host.querySelector("bk-page-section")!;
      const grid = host.querySelector("[data-page-grid]")!;
      const media = host.querySelector("[data-page-media]")!;
      expect(gap(part(hero, "copy"))).toBe("32px");
      expect(gap(section.shadowRoot!.querySelector(".titles")!)).toBe("16px");
      expect(getComputedStyle(section.shadowRoot!.querySelector(".head")!).marginBlockEnd).toBe("48px");
      expect(gap(grid)).toBe("40px");
      expect(getComputedStyle(media).columnGap).toBe("64px");
      expect(gap(host.querySelector("bk-card bk-stack")!)).toBe("16px");
      expect(gap(host.querySelector("bk-lines")!)).toBe("4px");
      expect(getComputedStyle(host.querySelector("[data-page-fields]")!).columnGap).toBe("16px");
      expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
      const heroInner = part(hero, "inner").getBoundingClientRect();
      const sectionInner = section.shadowRoot!.querySelector(".inner")!.getBoundingClientRect();
      expect(heroInner.left).toBeCloseTo(sectionInner.left, 0);
      expect(heroInner.right).toBeCloseTo(sectionInner.right, 0);
    });
  }

  it("keeps ordinary defaults and local role overrides without the page knob", async () => {
    const host = await mount(false);
    expect(gap(part(host.querySelector("bk-page-hero")!, "copy"))).toBe("20px");
    const section = host.querySelector("bk-page-section")!;
    expect(gap(section.shadowRoot!.querySelector(".titles")!)).toBe("4px");
    const scope = host.firstElementChild as HTMLElement;
    scope.style.setProperty("--bk-space-components", "29px");
    expect(gap(host.querySelector("[data-page-grid]")!)).toBe("29px");
    scope.style.setProperty("--bk-page-space", "calc(4px * 5)");
    expect(gap(host.querySelector("[data-page-grid]")!)).toBe("50px");
    section.style.setProperty("--bk-page-section-gap", "37px");
    expect(getComputedStyle(section.shadowRoot!.querySelector(".head")!).marginBlockEnd).toBe("37px");
    scope.style.setProperty("--bk-page-space", "12px");
    expect(gap(part(host.querySelector("bk-page-hero")!, "copy"))).toBe("24px");
    expect(getComputedStyle(section.shadowRoot!.querySelector(".head")!).marginBlockEnd).toBe("37px");
  });
});
