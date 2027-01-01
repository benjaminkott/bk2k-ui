import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-grid.js";
import "./bk-image-tile.js";
import "./bk-progress.js";
import "./bk-image-tile-add.js";
import type { BkCheckbox } from "./bk-checkbox.js";
import type { BkImageTile } from "./bk-image-tile.js";
import type { BkImageTileAdd } from "./bk-image-tile-add.js";
import type { BkPicture } from "./bk-picture.js";
import { mount, until } from "../charts/test-utils.js";
import { settled } from "../testing.js";

afterEach(() => (document.body.innerHTML = ""));
const src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'/%3E";
const tile = async (attrs = "", content = "") => {
  const el = await mount<BkImageTile>(`<div style="width: 200px"><bk-image-tile src="${src}" ${attrs}>${content}</bk-image-tile></div>`, "bk-image-tile");
  await settled(el);
  return el;
};
const part = <T extends HTMLElement = HTMLElement>(el: Element, name: string) => el.shadowRoot!.querySelector<T>(`[part="${name}"]`)!;
const box = (el: BkImageTile) => part<BkCheckbox>(el, "select");
const picture = (el: BkImageTile) => part<BkPicture>(el, "picture");
/** The point of the viewport in the middle of `el`. */
const middle = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; };
/** A click at a point: it lands on what is on top there. */
async function clickAt([x, y]: readonly [number, number]) {
  let target: Element = deepest(x, y)!;
  // The drawing of an icon has no `click()`: the element around it takes the click.
  while (!(target instanceof HTMLElement)) target = target.parentElement ?? (target.getRootNode() as ShadowRoot).host;
  target.click();
  await new Promise((r) => setTimeout(r, 0));
}
/** The element on top at a point, also inside shadow roots. */
function deepest(x: number, y: number): Element | null {
  let el = document.elementFromPoint(x, y);
  while (el?.shadowRoot) {
    const inner = el.shadowRoot.elementFromPoint(x, y);
    if (!inner || inner === el) break;
    el = inner;
  }
  return el;
}

describe("bk-image-tile: open", () => {
  it("without href and clickable it has no control", async () => {
    const el = await tile(`alt="Boats"`);
    expect(part(el, "open")).toBeNull();
    expect(box(el)).toBeNull();
    expect(picture(el).alt).toBe("Boats");
  });

  it("clickable: a click on the picture, a mark, the state and the caption opens it", async () => {
    const el = await tile("clickable", `<span slot="bottom-start">Mark</span><span slot="state">Queued</span><span slot="caption">Harbour</span>`);
    const open = vi.fn();
    el.addEventListener("open", open);
    for (const s of ["bottom-start", "state", "caption"]) await clickAt(middle(el.querySelector(`[slot="${s}"]`)!));
    await clickAt(middle(part(el, "media")));
    expect(open).toHaveBeenCalledTimes(4);
    expect(open.mock.calls[0][0].bubbles).toBe(false);
  });

  it("clickable: Enter and Space open it", async () => {
    const el = await tile("clickable", `<span slot="caption">Harbour</span>`);
    const open = vi.fn();
    el.addEventListener("open", open);
    el.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(open).toHaveBeenCalledTimes(2);
  });

  it("href: a real link with target, rel and download, and a cancelable navigate", async () => {
    const el = await tile(`href="#one" clickable alt="Boats"`);
    const link = part<HTMLAnchorElement>(el, "open");
    expect(link.localName).toBe("a");
    const navigate = vi.fn((e: Event) => e.preventDefault());
    el.addEventListener("navigate", navigate);
    link.click();
    expect((navigate.mock.calls[0][0] as CustomEvent).detail.href).toBe("#one");
    el.target = "_blank";
    el.download = "boats.png";
    await el.updateComplete;
    expect([link.target, link.rel, link.download]).toEqual(["_blank", "noopener noreferrer", "boats.png"]);
  });

  it("the actions, a button in the state and a marked element work on their own", async () => {
    const el = await tile("clickable", `<bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete"></bk-button>
      <bk-button slot="state" size="sm">Try again</bk-button><i slot="bottom-start" data-tile-control>Rate</i>`);
    await settled(el);
    const open = vi.fn();
    el.addEventListener("open", open);
    for (const control of el.children) {
      const click = vi.fn();
      control.addEventListener("click", click);
      await clickAt(middle(control));
      expect(click).toHaveBeenCalledTimes(1);
    }
    expect(open).not.toHaveBeenCalled();
  });

  it("no control is inside another control", async () => {
    const el = await tile("clickable selectable", `<bk-button slot="actions" label="Delete" icon="delete"></bk-button><span slot="caption">Harbour</span>`);
    const cover = part(el, "open");
    expect(cover.childElementCount).toBe(0);
    expect(cover.contains(box(el))).toBe(false);
    expect(cover.querySelector("slot")).toBeNull();
  });
});

