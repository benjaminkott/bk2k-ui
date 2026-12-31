import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { anchorPopover, computePosition, deepActiveElement, parsePlacement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-popover.js";
import "./bk-card.js";
import "./bk-surface.js";
import type { BkPopover } from "./bk-popover.js";
import { frames } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkPopover> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.querySelector("bk-popover")!;
}
async function frame(p: BkPopover) {
  await p.updateComplete;
  await frames(2);
}

const markup = `<bk-popover label="Filters">
  <bk-button slot="trigger" icon="filter">Filters</bk-button>
  <p>Narrow the list down.</p>
  <input id="first" aria-label="Search">
  <button id="apply">Apply</button>
</bk-popover>`;

const triggerButton = (p: BkPopover) => p.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
const panel = (p: BkPopover) => p.shadowRoot!.querySelector<HTMLElement>("[popover]")!;

// Anchored placement is under test here; the sheet below --bk-sheet-below has its own tests.
document.documentElement.style.setProperty("--bk-sheet-below", "0px");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-popover", () => {
  it("opens from the trigger, focuses the first field and wires aria state", async () => {
    const p = await mount(markup);
    let opens = 0;
    p.addEventListener("open", () => opens++);
    expect(triggerButton(p).getAttribute("aria-haspopup")).toBe("dialog");
    expect(triggerButton(p).getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(p.querySelector("bk-button")!);
    await frame(p);
    expect(p.open).toBe(true);
    expect(p.hasAttribute("open")).toBe(true);
    expect(panel(p).matches(":popover-open")).toBe(true);
    expect(panel(p).getAttribute("role")).toBe("dialog");
    expect(panel(p).getAttribute("aria-label")).toBe("Filters");
    expect(triggerButton(p).getAttribute("aria-expanded")).toBe("true");
    expect(deepActiveElement()?.id).toBe("first");
    expect(opens).toBe(1);
  });

  it("the trigger controls the content: aria-controls points at the light-DOM content", async () => {
    const p = await mount(markup);
    const controls = (triggerButton(p) as HTMLElement & { ariaControlsElements: Element[] | null }).ariaControlsElements;
    expect(controls).not.toBeNull();
    expect(controls!.every((el) => p.contains(el) && el !== p.querySelector("bk-button"))).toBe(true);
    expect(controls).toContain(p.querySelector("#first"));
  });

  it("[autofocus] wins over the first focusable", async () => {
    const p = await mount(markup.replace(`id="apply"`, `id="apply" autofocus`));
    p.show();
    await frame(p);
    expect(deepActiveElement()?.id).toBe("apply");
  });

  it("finds a field whose `autofocus` the app set as a property (React 19)", async () => {
    const p = await mount(markup.replace(`<button id="apply">Apply</button>`, `<bk-input-text label="Name"></bk-input-text>`));
    const field = p.querySelector("bk-input-text")!;
    field.autofocus = true;
    p.show();
    await frame(p);
    expect(document.activeElement).toBe(field);
  });

  it("Esc calls preventDefault and lets the key bubble: the handler of an app sees defaultPrevented", async () => {
    const p = await mount(markup);
    const seen: boolean[] = [];
    const log = (e: KeyboardEvent) => { if (e.key === "Escape") seen.push(e.defaultPrevented); };
    document.addEventListener("keydown", log);
    try {
      triggerButton(p).focus();
      await userEvent.keyboard("{Enter}");
      await frame(p);
      await userEvent.keyboard("{Escape}");
      await frame(p);
      expect(p.open).toBe(false);
      // Nothing open: the key is the app's.
      await userEvent.keyboard("{Escape}");
      expect(seen).toEqual([true, false]);
    } finally {
      document.removeEventListener("keydown", log);
    }
  });

  it("Esc closes and returns focus to the trigger", async () => {
    const p = await mount(markup);
    let closes = 0;
    p.addEventListener("close", () => closes++);
    triggerButton(p).focus();
    await userEvent.keyboard("{Enter}");
    await frame(p);
    expect(deepActiveElement()?.id).toBe("first");
    await userEvent.keyboard("{Escape}");
    await frame(p);
    expect(p.open).toBe(false);
    expect(deepActiveElement()).toBe(triggerButton(p));
    expect(triggerButton(p).getAttribute("aria-expanded")).toBe("false");
    expect(closes).toBe(1);
  });

  it("show(), hide() and toggle() drive the open state", async () => {
    const p = await mount(markup);
    p.toggle();
    await frame(p);
    expect(panel(p).matches(":popover-open")).toBe(true);
    p.hide();
    await frame(p);
    expect(panel(p).matches(":popover-open")).toBe(false);
    p.toggle(true);
    await frame(p);
    expect(p.open).toBe(true);
  });

  it("the open attribute opens it on load", async () => {
    const p = await mount(markup.replace("<bk-popover ", "<bk-popover open "));
    expect(panel(p).matches(":popover-open")).toBe(true);
  });

  it("closes on outside click without stealing focus back", async () => {
    const p = await mount(markup + `<button id="outside">elsewhere</button>`);
    p.show();
    await frame(p);
    await userEvent.click(document.getElementById("outside")!);
    await frame(p);
    expect(p.open).toBe(false);
    expect(deepActiveElement()?.id).toBe("outside");
  });

  it("a second trigger click closes instead of reopening", async () => {
    const p = await mount(markup);
    await userEvent.click(p.querySelector("bk-button")!);
    await frame(p);
    await userEvent.click(p.querySelector("bk-button")!);
    await frame(p);
    expect(p.open).toBe(false);
  });

  it("is named by the trigger without a label", async () => {
    const p = await mount(markup.replace(` label="Filters"`, ""));
    p.show();
    await frame(p);
    expect(panel(p).hasAttribute("aria-label")).toBe(false);
    expect(panel(p).ariaLabelledByElements?.[0]).toBe(p.querySelector("bk-button"));
  });

  it("placement top puts the panel above the trigger", async () => {
    const p = await mount(`<div style="padding-top:300px; padding-left:500px">${markup.replace("<bk-popover ", `<bk-popover placement="top-end" `)}</div>`);
    p.show();
    await frame(p);
    panel(p).getAnimations().forEach((a) => a.finish());
    const t = p.querySelector("bk-button")!.getBoundingClientRect();
    const r = panel(p).getBoundingClientRect();
    expect(Math.abs(r.bottom - (t.top - 4))).toBeLessThan(2);
    expect(Math.abs(r.right - t.right)).toBeLessThan(2);
  });
});

