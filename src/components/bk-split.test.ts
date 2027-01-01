import { afterEach, describe, expect, it } from "vitest";
import { loadHandleMenu } from "../internal/handle-menu.js";
import "./bk-split.js";
import "./bk-input-text.js";
import "./bk-pane.js";
import type { BkSplit, SplitEventDetail } from "./bk-split.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

const SCALE = "--bk-width-xs:100px;--bk-width-sm:200px;--bk-width-md:250px;--bk-width-lg:300px;--bk-breakpoint-md:600px;--bk-breakpoint-lg:800px";

async function mount(markup: string, width = 1000, height = 400): Promise<BkSplit> {
  const host = document.createElement("div");
  // The test sets the steps of the scales to round numbers.
  host.style.cssText = `width:${width}px;height:${height}px;${SCALE}`;
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-split")!;
  await el.updateComplete;
  await frame(); // ResizeObserver measured
  return el;
}
const dividers = (el: BkSplit) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=separator]")];
const widths = (el: BkSplit) => [...el.children].map((c) => Math.round(c.getBoundingClientRect().width));
const rounded = (list: number[]) => list.map((x) => Math.round(x * 100));

async function key(el: BkSplit, target: Element, k: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
  await el.updateComplete;
}
function pointer(target: EventTarget, type: string, x: number, y = 100) {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, button: 0, bubbles: true, composed: true, cancelable: true }));
}
/** Drags divider i from its centre to clientX `to` (the split starts at x = left of its box). */
async function drag(el: BkSplit, i: number, to: number, { release = true } = {}) {
  const d = dividers(el)[i];
  const box = d.getBoundingClientRect();
  pointer(d, "pointerdown", box.left + box.width / 2);
  pointer(d, "pointermove", to);
  await frame();
  if (release) pointer(d, "pointerup", to);
  await el.updateComplete;
  return d;
}

const three = (attrs = "", a = "", b = "", c = "") =>
  `<bk-split ${attrs}><div ${a}>A</div><div ${b}>B</div><div ${c}>C</div></bk-split>`;

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

