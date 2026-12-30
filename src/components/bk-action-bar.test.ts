import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import "./bk-action-bar.js";
import type { BkActionBar } from "./bk-action-bar.js";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-image-tile.js";
import type { BkImageTile } from "./bk-image-tile.js";
import "./bk-pane.js";
import "./bk-stack.js";

async function mount(markup: string): Promise<BkActionBar> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const bar = host.querySelector("bk-action-bar")!;
  await bar.updateComplete;
  return bar;
}
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

afterEach(() => (document.body.innerHTML = ""));

describe("bk-action-bar", () => {
  it("is hidden at 0 and shows while count is above 0", async () => {
    const bar = await mount(`<bk-action-bar></bk-action-bar>`);
    expect(getComputedStyle(bar).display).toBe("none");
    bar.count = 3;
    await bar.updateComplete;
    await frame();
    expect(getComputedStyle(bar).display).not.toBe("none");
    bar.count = 0;
    await bar.updateComplete;
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(bar).display).toBe("none");
  });

  it("shows the count with the locale's number format and a named group", async () => {
    const bar = await mount(`<bk-action-bar count="1200" lang="de"><button>Delete</button></bk-action-bar>`);
    expect(bar.shadowRoot!.querySelector("[part=count]")!.textContent).toBe("1.200 ausgewählt");
    expect(bar.shadowRoot!.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Aktionen für die Auswahl");
  });

  it("the clear button fires close (no bubbling)", async () => {
    const bar = await mount(`<bk-action-bar count="2"></bk-action-bar>`);
    let own = 0;
    let outer = 0;
    bar.addEventListener("close", () => own++);
    document.body.addEventListener("close", () => outer++);
    bar.shadowRoot!.querySelector<HTMLElement>("[part=clear]")!.click();
    expect(own).toBe(1);
    expect(outer).toBe(0);
    expect(bar.count).toBe(2);
  });

  it("slots the actions", async () => {
    const bar = await mount(`<bk-action-bar count="2"><button id="a">Go</button></bk-action-bar>`);
    expect(bar.shadowRoot!.querySelector("slot")!.assignedElements()[0].id).toBe("a");
  });

  it("the surface reads its tokens", async () => {
    const bar = await mount(`<bk-action-bar count="2" style="--bk-action-bar-radius: 7px; --bk-action-bar-padding: 9px"></bk-action-bar>`);
    const base = getComputedStyle(bar.shadowRoot!.querySelector("[part=base]")!);
    expect(base.borderTopLeftRadius).toBe("7px");
    expect(base.paddingTop).toBe("9px");
  });
});