describe("anchorPopover (JS fallback)", () => {
  it("the sides start and end follow the writing direction, left and right do not", () => {
    expect(parsePlacement("end")).toEqual({ side: "right", align: "center" });
    expect(parsePlacement("end", true)).toEqual({ side: "left", align: "center" });
    expect(parsePlacement("start-end")).toEqual({ side: "left", align: "end" });
    expect(parsePlacement("start-end", true)).toEqual({ side: "right", align: "end" });
    expect(parsePlacement("right", true)).toEqual({ side: "right", align: "center" });
    expect(parsePlacement("bottom-start", true)).toEqual({ side: "bottom", align: "start" });
  });

  it("a popover at the end side stands on the left of its anchor in a right-to-left page", async () => {
    const host = document.createElement("div");
    host.dir = "rtl";
    host.innerHTML = `<button style="margin: 100px 120px">Anchor</button><div popover="manual" style="width:80px;height:20px">Tip</div>`;
    document.body.append(host);
    const [button, tip] = [host.querySelector("button")!, host.querySelector<HTMLElement>("[popover]")!];
    tip.showPopover();
    const stop = anchorPopover(tip, button, { placement: "end", offset: 4 });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(tip.dataset.side).toBe("left");
    expect(tip.getBoundingClientRect().right).toBeLessThanOrEqual(button.getBoundingClientRect().left);
    stop();
    host.remove();
  });

  const viewport = { width: 800, height: 600 };
  const rect = (left: number, top: number, width = 100, height = 30) => ({ left, top, width, height, right: left + width, bottom: top + height });

  it("places below and aligned to the start", () => {
    expect(computePosition(rect(100, 100), { width: 200, height: 150 }, { side: "bottom", align: "start", offset: 4, viewport }))
      .toEqual({ x: 100, y: 134, side: "bottom" });
  });

  it("flips to the other side when there is no room", () => {
    const pos = computePosition(rect(100, 520), { width: 200, height: 150 }, { side: "bottom", align: "start", offset: 4, viewport });
    expect(pos.side).toBe("top");
    expect(pos.y).toBe(520 - 4 - 150);
  });

  it("shifts into the viewport and mirrors start/end in RTL", () => {
    expect(computePosition(rect(750, 100, 40), { width: 200, height: 50 }, { side: "bottom", align: "start", offset: 4, viewport }).x).toBe(800 - 200 - 8);
    expect(computePosition(rect(300, 100), { width: 200, height: 50 }, { side: "bottom", align: "start", offset: 4, viewport, rtl: true }).x).toBe(200);
  });

  it("positions a real popover and follows scroll until cleaned up", async () => {
    document.body.innerHTML = `<div style="height:2000px"><button id="a" style="margin:100px">anchor</button><div id="p" popover="manual">pop</div></div>`;
    const a = document.getElementById("a")!;
    const p = document.getElementById("p")!;
    p.showPopover();
    const stop = anchorPopover(p, a, { placement: "bottom-start", offset: 8, strategy: "js" });
    const ar = a.getBoundingClientRect();
    expect(parseFloat(p.style.top)).toBe(Math.round(ar.bottom + 8));
    expect(parseFloat(p.style.left)).toBe(Math.round(ar.left));
    window.scrollTo(0, 50);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(parseFloat(p.style.top)).toBe(Math.round(a.getBoundingClientRect().bottom + 8));
    stop();
    window.scrollTo(0, 0);
    p.hidePopover();
  });

  it("reads the gap from the popup offset token (--bk-popover-offset), default --bk-space-1", async () => {
    const p = await mount(markup);
    const panel = p.shadowRoot!.querySelector<HTMLElement>("[popover]")!;
    const space1 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bk-space-1")) || 4;
    const gap = async () => { await p.updateComplete; await new Promise((r) => setTimeout(r, 300)); return Math.round(panel.getBoundingClientRect().top - p.querySelector("bk-button")!.getBoundingClientRect().bottom); };
    p.show();
    expect(await gap()).toBe(space1);
    p.style.setProperty("--bk-popover-offset", "10px");
    expect(await gap()).toBe(10);
    p.parentElement!.remove();
  });
});

