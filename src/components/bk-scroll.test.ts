import { afterEach, describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";
import "./bk-listbox.js";
import "./bk-panel.js";
import "./bk-pane.js";
import "./bk-scroll.js";
import "./bk-stack.js";
import "./bk-text.js";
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

describe("a box without overflow in a page that scrolls", () => {
  const boxes: [string, string][] = [
    ["bk-scroll", `<bk-scroll label="Text" style="max-block-size: 120px">CONTENT</bk-scroll>`],
    ["bk-listbox", `<bk-listbox aria-label="Options" style="--bk-listbox-max-height: 120px">OPTIONS</bk-listbox>`],
    ["bk-panel", `<bk-panel heading="Log" style="max-block-size: 160px">CONTENT</bk-panel>`],
    ["bk-pane", `<bk-pane style="block-size: 120px">CONTENT</bk-pane>`],
  ];
  const turn = async (at: Element) => {
    const session = cdp() as unknown as { send(method: string, params: object): Promise<unknown> };
    const r = at.getBoundingClientRect(), frame = window.frameElement?.getBoundingClientRect();
    await session.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: (frame?.left ?? 0) + r.left + 20, y: (frame?.top ?? 0) + r.bottom - 12, deltaX: 0, deltaY: 150 });
    await new Promise((done) => setTimeout(done, 250));
  };

  for (const [tag, markup] of boxes) {
    it(`${tag} leaves the wheel to the page, and contains it while it overflows`, async () => {
      for (const long of [false, true]) {
        scrollTo(0, 0);
        document.body.innerHTML = markup.replace("CONTENT", `<div style="block-size: ${long ? 900 : 20}px">Text</div>`)
          .replace("OPTIONS", Array.from({ length: long ? 30 : 2 }, (_, i) => `<option value="${i}">Option ${i}</option>`).join("")) + `<div style="block-size: 4000px"></div>`;
        await customElements.whenDefined(tag);
        await new Promise((done) => setTimeout(done, 120));
        await turn(document.body.firstElementChild!);
        if (long) expect(scrollY, "overflow").toBe(0);
        else expect(scrollY, "no overflow").toBeGreaterThan(0);
      }
    });
  }

  // The numbers of a list stand in a line that is a part of a pixel higher than the text beside them.
  const list = `<bk-stack><p>Text</p><ol>${`<li><bk-text overflow="pre">Open the page</bk-text></li>`.repeat(3)}</ol></bk-stack>`;
  for (const tag of ["bk-scroll", "bk-pane"]) {
    it(`${tag} leaves a swipe and the wheel to the page when the content overflows by one pixel`, async () => {
      document.body.innerHTML = `<div style="inline-size: 380px; font: 14px/1.6 var(--bk-font-sans, sans-serif)"><${tag}>${list}</${tag}></div><div style="block-size: 4000px"></div>`;
      const el = document.querySelector(tag)!;
      await new Promise((done) => setTimeout(done, 150));
      const box = el.shadowRoot!.querySelector(".viewport, .body")!;
      expect(box.scrollHeight - box.clientHeight, "the case").toBe(1);

      const r = el.getBoundingClientRect(), frame = window.frameElement?.getBoundingClientRect();
      const session = cdp() as unknown as { send(method: string, params: object): Promise<unknown> };
      const x = (frame?.left ?? 0) + r.left + 60, y = (frame?.top ?? 0) + r.bottom - 12;
      const touch = (type: string, touchPoints: object[]) => session.send("Input.dispatchTouchEvent", { type, touchPoints });
      await touch("touchStart", [{ x, y }]);
      for (let i = 1; i <= 8; i++) {
        await touch("touchMove", [{ x, y: y - i * 8 }]);
        await new Promise((done) => setTimeout(done, 20));
      }
      await touch("touchEnd", []);
      await new Promise((done) => setTimeout(done, 150));
      expect(scrollY, "swipe").toBeGreaterThan(20);
      expect(box.scrollTop).toBe(0);

      scrollTo(0, 0);
      await turn(el);
      expect(scrollY, "wheel").toBeGreaterThan(20);
    });

    it(`${tag} scrolls again when content of one pixel too much grows`, async () => {
      document.body.innerHTML = `<div style="block-size: 100px; display: grid"><${tag} style="block-size: 100px"><div class="x" style="block-size: 101px">Text</div></${tag}></div>`;
      await new Promise((done) => setTimeout(done, 150));
      const box = document.querySelector(tag)!.shadowRoot!.querySelector(".viewport, .body")!;
      expect(getComputedStyle(box).overflowY).toBe("hidden");
      document.querySelector<HTMLElement>(".x")!.style.blockSize = "300px";
      await new Promise((done) => setTimeout(done, 150));
      expect(getComputedStyle(box).overflowY).toBe("auto");
      expect(box.getAttribute("tabindex")).toBe("0");
    });
  }
});