describe("bk-split", () => {
  it("renders a separator between every pair of panes with ARIA values", async () => {
    const el = await mount(three(`sizes="20 30 50"`));
    const ds = dividers(el);
    expect(ds).toHaveLength(2);
    expect(ds[0].getAttribute("aria-orientation")).toBe("vertical");
    expect(ds[0].tabIndex).toBe(0);
    expect(ds[0].getAttribute("aria-label")).toBe("Resize pane 1");
    expect(ds[1].getAttribute("aria-label")).toBe("Resize pane 2");
    expect(ds.map((d) => d.getAttribute("aria-valuenow"))).toEqual(["20", "30"]);
    expect(ds[0].getAttribute("aria-valuemin")).toBe("0");
    expect(ds[0].getAttribute("aria-valuemax")).toBe("50");
    // 1000px minus two 1px divider tracks
    const [a, b, c] = widths(el);
    expect(a).toBeCloseTo(200, -1);
    expect(b).toBeCloseTo(300, -1);
    expect(c).toBeCloseTo(500, -1);
    expect(rounded(el.sizes)).toEqual([20, 30, 50]);
  });

  it("parses fr and percent sizes, and defaults to equal sizes", async () => {
    const el = await mount(three(`sizes="1fr 1fr 2fr"`));
    expect(dividers(el).map((d) => d.getAttribute("aria-valuenow"))).toEqual(["25", "25"]);
    const plain = await mount(three());
    expect(dividers(plain).map((d) => d.getAttribute("aria-valuenow"))).toEqual(["33", "33"]);
  });

  it("vertical orientation splits the height", async () => {
    const el = await mount(`<bk-split orientation="vertical" sizes="25 75" style="height:100%"><div>A</div><div>B</div></bk-split>`, 400, 401);
    expect(dividers(el)[0].getAttribute("aria-orientation")).toBe("horizontal");
    const [a, b] = [...el.children].map((c) => Math.round(c.getBoundingClientRect().height));
    expect(a).toBe(100);
    expect(b).toBe(300);
  });

  it("dragging a divider resizes only the neighbouring pair and fires resize, then change", async () => {
    const el = await mount(three(`sizes="20 30 50"`));
    const left = el.getBoundingClientRect().left;
    const resizes: number[][] = [];
    const changes: number[][] = [];
    el.addEventListener("resize", (e) => resizes.push((e as unknown as CustomEvent<SplitEventDetail>).detail.sizes));
    el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitEventDetail>).detail.sizes));
    const d = dividers(el)[0];
    const box = d.getBoundingClientRect();
    pointer(d, "pointerdown", box.left + box.width / 2);
    expect(el.hasAttribute("resizing")).toBe(true);
    pointer(d, "pointermove", left + 300);
    pointer(d, "pointermove", left + 400); // same frame: only the last one counts
    await frame();
    expect(resizes).toHaveLength(1);
    expect(changes).toHaveLength(0);
    pointer(d, "pointerup", left + 400);
    await el.updateComplete;
    expect(el.hasAttribute("resizing")).toBe(false);
    expect(changes).toHaveLength(1);
    expect(rounded(changes[0])).toEqual([40, 10, 50]);
    expect(rounded(el.sizes)).toEqual([40, 10, 50]);
    expect(widths(el)[2]).toBeCloseTo(500, -1);
    expect(d.getAttribute("aria-valuenow")).toBe("40");
  });

  it("clamps a drag at the minimum of either neighbour (px and %)", async () => {
    const el = await mount(three(`sizes="30 30 40" style="--bk-width-sm:150px"`, `data-min="sm"`, `data-min="20%"`));
    const left = el.getBoundingClientRect().left;
    await drag(el, 0, left + 20);
    expect(widths(el)[0]).toBeCloseTo(150, -1);
    await drag(el, 0, left + 590);
    // pair is 60%, B keeps 20% → A max 40%
    expect(rounded(el.sizes)).toEqual([40, 20, 40]);
    expect(dividers(el)[0].getAttribute("aria-valuemax")).toBe("40");
  });

  it("Escape during a drag restores the sizes and fires no change", async () => {
    const el = await mount(three(`sizes="20 30 50"`));
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await drag(el, 0, el.getBoundingClientRect().left + 400, { release: false });
    expect(rounded((el as unknown as { fr: number[] }).fr)).toEqual([40, 10, 50]);
    await key(el, window.document.body, "Escape");
    expect(el.hasAttribute("resizing")).toBe(false);
    expect(dividers(el)[0].getAttribute("aria-valuenow")).toBe("20");
    expect(changes).toBe(0);
  });

  it("keyboard: arrows move by 1%, Shift by 10%, Home/End to min/max", async () => {
    const el = await mount(three(`sizes="30 30 40"`, `data-min="10%"`, `data-min="10%"`));
    const d = dividers(el)[0];
    const changes: number[][] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitEventDetail>).detail.sizes));
    d.focus();
    await key(el, d, "ArrowRight");
    expect(d.getAttribute("aria-valuenow")).toBe("31");
    await key(el, d, "ArrowLeft", { shiftKey: true });
    expect(d.getAttribute("aria-valuenow")).toBe("21");
    await key(el, d, "Home");
    expect(d.getAttribute("aria-valuenow")).toBe("10");
    await key(el, d, "End");
    expect(d.getAttribute("aria-valuenow")).toBe("50");
    await key(el, d, "ArrowUp"); // wrong axis for a side-by-side split
    expect(d.getAttribute("aria-valuenow")).toBe("50");
    expect(changes).toHaveLength(4);
    expect(rounded(changes[3])).toEqual([50, 10, 40]);
  });

  it("collapsible panes snap to 0 on drag, become inert, and restore by Enter or double-click", async () => {
    const el = await mount(`<bk-split sizes="25 75"><nav data-collapsible data-min="sm">Nav</nav><main>Main</main></bk-split>`);
    const nav = el.children[0] as HTMLElement;
    const left = el.getBoundingClientRect().left;
    await drag(el, 0, left + 120); // above half the min: clamps to the min
    expect(widths(el)[0]).toBeCloseTo(200, -1);
    await drag(el, 0, left + 60); // below half the min: collapses
    expect(el.sizes[0]).toBe(0);
    expect(nav.inert).toBe(true);
    const d = dividers(el)[0];
    await key(el, d, "Enter");
    expect(nav.inert).toBe(false);
    expect(el.sizes[0] * 998).toBeCloseTo(200, -1); // the size before collapsing (animating there)
    await key(el, d, "Enter");
    expect(el.sizes[0]).toBe(0);
    d.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    await el.updateComplete;
    expect(el.sizes[0]).toBeGreaterThan(0);
  });

  it("keyboard collapses at the minimum and expands from 0", async () => {
    const el = await mount(`<bk-split sizes="20 80"><nav data-collapsible data-min="20%">Nav</nav><main>Main</main></bk-split>`);
    const d = dividers(el)[0];
    await key(el, d, "ArrowLeft");
    expect(el.sizes[0]).toBe(0);
    await key(el, d, "ArrowRight");
    expect(rounded(el.sizes)).toEqual([20, 80]);
  });

  it("double-click resets all panes to the authored sizes", async () => {
    const el = await mount(three(`sizes="20 30 50"`));
    await drag(el, 1, el.getBoundingClientRect().left + 800);
    expect(rounded(el.sizes)).toEqual([20, 60, 20]);
    dividers(el)[0].dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    await el.updateComplete;
    expect(rounded(el.sizes)).toEqual([20, 30, 50]);
  });

  it("persist-key saves to localStorage and restores on the next mount", async () => {
    const el = await mount(three(`sizes="20 30 50" persist-key="t1"`));
    await key(el, dividers(el)[0], "ArrowRight", { shiftKey: true });
    expect(JSON.parse(localStorage.getItem("bk:split:t1")!).map((x: number) => Math.round(x * 100))).toEqual([30, 20, 50]);
    document.body.innerHTML = "";
    const again = await mount(three(`sizes="20 30 50" persist-key="t1"`));
    expect(rounded(again.sizes.length ? again.sizes : [])).toEqual([30, 20, 50]);
    expect(dividers(again)[0].getAttribute("aria-valuenow")).toBe("30");
    // stored sizes for another pane count are ignored
    document.body.innerHTML = "";
    const two = await mount(`<bk-split persist-key="t1"><div>A</div><div>B</div></bk-split>`);
    expect(dividers(two)[0].getAttribute("aria-valuenow")).toBe("50");
  });

  it("stacks the panes without dividers below stack-below", async () => {
    const el = await mount(three(`stack-below="md"`), 500);
    expect(el.hasAttribute("stacked")).toBe(true);
    expect(getComputedStyle(dividers(el)[0]).display).toBe("none");
    expect(widths(el)).toEqual([500, 500, 500]);
    (el.parentElement as HTMLElement).style.width = "800px";
    await frame();
    expect(el.hasAttribute("stacked")).toBe(false);
    expect(getComputedStyle(dividers(el)[0]).display).not.toBe("none");
  });

  it("picks up panes added later", async () => {
    const el = await mount(`<bk-split><div>A</div><div>B</div></bk-split>`);
    el.append(Object.assign(document.createElement("div"), { textContent: "C" }));
    await settle();
    await el.updateComplete;
    expect(dividers(el)).toHaveLength(2);
    expect(el.children[2].assignedSlot).not.toBeNull();
  });

  it("uses resize-label and restyles through tokens", async () => {
    const el = await mount(`<bk-split resize-label="Breite {index}" style="--bk-split-divider-color: rgb(1, 2, 3); --bk-split-gap: 12px">
      <div>A</div><div>B</div></bk-split>`);
    const d = dividers(el)[0];
    expect(d.getAttribute("aria-label")).toBe("Breite 1");
    expect(getComputedStyle(d, "::after").backgroundColor).toBe("rgb(1, 2, 3)");
    expect(d.getBoundingClientRect().width).toBe(12);
  });
});