describe("bk-action-bar sticky", () => {
  const done = async (bar: BkActionBar) => { await bar.updateComplete; await frame(); await Promise.all(bar.getAnimations().map((a) => a.finished)); };
  const gallery = (n = 40) => `<bk-stack><bk-grid min="2xs">${Array.from({ length: n }, (_, i) => `<bk-image-tile clickable selectable alt="Picture ${i}"></bk-image-tile>`).join("")}</bk-grid>
    <bk-action-bar sticky><bk-button size="sm">Move</bk-button></bk-action-bar></bk-stack>`;
  /** A gallery as an app makes it: `change` sets the count, `close` clears the selection. */
  async function selection(markup = gallery()) {
    await page.viewport(800, 600);
    const bar = await mount(markup);
    const tiles = [...document.querySelectorAll<BkImageTile>("bk-image-tile")];
    const sync = () => {
      bar.count = tiles.filter((t) => t.selected).length;
      for (const t of tiles) t.selecting = bar.count > 0;
    };
    bar.parentElement!.addEventListener("change", sync);
    bar.addEventListener("close", () => { for (const t of tiles) t.selected = false; sync(); });
    await Promise.all(tiles.map((t) => t.updateComplete));
    await done(bar);
    return { bar, tiles, box: () => bar.getBoundingClientRect() };
  }
  const checkbox = (t: BkImageTile) => t.shadowRoot!.querySelector<HTMLElement>(".select")!;
  const focused = () => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a; };

  afterEach(async () => { scrollTo(0, 0); await page.viewport(1280, 720); });

  it("floats in the middle of the bottom edge in each scroll position, and under the last row at the end", async () => {
    const { bar, tiles, box } = await selection();
    bar.count = 1;
    await done(bar);
    const grid = document.querySelector("bk-grid")!.getBoundingClientRect();
    for (const y of [0, 300, 700]) {
      scrollTo(0, y);
      expect(box().bottom).toBe(innerHeight - 16);
      expect(Math.abs(box().left + box().width / 2 - (grid.left + grid.width / 2))).toBeLessThanOrEqual(0.5);
    }
    scrollTo(0, 1e6);
    expect(box().top).toBeGreaterThanOrEqual(tiles.at(-1)!.getBoundingClientRect().bottom);
    expect(box().bottom).toBeLessThanOrEqual(innerHeight);
  });

  it("moves nothing when it appears or goes, also at the end of the page", async () => {
    const { bar, tiles } = await selection();
    for (const y of [0, 1e6]) {
      scrollTo(0, y);
      const at = () => [tiles[0].getBoundingClientRect().top, tiles.at(-1)!.getBoundingClientRect().top, document.documentElement.scrollHeight];
      const before = at();
      expect(getComputedStyle(bar).visibility).toBe("hidden");
      bar.count = 2;
      await done(bar);
      expect(getComputedStyle(bar).visibility).toBe("visible");
      expect(at()).toEqual(before);
      bar.count = 0;
      await done(bar);
      expect(getComputedStyle(bar).visibility).toBe("hidden");
      expect(at()).toEqual(before);
    }
  });

  it("floats at the bottom of a pane, without the room for the bars of the shell", async () => {
    const { bar } = await selection(`<div style="height: 400px; --bk-shell-app-sticky-bottom: 50px"><bk-pane>${gallery()}</bk-pane></div>`);
    bar.count = 1;
    await done(bar);
    expect(bar.getBoundingClientRect().bottom).toBe(document.querySelector("bk-pane")!.getBoundingClientRect().bottom - 16);
  });

  it("stands over the bottom bars of the shell when the page scrolls", async () => {
    const { bar } = await selection(`<div style="--bk-shell-app-sticky-bottom: 50px">${gallery()}</div>`);
    bar.count = 1;
    await done(bar);
    expect(bar.getBoundingClientRect().bottom).toBe(innerHeight - 66);
    bar.style.setProperty("--bk-action-bar-sticky-offset", "4px");
    expect(bar.getBoundingClientRect().bottom).toBe(innerHeight - 54);
  });

  it("leaves the focus on the tile when it appears, and gives it back when it goes", async () => {
    const { bar, tiles } = await selection();
    checkbox(tiles[3]).focus();
    await userEvent.keyboard(" ");
    await done(bar);
    expect(bar.count).toBe(1);
    expect(document.activeElement).toBe(tiles[3]);
    bar.shadowRoot!.querySelector<HTMLElement>("[part=clear]")!.focus();
    await userEvent.keyboard("{Enter}");
    await done(bar);
    expect(bar.count).toBe(0);
    expect(document.activeElement).toBe(tiles[3]);
    expect(focused()!.getRootNode()).not.toBe(document);
  });

  it("does not take the focus back when the app moved it", async () => {
    const { bar, tiles } = await selection();
    checkbox(tiles[0]).focus();
    bar.count = 1;
    await done(bar);
    bar.querySelector("bk-button")!.focus();
    bar.count = 0;
    tiles[5].focus();
    await done(bar);
    expect(document.activeElement).toBe(tiles[5]);
  });

  it("does not cover a tile that gets the keyboard focus", async () => {
    const { bar, tiles, box } = await selection();
    bar.count = 1;
    await done(bar);
    checkbox(tiles[0]).focus();
    const seen = new Set<BkImageTile>();
    for (let i = 0; i < 30; i++) {
      await userEvent.tab();
      await frame();
      const tile = document.activeElement as BkImageTile;
      seen.add(tile);
      expect(tile.getBoundingClientRect().bottom, tile.alt).toBeLessThanOrEqual(box().top);
      expect(tile.getBoundingClientRect().top, tile.alt).toBeGreaterThanOrEqual(0);
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(scrollY).toBeGreaterThan(0);
  });
});
