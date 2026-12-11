import { afterEach, describe, expect, it } from "vitest";
import "./bk-scroll.js";
import type { BkScroll } from "./bk-scroll.js";

const settle = () => new Promise((r) => setTimeout(r, 80));
async function mount(markup: string): Promise<BkScroll> {
  const host = document.createElement("div");
  host.style.width = "240px";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-scroll")!;
  await el.updateComplete;
  await settle();
  return el;
}
afterEach(() => (document.body.innerHTML = ""));
const viewport = (el: BkScroll) => el.shadowRoot!.querySelector<HTMLElement>(".viewport")!;
const edge = (el: BkScroll, cls: string) => el.shadowRoot!.querySelector<HTMLElement>(`.bk-edge.${cls}`)!;

const rows = Array.from({ length: 30 }, (_, i) => `<div>Row ${i}</div>`).join("");

describe("bk-scroll", () => {
  it("is a named, keyboard-focusable region while the content overflows, and not otherwise", async () => {
    const long = await mount(`<bk-scroll style="max-block-size: 100px" label="Files">${rows}</bk-scroll>`);
    expect(viewport(long).getAttribute("tabindex")).toBe("0");
    expect(viewport(long).getAttribute("role")).toBe("region");
    expect(viewport(long).getAttribute("aria-label")).toBe("Files");
    const short = await mount(`<bk-scroll style="max-block-size: 400px"><div>One row</div></bk-scroll>`);
    expect(viewport(short).hasAttribute("tabindex")).toBe(false);
    expect(viewport(short).hasAttribute("role")).toBe(false);
  });

  it("the viewport scrolls with the keyboard", async () => {
    const el = await mount(`<bk-scroll style="max-block-size: 100px" label="Files">${rows}</bk-scroll>`);
    expect(viewport(el).scrollHeight).toBeGreaterThan(viewport(el).clientHeight);
    expect(getComputedStyle(viewport(el)).overflowY).toBe("auto");
  });

  it("fades the content only at the edge that hides content (scroll-driven, no listeners)", async () => {
    if (!CSS.supports("animation-timeline", "scroll()")) return;
    const el = await mount(`<bk-scroll style="max-block-size: 100px" label="Files">${rows}</bk-scroll>`);
    const v = viewport(el);
    const fade = (name: string) => getComputedStyle(v).getPropertyValue(`--_bk-scroll-edges-${name}`);
    expect(getComputedStyle(edge(el, "b.start")).opacity).toBe("0");
    expect(Number(getComputedStyle(edge(el, "b.end")).opacity)).toBe(1);
    expect(getComputedStyle(edge(el, "b.end")).backgroundImage).toBe("none");
    expect([fade("bs"), fade("be")]).toEqual(["0px", "32px"]);
    v.scrollTop = v.scrollHeight;
    await settle();
    expect(Number(getComputedStyle(edge(el, "b.start")).opacity)).toBe(1);
    expect(getComputedStyle(edge(el, "b.end")).opacity).toBe("0");
    expect([fade("bs"), fade("be")]).toEqual(["32px", "0px"]);
    // The block axis does not fade sideways.
    expect([fade("is"), fade("ie")]).toEqual(["0px", "0px"]);
  });

  it("the edges never catch the pointer", async () => {
    const el = await mount(`<bk-scroll style="max-block-size: 100px">${rows}</bk-scroll>`);
    expect(getComputedStyle(edge(el, "b.start")).pointerEvents).toBe("none");
  });
});