describe("bk-popover for", () => {
  it("anchors to an element by id and opens on its click", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<button id="coach-target">Target</button><bk-popover for="coach-target" label="Tip">Tip text</bk-popover>`;
    document.body.append(host);
    const pop = host.querySelector("bk-popover")!;
    await pop.updateComplete;
    const target = host.querySelector<HTMLButtonElement>("#coach-target")!;
    target.click();
    await frame(pop);
    const panel = pop.shadowRoot!.querySelector<HTMLElement>(".panel")!;
    expect(panel.matches(":popover-open")).toBe(true);
    expect(target.getAttribute("aria-expanded")).toBe("true");
    const t = target.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    expect(p.top).toBeGreaterThanOrEqual(t.bottom - 1);
    pop.hide();
    await frame(pop);
    expect(panel.matches(":popover-open")).toBe(false);
    host.remove();
  });
});

describe("bk-popover hover (preview card)", () => {
  const card = `<bk-popover hover delay="20" close-delay="40" label="Alex Rivera">
    <a slot="trigger" id="who" href="#alex">Alex Rivera</a>
    <p>alex@example.com</p><a id="mail" href="#mail">Message</a>
  </bk-popover>`;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const over = (el: Element, type: "pointerenter" | "pointerleave", pointerType = "mouse") => el.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: false }));

  it("opens after the delay, stays while the pointer is on the card, closes after the close delay", async () => {
    const p = await mount(card);
    const anchor = p.shadowRoot!.querySelector(".anchor")!;
    expect(panel(p).getAttribute("popover")).toBe("manual");
    over(anchor, "pointerenter");
    expect(p.open).toBe(false);
    await wait(60);
    expect(p.open).toBe(true);
    // the pointer crosses the gap to the card
    over(anchor, "pointerleave");
    over(panel(p), "pointerenter");
    await wait(80);
    expect(p.open).toBe(true);
    over(panel(p), "pointerleave");
    await wait(80);
    expect(p.open).toBe(false);
  });

  it("does not open for touch, and a click on the trigger does not toggle it", async () => {
    const p = await mount(card);
    // A real mouse left over from an earlier test may rest where the trigger appears: send it away first.
    await userEvent.hover(document.documentElement, { position: { x: innerWidth - 5, y: innerHeight - 5 } });
    await wait(150);
    over(p.shadowRoot!.querySelector(".anchor")!, "pointerenter", "touch");
    await wait(60);
    expect(p.open).toBe(false);
    p.querySelector<HTMLElement>("#who")!.addEventListener("click", (e) => e.preventDefault());
    p.querySelector<HTMLElement>("#who")!.click();
    await frame(p);
    expect(p.open).toBe(false);
  });

  it("opens on keyboard focus, keeps focus on the trigger, and Esc closes it", async () => {
    const p = await mount(card);
    await userEvent.tab();
    expect(deepActiveElement()?.id).toBe("who");
    await wait(60);
    await frame(p);
    expect(p.open).toBe(true);
    expect(deepActiveElement()?.id).toBe("who");
    await userEvent.keyboard("{Escape}");
    await frame(p);
    expect(p.open).toBe(false);
    expect(deepActiveElement()?.id).toBe("who");
  });

  it("points the trigger at the content with aria-details and sets no popup state", async () => {
    const p = await mount(card);
    const t = p.querySelector<HTMLElement>("#who")!;
    expect(t.hasAttribute("aria-haspopup")).toBe(false);
    expect(t.hasAttribute("aria-expanded")).toBe(false);
    expect(t.ariaDetailsElements?.length).toBeGreaterThan(0);
  });
});

describe("bk-popover selection-for", () => {
  const sel = `<div style="height: 200px"></div><p id="article">Alpha beta gamma delta</p>
    <p id="other">Outside text</p>
    <bk-popover selection-for="article" placement="top" label="Selection actions"><button id="ask">Ask</button></bk-popover>`;
  const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  function select(el: Element, from = 0, to = 5) {
    const range = document.createRange();
    range.setStart(el.firstChild!, from);
    range.setEnd(el.firstChild!, to);
    const s = getSelection()!;
    s.removeAllRanges();
    s.addRange(range);
  }

  it("opens at the selection, leaves focus alone, and closes when the selection collapses or leaves the element", async () => {
    const p = await mount(sel);
    const text = document.getElementById("article")!;
    select(text);
    await raf();
    await frame(p);
    expect(p.open).toBe(true);
    expect(panel(p).getAttribute("popover")).toBe("manual");
    const anchor = p.shadowRoot!.querySelector(".selection-anchor")!.getBoundingClientRect();
    const range = getSelection()!.getRangeAt(0).getBoundingClientRect();
    expect(Math.abs(anchor.left - range.left)).toBeLessThan(1);
    expect(panel(p).getBoundingClientRect().bottom).toBeLessThanOrEqual(range.top + 1);
    expect(deepActiveElement()?.id).not.toBe("ask");
    getSelection()!.removeAllRanges();
    await raf();
    await frame(p);
    expect(p.open).toBe(false);
    select(document.getElementById("other")!);
    await raf();
    await frame(p);
    expect(p.open).toBe(false);
  });

  it("Alt+F10 moves focus into it and Esc closes it", async () => {
    const p = await mount(sel);
    select(document.getElementById("article")!);
    await raf();
    await frame(p);
    await userEvent.keyboard("{Alt>}{F10}{/Alt}");
    expect(deepActiveElement()?.id).toBe("ask");
    await userEvent.keyboard("{Escape}");
    await frame(p);
    expect(p.open).toBe(false);
  });
});

describe("bk-popover as a bottom sheet", () => {
  const sheetMarkup = `<bk-popover label="Filters" sheet="always">
    <bk-button slot="trigger">Filters</bk-button><p>Content</p><button id="in">Apply</button></bk-popover>`;

  it("sheet=always shows the panel at the bottom edge over a scrim, full width, with a handle", async () => {
    const p = await mount(sheetMarkup);
    await userEvent.click(p.querySelector("bk-button")!);
    await frame(p);
    const el = panel(p);
    await Promise.all(el.getAnimations().map((a) => a.finished));
    expect(el.hasAttribute("data-sheet")).toBe(true);
    expect(el.matches(":popover-open")).toBe(true);
    const r = el.getBoundingClientRect();
    expect(Math.round(r.bottom)).toBe(innerHeight);
    expect(r.width).toBe(document.documentElement.clientWidth);
    expect(getComputedStyle(el, "::backdrop").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(el.querySelector(".sheet-handle")!).display).not.toBe("none");
    // trigger ARIA stays
    expect(triggerButton(p).getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    await frame(p);
    expect(p.open).toBe(false);
  });

  it("auto: a sheet below --bk-sheet-below, anchored above it; never stays anchored", async () => {
    const root = document.documentElement;
    const p = await mount(`<bk-popover label="Filters"><bk-button slot="trigger">Filters</bk-button><p>Content</p></bk-popover>`);
    root.style.setProperty("--bk-sheet-below", "100000px");
    p.show();
    await frame(p);
    expect(panel(p).hasAttribute("data-sheet")).toBe(true);
    p.hide();
    await frame(p);
    root.style.setProperty("--bk-sheet-below", "0px");
    p.show();
    await frame(p);
    expect(panel(p).hasAttribute("data-sheet")).toBe(false);
    p.hide();
    await frame(p);
    root.style.setProperty("--bk-sheet-below", "100000px");
    p.sheet = "never";
    p.show();
    await frame(p);
    expect(panel(p).hasAttribute("data-sheet")).toBe(false);
    root.style.setProperty("--bk-sheet-below", "0px");
  });

  it("a click on the scrim closes it", async () => {
    const p = await mount(sheetMarkup);
    p.show();
    await frame(p);
    await userEvent.click(document.body, { position: { x: 5, y: 5 } });
    await frame(p);
    expect(p.open).toBe(false);
  });
});

describe("bk-popover invoker commands", () => {
  it("--toggle on a button with commandfor opens and closes it, anchors to the button, and sets its aria", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<button id="b" commandfor="p1" command="--toggle">Open</button><bk-popover id="p1" label="Details"><p>Hello</p></bk-popover>`;
    document.body.append(host);
    const p = host.querySelector<BkPopover>("bk-popover")!;
    await p.updateComplete;
    const b = host.querySelector<HTMLElement>("#b")!;
    await userEvent.click(b);
    await frame(p);
    expect(p.open).toBe(true);
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(b.getAttribute("aria-haspopup")).toBe("dialog");
    const r = panel(p).getBoundingClientRect();
    const br = b.getBoundingClientRect();
    expect(Math.abs(r.top - br.bottom)).toBeLessThan(12);
    await userEvent.click(b);
    await frame(p);
    expect(p.open).toBe(false);
    expect(b.getAttribute("aria-expanded")).toBe("false");
  });
});

/** OKLCH lightness of a computed colour. */
const lightness = (color: string) => Number(/oklch\(([\d.]+)/.exec(color)?.[1]);
const bgOf = (el: Element) => lightness(getComputedStyle(el).backgroundColor);

describe("bk-popover layers", () => {
  it("steps its content up from the colour of the panel; the panel keeps the overlay layer (dark)", async () => {
    const p = await mount(`<div data-theme="dark"><bk-popover label="Layers" sheet="never">
      <bk-button slot="trigger">Open</bk-button>
      <bk-surface bordered>Surface</bk-surface><bk-card>Card</bk-card>
    </bk-popover></div>`);
    p.show();
    await frame(p);
    const panelEl = p.shadowRoot!.querySelector(".panel")!;
    const panel = bgOf(panelEl);
    const probe = document.createElement("div");
    probe.style.background = "var(--bk-layer-overlay-bg)";
    p.parentElement!.append(probe);
    expect(panel).toBe(bgOf(probe));
    expect(bgOf(p.querySelector("bk-surface")!)).toBeGreaterThan(panel);
    expect(bgOf(p.querySelector("bk-card")!.shadowRoot!.querySelector(".card")!)).toBeGreaterThan(panel);
  });
});