describe("bk-image-tile: name", () => {
  const names = (el: BkImageTile) => [part(el, "open").getAttribute("aria-label"), box(el).shadowRoot!.querySelector("input")!.getAttribute("aria-label")];

  it("is label, else the caption, else alt, else a text of the library", async () => {
    expect(names(await tile(`clickable selectable label="Own" alt="Boats"`, `<span slot="caption">Harbour</span>`))).toEqual(["Own", "Select Own"]);
    expect(names(await tile(`clickable selectable alt="Boats"`, `<span slot="caption">Harbour</span>`))).toEqual(["Harbour", "Select Harbour"]);
    expect(names(await tile(`clickable selectable alt="Boats"`))).toEqual(["Boats", "Select Boats"]);
    expect(names(await tile("clickable selectable"))).toEqual(["Open picture", "Select picture"]);
    expect(names(await tile(`clickable selectable alt="Boats" select-label="Pick"`))[1]).toBe("Pick");
  });

  it("the picture keeps alt only when the control has another name", async () => {
    expect(picture(await tile(`clickable alt="Boats"`)).alt).toBe("");
    expect(picture(await tile(`clickable alt="Boats"`, `<span slot="caption">Harbour</span>`)).alt).toBe("Boats");
  });

  it("the state describes the control", async () => {
    const el = await tile("clickable", `<span slot="state">Failed</span>`);
    const id = part(el, "open").getAttribute("aria-describedby")!;
    expect(el.shadowRoot!.getElementById(id)).toBe(part(el, "state"));
    el.querySelector("span")!.remove();
    await until(() => !part(el, "open").hasAttribute("aria-describedby"));
  });

  it("speaks German", async () => {
    const el = await tile(`clickable selectable lang="de"`);
    await until(() => names(el)[0] === "Bild öffnen" && names(el)[1] === "Bild auswählen");
  });
});

