import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../test-utils.js";
import "./bk-carousel.js";
import type { BkCarousel } from "./bk-carousel.js";

const slides = (n: number) => Array.from({ length: n }, (_, k) => `<bk-carousel-item><p>Slide ${k + 1}</p></bk-carousel-item>`).join("");
async function mount(attrs = "", n = 3) {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = `<bk-carousel label="Tips" ${attrs}>${slides(n)}</bk-carousel>`;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-carousel") as BkCarousel;
}
const root = (el: BkCarousel) => el.shadowRoot!;
const dots = (el: BkCarousel) => [...root(el).querySelectorAll<HTMLElement>(".dot")];
const btn = (el: BkCarousel, part: string) => root(el).querySelector<HTMLElement>(`bk-button[part=${part}]`)!;
const names = (el: BkCarousel) => [...el.children].map((c) => (c as unknown as { internals: ElementInternals }).internals.ariaLabel);

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-carousel", () => {
  it("is a named carousel region with slides named 'Slide n of m'", async () => {
    const el = await mount();
    const region = root(el).querySelector("section")!;
    expect(region.getAttribute("aria-roledescription")).toBe("carousel");
    expect(region.getAttribute("aria-label")).toBe("Tips");
    expect(names(el)).toEqual(["Slide 1 of 3", "Slide 2 of 3", "Slide 3 of 3"]);
  });

  it("shows dots as a tab list with one selected tab", async () => {
    const el = await mount();
    expect(root(el).querySelector(".dots")!.getAttribute("role")).toBe("tablist");
    expect(dots(el).map((d) => d.getAttribute("aria-selected"))).toEqual(["true", "false", "false"]);
    expect(dots(el)[1].getAttribute("aria-label")).toBe("Go to slide 2");
  });

  it("moves with next and previous, and fires change", async () => {
    const el = await mount();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    expect(btn(el, "previous").hasAttribute("disabled")).toBe(true);
    btn(el, "next").click();
    await el.updateComplete;
    expect(el.index).toBe(1);
    expect(changes).toBe(1);
    el.goTo(2);
    await el.updateComplete;
    expect(btn(el, "next").hasAttribute("disabled")).toBe(true);
  });

  it("wraps with loop", async () => {
    const el = await mount("loop");
    el.previous();
    await el.updateComplete;
    expect(el.index).toBe(2);
    el.next();
    await el.updateComplete;
    expect(el.index).toBe(0);
    expect(btn(el, "previous").hasAttribute("disabled")).toBe(false);
  });

  it("moves between dots with the arrow keys", async () => {
    const el = await mount();
    dots(el)[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.index).toBe(1);
    await userEvent.keyboard("{End}");
    await el.updateComplete;
    expect(el.index).toBe(2);
    expect(dots(el)[2].getAttribute("tabindex")).toBe("0");
  });

  it("follows the scroll position", async () => {
    const el = await mount();
    const track = root(el).querySelector<HTMLElement>(".track")!;
    track.scrollTo({ left: track.clientWidth + 16, behavior: "instant" });
    await frames(6);
    await el.updateComplete;
    expect(el.index).toBe(1);
  });

  it("starts at `index`", async () => {
    const el = await mount("index=2");
    await frames(4);
    expect(el.index).toBe(2);
    expect(root(el).querySelector<HTMLElement>(".track")!.scrollLeft).toBeGreaterThan(0);
    expect(dots(el)[2].getAttribute("aria-selected")).toBe("true");
  });

  it("shows the pause button only with autoplay and toggles it", async () => {
    const plain = await mount();
    expect(btn(plain, "pause")).toBeNull();
    document.body.innerHTML = "";
    const el = await mount("autoplay interval=60000");
    const pause = btn(el, "pause");
    const before = pause.getAttribute("label");
    expect(before === "Pause automatic slide show" || before === "Start automatic slide show").toBe(true);
    pause.click();
    await el.updateComplete;
    expect(btn(el, "pause").getAttribute("label")).not.toBe(before);
  });

  it("advances on its own and waits while the pointer is over it", async () => {
    const el = await mount("autoplay interval=150");
    // The test pointer may rest over the carousel.
    el.dispatchEvent(new PointerEvent("pointerleave"));
    await el.updateComplete;
    if (!el.playing) {
      btn(el, "pause").click();
      await el.updateComplete;
    }
    await new Promise((r) => setTimeout(r, 230));
    expect(el.index).toBeGreaterThan(0);
    el.dispatchEvent(new PointerEvent("pointerenter"));
    await el.updateComplete;
    expect(el.playing).toBe(false);
  });
});

describe("bk-carousel accessibility", () => {
  it("makes the other slides inert, links dots to slides and announces the new slide", async () => {
    const el = await mount();
    const items = [...el.children] as HTMLElement[];
    expect(items.map((i) => i.inert)).toEqual([false, true, true]);
    expect(dots(el)[1].ariaControlsElements).toEqual([items[1]]);
    el.next();
    await el.updateComplete;
    expect(items.map((i) => i.inert)).toEqual([true, false, true]);
    await vi.waitFor(() => expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("Slide 2 of 3"));
  });

  it("puts the pause button before the track in the tab order", async () => {
    const el = await mount("autoplay");
    const pause = btn(el, "pause");
    const track = root(el).querySelector(".track")!;
    expect(pause.compareDocumentPosition(track) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