describe("bk-split toggle()", () => {
  it("closes and opens a collapsible side pane from a button, and leaves other panes alone", async () => {
    const el = await mount(`<bk-split sizes="70 30"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`);
    const [main, side] = [...el.children];
    const changes: number[][] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitEventDetail>).detail.sizes));
    expect(el.toggle(side, true)).toBe(true); // already open: nothing happens
    expect(changes).toHaveLength(0);
    expect(el.toggle(side)).toBe(false);
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect((side as HTMLElement).inert).toBe(true);
    expect(rounded(el.sizes)).toEqual([100, 0]);
    expect(el.toggle(side, false)).toBe(false);
    expect(el.toggle(side)).toBe(true);
    await frame();
    expect(rounded(el.sizes)).toEqual([70, 30]);
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    expect(changes).toHaveLength(2);
    expect(el.toggle(main)).toBe(true); // not collapsible
  });

  it("opens a pane that starts closed at its minimum", async () => {
    const el = await mount(`<bk-split sizes="1 0"><main>Main</main><aside data-collapsible data-min="md">Details</aside></bk-split>`);
    const side = el.children[1];
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(el.toggle(side)).toBe(true);
    await frame();
    await new Promise((r) => setTimeout(r, 400)); // animation
    expect(Math.round(side.getBoundingClientRect().width)).toBeGreaterThanOrEqual(249);
  });
});