describe("bk-image-tile: select", () => {
  it("selectable: the checkbox selects, the tile still opens", async () => {
    const el = await tile(`clickable selectable alt="Boats"`);
    const change = vi.fn(), open = vi.fn(), input = vi.fn();
    el.parentElement!.addEventListener("change", change);
    el.parentElement!.addEventListener("input", input);
    el.addEventListener("open", open);
    await clickAt(middle(box(el)));
    expect(el.selected).toBe(true);
    expect(el.hasAttribute("selected")).toBe(true);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0][0].target).toBe(el);
    expect(input).not.toHaveBeenCalled();
    await clickAt(middle(part(el, "media")));
    expect(open).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it("selecting: a click anywhere toggles once and does not open", async () => {
    const el = await tile(`href="#never" selecting alt="Boats"`, `<bk-button slot="actions" icon="delete" label="Delete"></bk-button><span slot="bottom-start">Mark</span><span slot="caption">Harbour</span>`);
    const change = vi.fn(), remove = vi.fn();
    el.addEventListener("change", change);
    el.querySelector("bk-button")!.addEventListener("click", remove);
    const places = [part(el, "media"), el.querySelector("bk-button")!, el.querySelector("[slot=bottom-start]")!, el.querySelector("[slot=caption]")!, box(el)];
    let on = false;
    for (const place of places) {
      await clickAt(middle(place));
      on = !on;
      expect(el.selected, place.localName).toBe(on);
    }
    expect(change).toHaveBeenCalledTimes(places.length);
    expect(remove).not.toHaveBeenCalled();
    expect(location.hash).not.toBe("#never");
  });

  it("Shift with a click selects the tiles between, and marks no text", async () => {
    const box = document.createElement("div"), changes: string[] = [];
    box.innerHTML = Array.from({ length: 5 }, (_, i) => `<bk-image-tile clickable selectable id="t${i}" alt="T${i}"><span slot="caption">Caption ${i}</span></bk-image-tile>`).join("");
    document.body.append(box);
    await settled(box);
    const tiles = [...box.querySelectorAll("bk-image-tile")], opened: string[] = [];
    for (const t of tiles) { t.addEventListener("change", () => changes.push(t.id)); t.addEventListener("open", () => opened.push(t.id)); }
    const chosen = () => tiles.filter((t) => t.selected).map((t) => t.id);
    // The keys with a click on the picture select it before the selection mode too.
    await userEvent.click(tiles[1], { modifiers: ["Control"] });
    expect(chosen()).toEqual(["t1"]);
    await userEvent.click(tiles[3], { modifiers: ["Shift"] });
    expect([chosen(), opened, getSelection()!.toString()]).toEqual([["t1", "t2", "t3"], [], ""]);
    // In the selection mode, a click is a click on the checkbox.
    for (const t of tiles) t.selecting = true;
    await settled(box);
    await userEvent.click(tiles[2], { modifiers: ["Shift"] });
    expect(chosen()).toEqual(["t1"]);
    await userEvent.click(tiles[0], { modifiers: ["Shift"] });
    expect([chosen(), getSelection()!.toString()]).toEqual([["t0", "t1", "t2"], ""]);
    expect(changes).toEqual(["t1", "t2", "t3", "t2", "t3", "t0", "t2"]);
  });

  it("selecting: the checkbox is the only control in the Tab order", async () => {
    const el = await tile("clickable selecting", `<bk-button slot="actions" icon="delete" label="Delete"></bk-button><bk-button slot="state">Try again</bk-button>`);
    expect(part(el, "open")).toBeNull();
    const after = document.createElement("button");
    document.body.append(after);
    await userEvent.keyboard("{Tab}");
    expect(el.shadowRoot!.activeElement).toBe(box(el));
    await userEvent.keyboard(" ");
    expect(el.selected).toBe(true);
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(after);
  });

  it("the checkbox reports the state natively and follows `selected`", async () => {
    const el = await tile("selecting");
    const input = box(el).shadowRoot!.querySelector("input")!;
    expect(input.type).toBe("checkbox");
    expect(input.checked).toBe(false);
    el.selected = true;
    await settled(el);
    expect(input.checked).toBe(true);
  });

  it("the focus stays in the tile when the mode starts and ends", async () => {
    const el = await tile("clickable");
    el.focus();
    expect(el.shadowRoot!.activeElement).toBe(part(el, "open"));
    el.selecting = true;
    await until(() => box(el) && el.shadowRoot!.activeElement === box(el));
    el.selecting = false;
    await until(() => part(el, "open") && el.shadowRoot!.activeElement === part(el, "open"));
  });

  it("the focus moves from an action to the checkbox, and a tile without the focus does not take it", async () => {
    const el = await tile("clickable", `<button slot="actions">Select</button>`);
    el.querySelector("button")!.focus();
    el.selecting = true;
    await until(() => box(el) && el.shadowRoot!.activeElement === box(el));
    const other = await tile("clickable");
    other.selecting = true;
    await settled(other);
    await new Promise((r) => setTimeout(r, 20));
    expect(document.activeElement).toBe(el);
  });

  it("disabled: it does not open and not select, an action still works", async () => {
    const el = await tile("clickable disabled", `<button slot="actions">Delete</button>`);
    const open = vi.fn(), change = vi.fn(), remove = vi.fn();
    el.addEventListener("open", open);
    el.addEventListener("change", change);
    el.querySelector("button")!.addEventListener("click", remove);
    await clickAt(middle(part(el, "media")));
    await clickAt(middle(el.querySelector("button")!));
    el.selecting = true;
    await settled(el);
    await clickAt(middle(part(el, "media")));
    await clickAt(middle(box(el)));
    expect([open, change].map((f) => f.mock.calls.length)).toEqual([0, 0]);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(el.selected).toBe(false);
    const link = await tile(`href="#x" disabled`);
    expect(part(link, "open").hasAttribute("href")).toBe(false);
    expect(part(link, "open").getAttribute("aria-disabled")).toBe("true");
  });

  it("the checkbox shows on focus, while selected or selecting, and beside a mark", async () => {
    const opacity = (el: BkImageTile) => getComputedStyle(box(el)).opacity;
    const el = await tile("clickable selectable");
    if (matchMedia("(hover: hover)").matches && !el.matches(":hover")) expect(opacity(el)).toBe("0");
    el.focus();
    await until(() => opacity(el) === "1");
    expect(opacity(await tile("selectable selected"))).toBe("1");
    expect(opacity(await tile("selecting"))).toBe("1");
    expect(opacity(await tile("selectable", `<span slot="start">New</span>`))).toBe("1");
  });

  it.each(["ltr", "rtl"])("marks are at the edge beside actions that are all hidden at rest, and before actions that show (%s)", async (dir) => {
    const mark = `<span slot="end">New</span>`;
    const action = (reveal: string) => `<bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete" ${reveal}></bk-button>`;
    const gap = (el: BkImageTile, slot: string) => {
      const media = part(el, "media").getBoundingClientRect();
      const r = [...el.querySelectorAll(`[slot="${slot}"]`)].at(-1)!.getBoundingClientRect();
      return Math.round(dir === "ltr" ? media.right - r.right : r.left - media.left);
    };
    document.documentElement.dir = dir;
    try {
      const plain = gap(await tile("clickable", mark), "end");
      const el = await tile("clickable", mark + action("data-reveal"));
      expect(gap(el, "end")).toBe(plain);
      expect(gap(el, "actions")).toBeGreaterThan(plain);
      // An action that always shows takes the edge, also one that the app adds later.
      el.insertAdjacentHTML("beforeend", action(""));
      await until(() => gap(el, "actions") === plain);
      expect(gap(el, "end")).toBeGreaterThan(plain);
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });

  it("a touch screen shows all actions, and the checkbox of a tile that opens only while the user selects", async () => {
    const el = await tile("clickable selectable", `<span slot="start">New</span>`);
    // Chromium cannot simulate `hover: none`, so the test reads the rules. The veil of an empty `state` is no control.
    const hiding: string[] = [];
    const walk = (rules: CSSRuleList, media: string) => {
      for (const rule of rules) {
        if (rule instanceof CSSMediaRule) walk(rule.cssRules, rule.conditionText);
        else if (rule instanceof CSSStyleRule && rule.style.opacity === "0" && rule.selectorText !== ".state[hidden]") hiding.push(`${media} ${rule.selectorText.includes(".select") ? "checkbox" : "actions"}`);
      }
    };
    const root = el.shadowRoot!;
    for (const sheet of [...root.adoptedStyleSheets, ...root.styleSheets]) walk(sheet.cssRules, "");
    expect(hiding.sort()).toEqual(["(hover: hover) actions", "(hover: hover) checkbox", "(hover: none) checkbox"]);
    const rests = (tile: BkImageTile) => box(tile).classList.contains("rest");
    expect(rests(el)).toBe(true);
    el.selecting = true;
    await el.updateComplete;
    expect(rests(el)).toBe(false);
    expect(rests(await tile("clickable selectable selected"))).toBe(false);
    // Without a link or a button, the checkbox is the only way to select.
    expect(rests(await tile("selectable"))).toBe(false);
  });

  describe("long press", () => {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const touch = (on: Element, type: string, x = 50, pointerType = "touch") =>
      on.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 7, pointerType, isPrimary: true, clientX: x, clientY: 50 }));
    const watch = (el: BkImageTile) => {
      const events: string[] = [];
      for (const name of ["open", "change"]) el.addEventListener(name, () => events.push(name));
      return events;
    };

    it("selects the tile, and the click of the same finger does nothing more", async () => {
      const el = await tile("clickable selectable"), events = watch(el);
      el.addEventListener("change", () => (el.selecting = el.selected));
      touch(part(el, "open"), "pointerdown");
      await wait(600);
      expect([el.selected, events]).toEqual([true, ["change"]]);
      await el.updateComplete;
      const hit = el.shadowRoot!.querySelector<HTMLElement>(".hit")!;
      touch(hit, "pointerup");
      hit.click();
      expect([el.selected, events]).toEqual([true, ["change"]]);
      // The next tap is a tap again.
      await wait(80);
      touch(hit, "pointerdown");
      touch(hit, "pointerup");
      hit.click();
      await el.updateComplete;
      expect([el.selected, events]).toEqual([false, ["change", "change"]]);
    });

    it("a tap opens, and a scroll, a mouse and a tile that the user cannot select do not select", async () => {
      const el = await tile("clickable selectable"), open = part(el, "open"), events = watch(el);
      touch(open, "pointerdown");
      touch(open, "pointerup");
      open.click();
      expect(events).toEqual(["open"]);
      const plain = await tile("clickable"), off = watch(plain);
      for (const [target, type] of [[open, "touch"], [part(plain, "open"), "touch"], [open, "mouse"]] as const) {
        touch(target, "pointerdown", 50, type);
        if (target === open) touch(target, "pointermove", 80, type);
        await wait(600);
        touch(target, "pointerup", 80, type);
      }
      expect([events, off]).toEqual([["open"], []]);
    });

    it("keeps the menu of the browser for a link closed", async () => {
      const el = await tile(`href="#a" selectable`), link = part(el, "open");
      const menu = () => link.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      expect(menu()).toBe(true);
      touch(link, "pointerdown");
      expect(menu()).toBe(false);
      touch(link, "pointercancel");
      expect(menu()).toBe(true);
    });
  });
});

