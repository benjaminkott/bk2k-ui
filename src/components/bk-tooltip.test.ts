import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-tooltip.js";
import type { BkTooltip } from "./bk-tooltip.js";
import { settled } from "../test-utils.js";
import { registerShortcuts } from "../shortcuts.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkTooltip> {
  const host = document.createElement("div");
  host.style.padding = "80px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await settled(host);
  return host.querySelector("bk-tooltip")!;
}
const tip = (t: BkTooltip) => t.shadowRoot!.querySelector<HTMLElement>("[popover]")!;
const isOpen = (t: BkTooltip) => tip(t).matches(":popover-open");

afterEach(async () => {
  document.body.innerHTML = "";
  await userEvent.unhover(document.body).catch(() => {});
});

describe("bk-tooltip", () => {
  it("does not show while its target is the trigger of an open popup", async () => {
    const t = await mount(`<bk-tooltip content="Filters"><button aria-expanded="true">Filters</button></bk-tooltip>`);
    t.show();
    await t.updateComplete;
    expect(t.open).toBe(false);
    t.querySelector("button")!.setAttribute("aria-expanded", "false");
    t.show();
    await t.updateComplete;
    expect(t.open).toBe(true);
  });

  it("content with aria-hidden shows but is not part of the description", async () => {
    const t = await mount(`<bk-tooltip><button aria-label="Create">C</button><span slot="content"><span aria-hidden="true">Create</span> <span>Text to image</span></span></bk-tooltip>`);
    expect(t.text).toBe("Text to image");
    expect(t.querySelector("button")!.ariaDescription).toBe("Text to image");
  });

  it("describes the target's focusable element and drops its native title", async () => {
    const t = await mount(`<bk-tooltip content="Copies a share link"><bk-button variant="ghost" icon="link" label="Copy link"></bk-button></bk-tooltip>`);
    const btn = t.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
    expect(tip(t).getAttribute("role")).toBe("tooltip");
    expect(btn.getAttribute("aria-description")).toBe("Copies a share link");
    expect(btn.hasAttribute("title")).toBe(false);
  });

  it("binds to a `for` target set after the first render", async () => {
    const t = await mount(`<button id="later">Save</button><bk-tooltip content="Saves a version"></bk-tooltip>`);
    t.for = "later";
    await settled(t);
    expect(document.getElementById("later")!.getAttribute("aria-description")).toBe("Saves a version");
  });

  it("does not repeat a label as description", async () => {
    const t = await mount(`<bk-tooltip content="Copy link"><bk-button variant="ghost" icon="link" label="Copy link"></bk-button></bk-tooltip>`);
    const btn = t.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
    expect(btn.hasAttribute("aria-description")).toBe(false);
  });

  it("shows on hover after the delay and stays while the pointer is on the tooltip", async () => {
    const t = await mount(`<bk-tooltip content="Copy link" delay="1000"><button>copy</button></bk-tooltip>`);
    // The fake clock also moves while a userEvent command runs, so the steps keep a wide margin.
    // Fake Date too: a tooltip hidden in an earlier test must not make this one open warm.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    vi.setSystemTime(Date.now() + 60_000);
    try {
      await userEvent.hover(t.querySelector("button")!);
      await vi.advanceTimersByTimeAsync(500);
      expect(isOpen(t)).toBe(false);
      await vi.advanceTimersByTimeAsync(600);
      expect(isOpen(t)).toBe(true);
      tip(t).getAnimations().forEach((a) => a.finish());
      await userEvent.hover(tip(t));
      await vi.advanceTimersByTimeAsync(1000);
      expect(isOpen(t)).toBe(true);
      await userEvent.hover(document.body, { position: { x: 5, y: 5 } });
      await vi.advanceTimersByTimeAsync(1000);
      expect(isOpen(t)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows at once on keyboard focus; Esc hides it and keeps focus", async () => {
    const t = await mount(`<button id="before">before</button><bk-tooltip content="Copy link"><button id="target">copy</button></bk-tooltip>`);
    document.getElementById("before")!.focus();
    await userEvent.keyboard("{Tab}");
    await t.updateComplete;
    expect(deepActiveElement()?.id).toBe("target");
    expect(isOpen(t)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await t.updateComplete;
    expect(isOpen(t)).toBe(false);
    expect(deepActiveElement()?.id).toBe("target");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await t.updateComplete;
    expect(isOpen(t)).toBe(false);
  });

  it("works with for= pointing at an element elsewhere and sits above it", async () => {
    const t = await mount(`<bk-button id="save">Save</bk-button><bk-tooltip for="save" content="Saves a new version"></bk-tooltip>`);
    const btn = document.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
    expect(btn.getAttribute("aria-description")).toBe("Saves a new version");
    t.open = true;
    await t.updateComplete;
    tip(t).getAnimations().forEach((a) => a.finish());
    const b = document.querySelector("bk-button")!.getBoundingClientRect();
    const r = tip(t).getBoundingClientRect();
    expect(Math.abs(r.bottom - (b.top - 6))).toBeLessThan(2);
    expect(Math.abs((r.left + r.right) / 2 - (b.left + b.right) / 2)).toBeLessThan(2);
  });

  it("only one tooltip is open at a time", async () => {
    await mount(`<bk-tooltip id="a" content="A"><button>a</button></bk-tooltip><bk-tooltip id="b" content="B"><button>b</button></bk-tooltip>`);
    const a = document.getElementById("a") as BkTooltip;
    const b = document.getElementById("b") as BkTooltip;
    a.show();
    await a.updateComplete;
    b.show();
    await b.updateComplete;
    await a.updateComplete;
    expect(isOpen(a)).toBe(false);
    expect(isOpen(b)).toBe(true);
  });
});

describe("bk-tooltip shortcut", () => {
  it("shows the keys after the text and sets aria-keyshortcuts on the target", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-tooltip content="Search" shortcut="Mod+K"><button>Find</button></bk-tooltip>`;
    document.body.append(host);
    const tip = host.querySelector("bk-tooltip")!;
    await tip.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    const kbd = tip.shadowRoot!.querySelector("bk-kbd")!;
    expect(kbd.getAttribute("keys")).toBe("Mod+K");
    expect(host.querySelector("button")!.getAttribute("aria-keyshortcuts")).toMatch(/K$/);
    host.remove();
  });

  it("a registered id and a named key give the keycaps and aria-keyshortcuts too, and follow the registry", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-tooltip content="Take a picture" shortcut="test-shoot"><button>Shoot</button></bk-tooltip>
      <bk-tooltip content="Play" shortcut="Space"><button>Play</button></bk-tooltip>`;
    document.body.append(host);
    const [, byKey] = host.querySelectorAll("bk-tooltip"), [shoot, play] = host.querySelectorAll("button");
    await settled(host);
    await vi.waitFor(() => expect(play.getAttribute("aria-keyshortcuts")).toBe("Space"));
    expect(byKey.shadowRoot!.querySelector("bk-kbd")!.getAttribute("keys")).toBe("Space");
    expect(shoot.hasAttribute("aria-keyshortcuts")).toBe(false);
    const off = registerShortcuts([{ id: "test-shoot", keys: "Space", label: "Take a picture" }]);
    expect(shoot.getAttribute("aria-keyshortcuts")).toBe("Space");
    off();
    expect(shoot.hasAttribute("aria-keyshortcuts")).toBe(false);
    host.remove();
  });
});