describe("bk-split with a closed first pane", () => {
  const widths = (el: BkSplit) => [...el.children].map((c) => Math.round(c.getBoundingClientRect().width));
  it("gives its room to the next pane when it opens only through toggle()", async () => {
    const el = await mount(`<bk-split sizes="30 70"><aside data-collapsible="toggle">Side</aside><main>Main</main></bk-split>`, 1000);
    el.toggle(el.children[0] as HTMLElement, false);
    await settle();
    await expect.poll(() => widths(el)).toEqual([0, 999]);
    expect(dividers(el)[0].checkVisibility({ visibilityProperty: true })).toBe(false);
  });

  it("floats at the start, and the panes after it keep the width", async () => {
    const el = await mount(`<bk-split sizes="25 50 25" float-below="lg"><aside data-collapsible>Side</aside><main>Main</main><aside data-collapsible>Details</aside></bk-split>`, 600);
    await frame();
    expect(widths(el)).toEqual([0, 600, 0]);
    el.toggle(el.children[0] as HTMLElement, true);
    await frame();
    expect(widths(el)[0]).toBeGreaterThan(200);
    expect(widths(el)[1]).toBe(600);
  });
});

describe("bk-split float-below", () => {
  it("lets a collapsible end pane float over its neighbour while narrow, closed until opened", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`, 600);
    const [main, side] = [...el.children] as HTMLElement[];
    await frame();
    expect(el.floating).toBe(true);
    expect(side.dataset.floating).toBe("end");
    expect(Math.round(main.getBoundingClientRect().width)).toBe(600); // main keeps the whole width
    expect(dividers(el)[0].hidden).toBe(true);
    // The hidden divider does not make the page wider.
    expect(el.scrollWidth).toBe(el.clientWidth);
    // Nobody opened it: it starts closed.
    expect(getComputedStyle(side).display).toBe("none");
    expect(el.toggle(side)).toBe(true);
    await frame();
    expect(getComputedStyle(side).display).not.toBe("none");
    expect(getComputedStyle(side).position).toBe("absolute");
    expect(el.toggle(side)).toBe(false);
    await frame();
    expect(getComputedStyle(side).display).toBe("none");
    // Wide: a column again, and closed, because the user closed it.
    (el.parentElement as HTMLElement).style.width = "1000px";
    await frame();
    await frame();
    expect(el.floating).toBe(false);
    expect(side.hasAttribute("data-floating")).toBe(false);
    expect(getComputedStyle(side).position).not.toBe("absolute");
    expect(dividers(el)[0].hidden).toBe(false);
    expect(side.hasAttribute("data-collapsed")).toBe(true);
  });

  it("opens an untouched pane again when the split gets wide", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`, 1000);
    const side = el.children[1] as HTMLElement;
    let resized = 0;
    el.addEventListener("resize", () => resized++);
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    (el.parentElement as HTMLElement).style.width = "600px";
    await frame();
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    (el.parentElement as HTMLElement).style.width = "1000px";
    await frame();
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    expect(rounded(el.sizes)).toEqual([70, 30]);
    expect(resized).toBe(2);
  });

  it("keeps a closed pane closed in a wide split after toggle(pane, false), until release()", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`, 600);
    const side = el.children[1] as HTMLElement;
    let changes = 0;
    el.addEventListener("change", () => changes++);
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(el.toggle(side, false)).toBe(false); // already closed: only the choice is new
    (el.parentElement as HTMLElement).style.width = "1000px";
    await frame();
    await frame();
    expect(el.floating).toBe(false);
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    el.release(side);
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    expect(changes).toBe(0);
  });

  it("keeps an open pane open in a narrow split after toggle(pane, true), until release()", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`, 1000);
    const side = el.children[1] as HTMLElement;
    let changes = 0;
    el.addEventListener("change", () => changes++);
    expect(el.toggle(side, true)).toBe(true); // already open: only the choice is new
    expect(rounded(el.sizes)).toEqual([70, 30]);
    (el.parentElement as HTMLElement).style.width = "600px";
    await frame();
    await frame();
    expect(el.floating).toBe(true);
    expect(side.hasAttribute("data-collapsed")).toBe(false);
    el.release(side);
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(changes).toBe(0);
  });

  it("does not register toggle() while the split is stacked", async () => {
    const el = await mount(`<bk-split sizes="70 30" stack-below="md" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Details</aside></bk-split>`, 500);
    const side = el.children[1] as HTMLElement;
    expect(el.toggle(side, true)).toBe(true);
    (el.parentElement as HTMLElement).style.width = "700px";
    await frame();
    await frame();
    expect(el.floating).toBe(true);
    expect(side.hasAttribute("data-collapsed")).toBe(true);
  });

  it("starts a pane that comes while the split floats closed, also with stored sizes", async () => {
    localStorage.setItem("bk:split:late-side", JSON.stringify([0.6, 0.4]));
    const el = await mount(`<bk-split sizes="3 1" float-below="lg" persist-key="late-side"><main>Main</main></bk-split>`, 600);
    await frame();
    const side = document.createElement("aside");
    side.dataset.collapsible = "toggle";
    side.textContent = "Details";
    el.append(side);
    await el.updateComplete;
    await frame();
    expect(el.floating).toBe(true);
    expect(side.dataset.floating).toBe("end");
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(getComputedStyle(side).display).toBe("none");
    expect(el.toggle(side)).toBe(true);
    localStorage.removeItem("bk:split:late-side");
  });

  it("hides a closed floating pane also when the app gives it a display of its own", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm" style="display:flex">Details</aside></bk-split>`, 600);
    const side = el.children[1] as HTMLElement;
    await frame();
    expect(side.hasAttribute("data-collapsed")).toBe(true);
    expect(getComputedStyle(side).display).toBe("none");
    el.toggle(side);
    await frame();
    expect(getComputedStyle(side).display).toBe("flex");
  });

  it("does not float a pane that is not collapsible or not at an end", async () => {
    const el = await mount(`<bk-split float-below="lg"><nav>Nav</nav><main data-collapsible>Main</main><aside>Side</aside></bk-split>`, 600);
    expect(el.floating).toBe(true);
    expect([...el.children].some((c) => c.hasAttribute("data-floating"))).toBe(false);
  });
});