describe("bk-image-tile: picture and layout", () => {
  it("all pictures have the ratio: a loaded, an empty and a broken one, and the add tile", async () => {
    const grid = await mount(`<bk-grid min="2xs" cols="4" style="--bk-image-tile-ratio: 4/3">
      <bk-image-tile src="${src}"></bk-image-tile><bk-image-tile></bk-image-tile><bk-image-tile src="data:image/png;base64,AAAA"><span slot="caption">A caption that is long and wraps to more lines</span></bk-image-tile>
      <bk-image-tile-add></bk-image-tile-add></bk-grid>`, "bk-grid");
    await settled(grid);
    await until(() => picture(grid.children[2] as BkImageTile).shadowRoot!.querySelector("[part=error]"));
    const sizes = [...grid.children].map((el) => (part(el, "media") ?? part(el, "base")).getBoundingClientRect());
    for (const r of sizes) {
      expect(r.width / r.height).toBeCloseTo(4 / 3, 1);
      expect(Math.abs(r.width - sizes[0].width)).toBeLessThan(1);
      expect(Math.abs(r.height - sizes[0].height)).toBeLessThan(1);
      expect(Math.abs(r.top - sizes[0].top)).toBeLessThan(1);
    }
    const frame = part(picture(grid.children[0] as BkImageTile), "frame").getBoundingClientRect();
    expect(Math.abs(frame.height - sizes[0].height)).toBeLessThan(1);
  });

  it("`ratio` of a tile has priority, also written 16:9", async () => {
    const r = part(await tile(`ratio="16:9"`), "media").getBoundingClientRect();
    expect(r.width / r.height).toBeCloseTo(16 / 9, 1);
  });

  it("takes an own image in the default slot, and own content for a tile without a picture", async () => {
    const own = await mount<BkImageTile>(`<div style="width: 200px"><bk-image-tile><img src="${src}" alt="Own"></bk-image-tile></div>`, "bk-image-tile");
    await settled(own);
    const r = own.querySelector("img")!.getBoundingClientRect();
    expect([Math.round(r.width), Math.round(r.height)]).toEqual([200, 200]);
    const empty = await mount<BkImageTile>(`<div style="width: 200px"><bk-image-tile><span slot="empty">No preview</span></bk-image-tile></div>`, "bk-image-tile");
    await settled(empty);
    expect(empty.querySelector("span")!.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it("the state replaces the icon of a tile without a picture", async () => {
    const el = await mount<BkImageTile>(`<bk-image-tile><span slot="state">Queued</span></bk-image-tile>`, "bk-image-tile");
    await settled(el);
    expect(el.shadowRoot!.querySelector("slot[name=empty] bk-icon")).toBeNull();
    el.querySelector("span")!.remove();
    await until(() => el.shadowRoot!.querySelector("slot[name=empty] bk-icon"));
  });

  it("the state has a veil over a picture, and none without one", async () => {
    const look = async (src: string) => {
      const el = await mount<BkImageTile>(`<bk-image-tile ${src}><span slot="state">Queued</span></bk-image-tile>`, "bk-image-tile");
      await settled(el);
      return getComputedStyle(el.shadowRoot!.querySelector("[part=state]")!);
    };
    const over = await look('src="data:image/gif;base64,R0lGODlhAQABAAAAACw="');
    expect([over.colorScheme, over.backgroundImage.includes("radial-gradient")]).toEqual(["dark", true]);
    const plain = await look("");
    expect(plain.backgroundImage).toBe("none");
    expect(plain.colorScheme).not.toBe("dark");
  });

  it("the picture is out of focus behind its state and comes back when the state goes", async () => {
    const el = await mount<BkImageTile>(`<bk-image-tile running src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><span slot="state">Rendering</span></bk-image-tile>`, "bk-image-tile");
    await settled(el);
    const root = el.shadowRoot!, img = () => getComputedStyle(root.querySelector("bk-picture")!.shadowRoot!.querySelector("img")!);
    await until(() => img().filter.startsWith("blur"));
    expect(root.querySelector(".sweep")).not.toBeNull();
    el.running = false;
    el.querySelector("span")!.remove();
    await until(() => img().filter === "none" && img().scale === "none");
    expect(root.querySelector(".sweep")).toBeNull();
  });

  it("state-placement bottom: the picture stays sharp, and the state is at the lower edge", async () => {
    const el = await mount<BkImageTile>(`<div style="width: 300px"><bk-image-tile ratio="16/9" running state-placement="bottom" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><span slot="state">Picture 4 of 9</span><small slot="state">1:24</small><bk-progress slot="state" size="sm" value="40"></bk-progress></bk-image-tile></div>`, "bk-image-tile");
    await settled(el);
    const box = (e: Element) => e.getBoundingClientRect(), media = box(el.shadowRoot!.querySelector("[part=media]")!), text = box(el.querySelector("span")!), bar = box(el.querySelector("bk-progress")!);
    await until(() => getComputedStyle(el.shadowRoot!.querySelector("bk-picture")!.shadowRoot!.querySelector("img")!).filter === "none");
    expect(text.top).toBeGreaterThan(media.top + media.height / 2);
    expect(bar.top).toBeGreaterThanOrEqual(text.bottom);
    expect(bar.width).toBeGreaterThan(media.width * 0.8);
    expect(box(el.querySelector("small")!).left).toBeGreaterThan(media.left + media.width / 2);
  });

  it("a long and a large text does not push the ring out of the tile", async () => {
    const el = await mount<BkImageTile>(`<div style="width: 210px; --bk-text-scale: 1.5"><bk-image-tile ratio="16/9"><bk-progress slot="state" variant="ring" value="40"></bk-progress><span slot="state">The scene loads its textures and its models</span><small slot="state">Picture 1,096 of 12,150 · 1:24:08</small></bk-image-tile></div>`, "bk-image-tile");
    await settled(el);
    const box = el.shadowRoot!.querySelector("[part=media]")!.getBoundingClientRect();
    expect(el.querySelector("bk-progress")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(box.top);
    expect(el.querySelector("small")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom);
  });

  it("a small tile keeps the ring and one line of the state inside", async () => {
    const el = await mount<BkImageTile>(`<div style="width: 130px"><bk-image-tile ratio="16/9"><bk-progress slot="state" variant="ring" value="40"></bk-progress><span slot="state">A long text about the state</span><small slot="state">Step 4</small></bk-image-tile></div>`, "bk-image-tile");
    await settled(el);
    const box = el.shadowRoot!.querySelector("[part=media]")!.getBoundingClientRect();
    for (const part of [el.querySelector("bk-progress")!, el.querySelector("span")!]) {
      const r = part.getBoundingClientRect();
      expect(r.top).toBeGreaterThanOrEqual(box.top);
      expect(r.bottom).toBeLessThanOrEqual(box.bottom);
    }
    expect(el.querySelector("small")!.checkVisibility()).toBe(false);
  });

  it("the retry button of a broken picture is above the tile, and its error reaches the app", async () => {
    const host = document.createElement("div");
    host.style.width = "300px";
    document.body.append(host);
    const error = vi.fn(), open = vi.fn();
    host.addEventListener("error", error);
    host.innerHTML = `<bk-image-tile clickable src="data:image/png;base64,AAAA"></bk-image-tile>`;
    const el = host.querySelector("bk-image-tile")!;
    el.addEventListener("open", open);
    await until(() => error.mock.calls.length === 1);
    await settled(el);
    await clickAt(middle(picture(el).shadowRoot!.querySelector("[part=error] bk-button")!));
    await until(() => error.mock.calls.length === 2);
    expect(open).not.toHaveBeenCalled();
  });

  it("the overlays are in the corners, also right to left", async () => {
    const marks = `<i slot="start">a</i><i slot="actions">b</i><i slot="bottom-start">c</i><i slot="bottom-end">d</i>`;
    for (const dir of ["ltr", "rtl"]) {
      const el = await tile(`dir="${dir}"`, marks);
      const [mx, my] = middle(part(el, "media"));
      const at = (s: string) => { const [x, y] = middle(el.querySelector(`[slot="${s}"]`)!); return `${y < my ? "top" : "bottom"} ${x < mx === (dir === "ltr") ? "start" : "end"}`; };
      expect(["start", "actions", "bottom-start", "bottom-end"].map(at)).toEqual(["top start", "top end", "bottom start", "bottom end"]);
    }
  });

  it("current draws a ring on the picture, beside the ring of the selection, and marks the control", async () => {
    const ring = (el: BkImageTile) => getComputedStyle(part(el, "media"), "::before");
    const none = await tile("clickable"), el = await tile(`clickable current style="--bk-image-tile-current-ring: rgb(1, 2, 3)"`);
    expect(ring(none).content).toBe("none");
    expect([ring(el).borderTopColor, ring(el).borderTopWidth]).toEqual(["rgb(1, 2, 3)", "3px"]);
    expect(getComputedStyle(part(el, "media")).boxShadow).toBe("none");
    expect([none, el].map((t) => part(t, "open").getAttribute("aria-current"))).toEqual([null, "true"]);
    el.selected = true;
    await el.updateComplete;
    await until(() => getComputedStyle(part(el, "media")).boxShadow !== "none");
    expect(ring(el).borderTopColor).toBe("rgb(1, 2, 3)");
  });

  it("tone and selected draw a ring, and the selection wins", async () => {
    const ring = async (attrs: string) => getComputedStyle(part(await tile(attrs), "media")).boxShadow;
    expect(await ring("")).toBe("none");
    const danger = await ring(`tone="danger"`), selected = await ring("selected");
    expect(danger).not.toBe("none");
    expect(selected).not.toBe(danger);
    expect(await ring(`selected tone="danger"`)).toBe(selected);
  });
});

describe("bk-image-tile-add", () => {
  it("is a named button that fires add", async () => {
    const el = await mount<BkImageTileAdd>("<bk-image-tile-add></bk-image-tile-add>", "bk-image-tile-add");
    const add = vi.fn();
    document.body.addEventListener("add", add, { once: true });
    expect(part(el, "label").textContent).toBe("Add picture");
    el.focus();
    await userEvent.keyboard("{Enter}");
    expect(add).toHaveBeenCalledTimes(1);
    el.label = "Add photo";
    await el.updateComplete;
    expect(part(el, "label").textContent).toBe("Add photo");
  });

  it("disabled: fires nothing", async () => {
    const el = await mount<BkImageTileAdd>("<bk-image-tile-add disabled></bk-image-tile-add>", "bk-image-tile-add");
    const add = vi.fn();
    el.addEventListener("add", add);
    part(el, "base").click();
    expect(add).not.toHaveBeenCalled();
  });

  it("the default slot replaces the text, and a long text does not leave the tile", async () => {
    const el = await mount<BkImageTileAdd>(`<div style="width: 96px"><bk-image-tile-add>Upload or drop files that are not larger than twenty megabytes each</bk-image-tile-add></div>`, "bk-image-tile-add");
    await settled(el);
    const label = part(el, "label").getBoundingClientRect(), button = part(el, "base").getBoundingClientRect();
    expect(label.top).toBeGreaterThanOrEqual(button.top);
    expect(label.bottom).toBeLessThanOrEqual(button.bottom);
  });
});

describe("bk-image-tile: one choice of several", () => {
  const control = (el: BkImageTile) => part(el, "open");

  it("selected outside the selection mode marks the button or the link as current", async () => {
    for (const attrs of ["clickable", `href="#never"`]) {
      const el = await tile(attrs);
      expect(control(el).hasAttribute("aria-current")).toBe(false);
      el.selected = true;
      await el.updateComplete;
      expect(control(el).getAttribute("aria-current")).toBe("true");
      el.selected = false;
      await el.updateComplete;
      expect(control(el).hasAttribute("aria-current")).toBe(false);
    }
  });

  it("the selection mode has its checkbox and no current control", async () => {
    const el = await tile("clickable selectable selected selecting");
    expect(control(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("[aria-current]")).toBeNull();
  });
});

describe("bk-image-tile: marks in the top end corner", () => {
  const marks = `<bk-chip slot="end" size="sm">4K</bk-chip>`;
  const button = `<bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete"></bk-button>`;
  const rect = (el: Element) => el.getBoundingClientRect();
  const corner = async (attrs: string, content: string) => {
    const el = await tile(attrs, content);
    await until(() => !!el.querySelector('[slot="end"]')?.shadowRoot);
    return el;
  };

  it("a mark is in the corner and lets the click through to the tile", async () => {
    const el = await corner("clickable", marks);
    const open = vi.fn();
    el.addEventListener("open", open);
    const mark = el.querySelector('[slot="end"]')!;
    const media = rect(part(el, "media")), at = rect(mark);
    expect(Math.round(media.right - at.right)).toBe(8);
    expect(Math.round(at.top - media.top)).toBe(8);
    await clickAt(middle(mark));
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("marks and buttons stand side by side, the marks first, also right to left", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const el = await corner(`clickable dir="${dir}"`, marks + button);
      const mark = rect(el.querySelector('[slot="end"]')!), act = rect(el.querySelector('[slot="actions"]')!), media = rect(part(el, "media"));
      expect(Math.abs(mark.top + mark.height / 2 - act.top - act.height / 2)).toBeLessThan(1);
      if (dir === "ltr") {
        expect(mark.right).toBeLessThanOrEqual(act.left);
        expect(Math.round(media.right - act.right)).toBe(8);
      } else {
        expect(mark.left).toBeGreaterThanOrEqual(act.right);
        expect(Math.round(act.left - media.left)).toBe(8);
      }
    }
  });

  it("while the user selects, the marks stay and the buttons are hidden", async () => {
    const el = await corner("selecting", marks + button);
    expect(getComputedStyle(el.querySelector('[slot="end"]')!).visibility).toBe("visible");
    expect(getComputedStyle(el.querySelector('[slot="actions"]')!).visibility).toBe("hidden");
  });
});
