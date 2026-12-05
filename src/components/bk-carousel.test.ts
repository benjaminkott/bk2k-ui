import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { frames, settled } from "../test-utils.js";
import "./bk-carousel.js";
import "./bk-carousel-controls.js";
import "./bk-page-section.js";
import type { BkCarousel } from "./bk-carousel.js";
import type { BkCarouselControls } from "./bk-carousel-controls.js";

const slides = (n: number) => Array.from({ length: n }, (_, k) => `<bk-carousel-item><p>Slide ${k + 1}</p></bk-carousel-item>`).join("");
async function mount(attrs = "", n = 3) {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = `<bk-carousel label="Tips" ${attrs}>${slides(n)}</bk-carousel>`;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-carousel") as BkCarousel;
}
const states = (el: Element) => (el as unknown as { internals: ElementInternals }).internals.states;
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

  it("pans with a mouse drag and goes to the next slide", async () => {
    const el = await mount();
    const track = root(el).querySelector<HTMLElement>(".track")!;
    const changes: number[] = [];
    el.addEventListener("change", () => changes.push(el.index));
    const at = (type: string, x: number) => track.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", pointerId: 1, button: 0, clientX: x, bubbles: true, composed: true }));
    at("pointerdown", 300);
    at("pointermove", 250);
    at("pointermove", 200);
    expect(track.classList.contains("dragging")).toBe(true);
    expect(track.scrollLeft).toBeGreaterThan(0);
    at("pointerup", 200);
    expect(track.classList.contains("dragging")).toBe(false);
    expect(el.index).toBe(1);
    expect(changes).toEqual([1]);
    // The click after the pan does not reach the slide.
    const clicked = vi.fn();
    el.querySelector("p")!.addEventListener("click", clicked);
    track.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(clicked).not.toHaveBeenCalled();
  });

  it("goes back to the slide after a short mouse drag, and a click without movement stays a click", async () => {
    const el = await mount();
    const track = root(el).querySelector<HTMLElement>(".track")!;
    const at = (type: string, x: number) => track.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", pointerId: 1, button: 0, clientX: x, bubbles: true, composed: true }));
    at("pointerdown", 300);
    at("pointermove", 290);
    at("pointerup", 290);
    expect(el.index).toBe(0);
    at("pointerdown", 300);
    at("pointerup", 302);
    expect(track.classList.contains("dragging")).toBe(false);
  });

  it("gives the shadows of the slides room inside the track without a change of the layout", async () => {
    const el = await mount();
    const track = root(el).querySelector<HTMLElement>(".track")!;
    const slide = el.querySelector("bk-carousel-item")!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    expect(parseFloat(getComputedStyle(track).paddingBlockEnd)).toBeGreaterThan(0);
    expect(Math.round(slide.left)).toBe(Math.round(box.left));
    expect(Math.round(slide.width)).toBe(Math.round(box.width));
    expect(Math.round(slide.top)).toBe(Math.round(box.top));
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

describe("bk-carousel with several slides in view", () => {
  // 400px wide, a gap of 16px: slides of 120px put three side by side.
  const several = (n: number, attrs = "") => mount(`style="--bk-carousel-item-size: 120px; --bk-carousel-gap: 16px" ${attrs}`, n);
  const until = async (check: () => boolean) => {
    for (let k = 0; k < 120 && !check(); k++) await frames(1);
    expect(check()).toBe(true);
  };

  it("counts the stops: a dot for each first visible slide, up to the one that shows the last slide", async () => {
    const el = await several(8);
    expect(dots(el)).toHaveLength(6);
    const inert = [...el.children].map((c) => (c as HTMLElement).inert);
    expect(inert).toEqual([false, false, false, true, true, true, true, true]);
  });

  it("stops at the last stop and says which slides are in view", async () => {
    const el = await several(8);
    el.goTo(10);
    await until(() => el.index === 5);
    await el.updateComplete;
    expect(btn(el, "next").hasAttribute("disabled")).toBe(true);
    expect([...el.children].map((c) => (c as HTMLElement).inert).slice(-3)).toEqual([false, false, false]);
    expect((el as unknown as { position(i: number): string }).position(5)).toBe("Slides 6 to 8 of 8");
  });

  it("with loop the next stop after the last is the first", async () => {
    const el = await several(5, "loop");
    expect(dots(el)).toHaveLength(3);
    el.goTo(2);
    await until(() => el.index === 2);
    el.next();
    await until(() => el.index === 0);
  });

  it("shows no controls when all slides fit", async () => {
    const el = await several(3);
    expect(root(el).querySelector("[part=controls]")).toBeNull();
    expect([...el.children].every((c) => !(c as HTMLElement).inert)).toBe(true);
  });
});

describe("bk-carousel-controls", () => {
  async function section(lang = "") {
    const host = document.createElement("div");
    host.style.width = "400px";
    if (lang) host.lang = lang;
    host.innerHTML = `<bk-page-section heading="Resources">
      <bk-carousel-controls slot="actions" for="res"></bk-carousel-controls>
      <bk-carousel id="res" label="Resources">${slides(3)}</bk-carousel>
    </bk-page-section>`;
    document.body.append(host);
    await settled(host);
    const el = host.querySelector("bk-carousel") as BkCarousel;
    const controls = host.querySelector("bk-carousel-controls") as BkCarouselControls;
    await controls.updateComplete;
    return { el, controls };
  }
  const part = (c: BkCarouselControls, name: string) => c.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<boolean> }>(`bk-button[part=${name}]`)!;
  const inner = (b: HTMLElement) => b.shadowRoot!.querySelector("button")!;

  it("takes the place of the own controls of the carousel, in the actions of a section", async () => {
    const { el, controls } = await section();
    expect(root(el).querySelector(".controls")).toBeNull();
    expect(states(controls).has("linked")).toBe(true);
    expect(controls.assignedSlot?.name).toBe("actions");
    expect(part(controls, "previous")).not.toBeNull();
  });

  it("names the buttons and points them to the carousel", async () => {
    const { el, controls } = await section();
    const prev = part(controls, "previous");
    const next = part(controls, "next");
    await prev.updateComplete;
    expect(inner(prev).getAttribute("aria-label")).toBe("Previous slide");
    expect(inner(next).getAttribute("aria-label")).toBe("Next slide");
    expect(inner(next).ariaControlsElements).toEqual([el]);
  });

  it("scrolls the carousel and disables a button at its end", async () => {
    const { el, controls } = await section();
    expect(part(controls, "previous").hasAttribute("disabled")).toBe(true);
    expect(part(controls, "next").hasAttribute("disabled")).toBe(false);
    inner(part(controls, "next")).click();
    await el.updateComplete;
    await controls.updateComplete;
    expect(el.index).toBe(1);
    expect(part(controls, "previous").hasAttribute("disabled")).toBe(false);
    inner(part(controls, "next")).click();
    await el.updateComplete;
    await controls.updateComplete;
    expect(el.index).toBe(2);
    expect(part(controls, "next").hasAttribute("disabled")).toBe(true);
    inner(part(controls, "previous")).click();
    await el.updateComplete;
    expect(el.index).toBe(1);
  });

  it("speaks German in a German page", async () => {
    const { controls } = await section("de");
    const prev = part(controls, "previous");
    await prev.updateComplete;
    expect(inner(prev).getAttribute("aria-label")).toBe("Vorherige Folie");
  });

  it("hides without a carousel, and the carousel shows its own controls again", async () => {
    const { el, controls } = await section();
    controls.remove();
    await el.updateComplete;
    expect(root(el).querySelector(".controls")).not.toBeNull();
    const lone = document.createElement("bk-carousel-controls");
    lone.setAttribute("for", "missing");
    document.body.append(lone);
    await lone.updateComplete;
    expect(states(lone).has("linked")).toBe(false);
    expect(getComputedStyle(lone).display).toBe("none");
  });
});