describe("bk-split orientation auto", () => {
  const markup = `<bk-split orientation="auto" sizes="60 40" style="block-size: 100%; --bk-width-xs: 120px; --bk-width-md: 400px; --bk-width-lg: 480px; --bk-width-xl: 640px">
    <main data-min-inline="xl" data-min-block="md">Conversation</main>
    <section data-min-inline="lg" data-min-block="xs">Terminal</section></bk-split>`;

  it("puts the second pane beside the first in a wide box and under it in a tall one", async () => {
    const wide = await mount(markup, 1600, 800);
    expect(wide.axis).toBe("horizontal");
    expect(wide.hasAttribute("axis")).toBe(false);
    const [a, b] = [...wide.children].map((c) => c.getBoundingClientRect());
    expect(b.left).toBeGreaterThanOrEqual(a.right - 1);
    expect(dividers(wide)[0].getAttribute("aria-orientation")).toBe("vertical");
    document.body.innerHTML = "";
    const tall = await mount(markup, 900, 900);
    expect(tall.axis).toBe("vertical"); // 900 - 640 < 480: no room beside
    const [c, d] = [...tall.children].map((x) => x.getBoundingClientRect());
    expect(d.top).toBeGreaterThanOrEqual(c.bottom - 1);
  });

  it("follows the size of its box", async () => {
    const el = await mount(markup, 1600, 800);
    expect(el.axis).toBe("horizontal");
    // Same width, much taller: the area under the conversation is larger now.
    (el.parentElement as HTMLElement).style.height = "2400px";
    await frame();
    await frame();
    expect(el.axis).toBe("vertical");
  });

  it("keeps a fixed orientation as it is", async () => {
    const el = await mount(`<bk-split orientation="vertical"><div>A</div><div>B</div></bk-split>`, 1600, 400);
    expect(el.axis).toBe("vertical");
    expect(el.getAttribute("axis")).toBe("vertical");
  });
});

describe("bk-split snap points", () => {
  it("snaps a dragged divider to half and half and to its start, but not with Alt", async () => {
    const el = await mount(`<bk-split sizes="30 70"><div>A</div><div>B</div></bk-split>`, 1000);
    const left = el.getBoundingClientRect().left;
    await drag(el, 0, left + 508); // 8px past the middle
    expect(rounded(el.sizes)).toEqual([50, 50]);
    await drag(el, 0, left + 306); // near the start (30 %)
    expect(rounded(el.sizes)).toEqual([30, 70]);
    await drag(el, 0, left + 420); // far from both: stays where it is dropped
    expect(rounded(el.sizes)).toEqual([42, 58]);
    // Alt: placed freely.
    const d = dividers(el)[0];
    const box = d.getBoundingClientRect();
    const alt = (type: string, x: number) => d.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 100, pointerId: 7, button: 0, altKey: true, bubbles: true, composed: true, cancelable: true }));
    alt("pointerdown", box.left + box.width / 2);
    alt("pointermove", left + 508);
    await frame();
    alt("pointerup", left + 508);
    await el.updateComplete;
    expect(rounded(el.sizes)).toEqual([51, 49]);
  });
});

