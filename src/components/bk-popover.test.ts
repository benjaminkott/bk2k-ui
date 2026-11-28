import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { anchorPopover, computePosition, deepActiveElement, popupOffset } from "../internal/anchor.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-popover.js";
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
    expect(popupOffset(panel)).toBe(space1);
    p.style.setProperty("--bk-popover-offset", "10px");
    expect(popupOffset(panel)).toBe(10);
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