describe("bk-split data-keep-size and data-max", () => {
  const side = (attrs = "") => `<bk-split sizes="3 1" ${attrs}><main data-min="sm">Main</main><aside data-collapsible data-keep-size data-min="xs">Side</aside></bk-split>`;
  const resize = async (el: BkSplit, width: number) => {
    (el.parentElement as HTMLElement).style.width = `${width}px`;
    await frame();
    await frame();
  };

  it("a pane with data-keep-size keeps its px while the split resizes; the other pane takes the change", async () => {
    const el = await mount(side(), 1000);
    const before = widths(el)[1];
    await resize(el, 1400);
    expect(Math.abs(widths(el)[1] - before)).toBeLessThanOrEqual(1);
    await resize(el, 800);
    expect(Math.abs(widths(el)[1] - before)).toBeLessThanOrEqual(1);
  });

  it("with persist-key the kept pane comes back at its px in a split of another width", async () => {
    const el = await mount(side(`persist-key="keep"`), 1000);
    await drag(el, 0, el.getBoundingClientRect().left + 640);
    const px = widths(el)[1];
    document.body.innerHTML = "";
    const again = await mount(side(`persist-key="keep"`), 1400);
    await frame();
    expect(Math.abs(widths(again)[1] - px)).toBeLessThanOrEqual(2);
  });

  it("data-size is the px a kept pane starts at", async () => {
    const el = await mount(`<bk-split sizes="3 1"><main>Main</main><aside data-keep-size data-size="lg">Side</aside></bk-split>`, 1000);
    await frame();
    expect(Math.abs(widths(el)[1] - 300)).toBeLessThanOrEqual(1);
  });

  it("a pane added later gets the authored sizes and its data-size", async () => {
    const el = await mount(`<bk-split sizes="3 1"><main>Main</main></bk-split>`, 1000);
    el.insertAdjacentHTML("beforeend", `<aside data-keep-size data-size="lg">Side</aside>`);
    await el.updateComplete;
    await frame();
    expect(Math.abs(widths(el)[1] - 300)).toBeLessThanOrEqual(2);
    document.body.innerHTML = "";
    const plain = await mount(`<bk-split sizes="3 1"><main>Main</main></bk-split>`, 1000);
    plain.insertAdjacentHTML("beforeend", `<aside>Side</aside>`);
    await plain.updateComplete;
    await frame();
    expect(rounded(plain.sizes)).toEqual([75, 25]);
  });

  it("data-max limits a drag and the sizes", async () => {
    const el = await mount(`<bk-split sizes="1 1"><main>Main</main><aside data-max="lg">Side</aside></bk-split>`, 1000);
    expect(widths(el)[1]).toBeLessThanOrEqual(301);
    await drag(el, 0, el.getBoundingClientRect().left + 200);
    expect(widths(el)[1]).toBeLessThanOrEqual(301);
  });
});

describe("bk-split data-collapsible=toggle", () => {
  it("a closed pane that opens only through toggle() leaves no divider", async () => {
    const el = await mount(`<bk-split sizes="3 1"><main>Main</main><aside data-collapsible="toggle" data-min="xs">Side</aside></bk-split>`, 1000);
    const pane = el.children[1] as HTMLElement;
    expect(dividers(el)[0].hidden).toBe(false);
    el.toggle(pane);
    await el.updateComplete;
    await frame();
    expect(dividers(el)[0].hidden).toBe(true);
    el.toggle(pane);
    await el.updateComplete;
    expect(dividers(el)[0].hidden).toBe(false);
  });
});

describe("bk-split floating dismiss and release()", () => {
  const floating = `<bk-split sizes="70 30" float-below="lg"><main><button>In main</button></main><aside data-collapsible data-min="sm"><button>In side</button></aside></bk-split>`;

  it("Escape closes an open floating pane and gives the focus back to its opener", async () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    const el = await mount(floating, 600);
    const pane = el.children[1] as HTMLElement;
    opener.focus();
    el.toggle(pane, true);
    await frame();
    pane.querySelector("button")!.focus();
    await key(el, pane.querySelector("button")!, "Escape");
    await frame();
    expect(pane.hasAttribute("data-collapsed")).toBe(true);
    expect(document.activeElement).toBe(opener);
  });

  it("a press in the rest of the split closes it; a press inside does not", async () => {
    const el = await mount(floating, 600);
    const [main, pane] = [...el.children] as HTMLElement[];
    el.toggle(pane, true);
    await frame();
    pointer(pane.querySelector("button")!, "pointerdown", 500);
    expect(pane.hasAttribute("data-collapsed")).toBe(false);
    pointer(main.querySelector("button")!, "pointerdown", 100);
    await frame();
    expect(pane.hasAttribute("data-collapsed")).toBe(true);
  });

  it("release() lets a toggled pane follow the width again, without a change event", async () => {
    const el = await mount(`<bk-split sizes="70 30" float-below="lg"><main>Main</main><aside data-collapsible data-min="sm">Side</aside></bk-split>`, 1000);
    const pane = el.children[1] as HTMLElement;
    el.toggle(pane, false);
    await frame();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.release(pane);
    await frame();
    expect(pane.hasAttribute("data-collapsed")).toBe(false);
    expect(changes).toBe(0);
  });

  it("each divider controls the pane before it", async () => {
    const el = await mount(three());
    const ds = dividers(el);
    expect(ds[0].ariaControlsElements).toEqual([el.children[0]]);
    expect(ds[1].ariaControlsElements).toEqual([el.children[1]]);
  });

  describe("menu (no dragging)", () => {
    const menuOf = (el: BkSplit) => el.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<unknown>; open: boolean; items: (HTMLElement & { value: string })[] }>("bk-menu-context")!;
    const click = (d: HTMLElement, detail = 1) => d.dispatchEvent(new MouseEvent("click", { detail, clientX: 10, clientY: 100, bubbles: true, composed: true }));
    const open = async (el: BkSplit, i = 0) => {
      const d = dividers(el)[i];
      pointer(d, "pointerdown", 10);
      pointer(d, "pointerup", 10);
      click(d);
      await loadHandleMenu();
      await settle();
      await menuOf(el).updateComplete;
      await frame();
    };

    it("a click without movement opens the menu; 75 % sets the size and fires change", async () => {
      const el = await mount(`<bk-split ><div>A</div><div>B</div></bk-split>`);
      const changes: number[][] = [];
      el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitEventDetail>).detail.sizes));
      await open(el);
      expect(menuOf(el).open).toBe(true);
      expect(menuOf(el).items.map((i) => i.value)).toEqual(["share-0.25", "share-0.5", "share-0.75", "reset"]);
      expect(menuOf(el).items.map((i) => i.getAttribute("icon"))).toEqual(["dock-to-right", "splitscreen-landscape", "dock-to-left", "restart-alt"]);
      expect(menuOf(el).items[1].hasAttribute("disabled")).toBe(true); // already 50 %
      menuOf(el).items[2].click();
      await settle();
      expect(rounded(changes[0])).toEqual([75, 25]);
    });

    it("a click that ended a drag does not open the menu", async () => {
      const el = await mount(`<bk-split><div>A</div><div>B</div></bk-split>`);
      const d = dividers(el)[0];
      pointer(d, "pointerdown", 10);
      pointer(d, "pointermove", 200);
      pointer(d, "pointerup", 200);
      d.dispatchEvent(new MouseEvent("click", { detail: 1, clientX: 200, clientY: 100, bubbles: true, composed: true }));
      await settle();
      expect(menuOf(el)).toBeNull();
    });

    it("offers Collapse for a collapsible pane and Reset size", async () => {
      const el = await mount(`<bk-split sizes="30 70"><div data-collapsible>A</div><div>B</div></bk-split>`);
      await open(el);
      expect(menuOf(el).items.map((i) => i.value)).toContain("collapse");
      menuOf(el).items.find((i) => i.value === "collapse")!.click();
      await settle();
      expect(el.children[0].hasAttribute("data-collapsed")).toBe(true);
    });
  });
});

describe("bk-split show (one pane at a time)", () => {
  const markup = `<bk-split stack-below="md" show="detail"><div id="list">List<button>Open</button></div><div id="detail"><h2>Detail</h2></div></bk-split>`;

  it("a stacked split shows only the named pane and a back button above the detail", async () => {
    const el = await mount(markup, 400);
    expect(el.stacked).toBe(true);
    const list = el.querySelector<HTMLElement>("#list")!;
    const detail = el.querySelector<HTMLElement>("#detail")!;
    expect(list.hasAttribute("data-unshown")).toBe(true);
    expect(list.inert).toBe(true);
    expect(detail.hasAttribute("data-unshown")).toBe(false);
    expect(getComputedStyle(list).display).toBe("none");
    const back = el.shadowRoot!.querySelector<HTMLElement>("bk-button[part=back]")!;
    expect(back.getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it("the icon of the back button is in line with the content of the pane", async () => {
    const el = await mount(markup, 400);
    el.style.setProperty("--bk-split-back-padding-inline", "24px");
    const icon = el.shadowRoot!.querySelector("bk-button[part=back]")!.shadowRoot!.querySelector("bk-icon")!;
    expect(icon.getBoundingClientRect().left - el.getBoundingClientRect().left).toBeCloseTo(24, 0);
  });

  it("the back button shows the list, fires change with show and moves focus to the list", async () => {
    const el = await mount(markup, 400);
    let shown: string | undefined;
    el.addEventListener("change", (e) => { shown = (e as CustomEvent<SplitEventDetail>).detail.show; });
    el.shadowRoot!.querySelector<HTMLElement>("bk-button[part=back]")!.click();
    await el.updateComplete;
    await settle();
    expect(el.show).toBe("list");
    expect(shown).toBe("list");
    expect(el.querySelector("#detail")!.hasAttribute("data-unshown")).toBe(true);
    expect(el.querySelector("#list")!.hasAttribute("data-unshown")).toBe(false);
    expect(el.contains(document.activeElement)).toBe(true);
  });

  it("moves the focus to a field whose `autofocus` the app set as a property, and leaves the field in the tab order", async () => {
    const el = await mount(markup.replace("<h2>Detail</h2>", `<bk-input-text label="Name"></bk-input-text>`).replace(`show="detail"`, `show="list"`), 400);
    const field = el.querySelector("bk-input-text")!;
    field.autofocus = true;
    el.show = "detail";
    await el.updateComplete;
    await settle();
    expect(document.activeElement).toBe(field);
    expect(field.hasAttribute("tabindex")).toBe(false);
  });

  it("moves the focus to the heading of the pane without an autofocus element", async () => {
    const el = await mount(markup.replace(`show="detail"`, `show="list"`), 400);
    el.show = "detail";
    await el.updateComplete;
    await settle();
    expect(document.activeElement).toBe(el.querySelector("h2"));
  });

  it("wide, both panes show and show changes nothing", async () => {
    const el = await mount(markup, 1000);
    expect(el.stacked).toBe(false);
    expect(el.querySelector("#list")!.hasAttribute("data-unshown")).toBe(false);
    expect(el.querySelector("#detail")!.hasAttribute("data-unshown")).toBe(false);
  });

  it("in a split with a fixed height, the shown pane fills the rest under the back button and scrolls inside", async () => {
    const tall = `<bk-split stack-below="md" show="detail" style="height:300px">
      <div id="list"><div style="height:900px">List</div></div><div id="detail"><div style="height:900px">Detail</div></div></bk-split>`;
    const el = await mount(tall, 400);
    const detail = el.querySelector<HTMLElement>("#detail")!;
    const row = el.shadowRoot!.querySelector<HTMLElement>(".back")!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    expect(Math.round(detail.getBoundingClientRect().bottom)).toBe(Math.round(box.bottom));
    expect(detail.getBoundingClientRect().top).toBeGreaterThan(row.bottom - 1);
    expect(detail.scrollHeight).toBeGreaterThan(detail.clientHeight);
    el.show = "list";
    await el.updateComplete;
    const list = el.querySelector<HTMLElement>("#list")!.getBoundingClientRect();
    expect(Math.round(list.top)).toBe(Math.round(box.top));
    expect(Math.round(list.bottom)).toBe(Math.round(box.bottom));
  });

  it("in a split without a fixed height, the shown pane takes the height of its content", async () => {
    const el = await mount(`<bk-split stack-below="md" show="list"><div id="list"><div style="height:120px">List</div></div><div id="detail">Detail</div></bk-split>`, 400);
    expect(Math.round(el.querySelector("#list")!.getBoundingClientRect().height)).toBe(120);
    expect(Math.round(el.getBoundingClientRect().height)).toBe(120);
  });

  it("the divider lies over a sticky header at the edge of a pane", async () => {
    const el = await mount(`<bk-split><div>List</div><bk-pane><h2 slot="header">Detail</h2><p>Content</p></bk-pane></bk-split>`, 300);
    const header = el.querySelector("bk-pane")!.shadowRoot!.querySelector(".region.top")!.getBoundingClientRect();
    const divider = dividers(el)[0], box = divider.getBoundingClientRect();
    // The grab area is wider than the line: it reaches over the header.
    expect(el.shadowRoot!.elementFromPoint(box.right + 2, header.top + 5)).toBe(divider);
  });
});
