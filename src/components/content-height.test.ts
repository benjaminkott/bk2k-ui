import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../testing.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkPopover } from "./bk-popover.js";
import "./bk-dialog.js";
import "./bk-popover.js";
import "./bk-panel.js";
import "./bk-pane.js";
import "./bk-tabs.js";
import "./bk-message-list.js";
import "./bk-json-browser.js";
import "./bk-folder-browser.js";

/*
 * WebKit 26.0 takes the height `fit-content` of a dialog or a popover as definite. It then resolves the flex basis 0% and
 * `block-size: 100%` of the content to 0, and the content is not visible. The tests run in Chromium, which does not have
 * the fault. So they check the measured heights and also the computed values that prevent the fault.
 */

const lines = "<p>Line of text</p>".repeat(6);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

afterEach(() => document.body.replaceChildren());

async function mount<T extends HTMLElement>(html: string): Promise<T> {
  document.body.innerHTML = html;
  await settled(document.body);
  return document.body.firstElementChild as T;
}

const inner = (el: Element, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const basis = (el: Element) => getComputedStyle(el).flexBasis;

describe("content height: bk-dialog", () => {
  for (const sheet of ["never", "always"]) {
    async function open(style = "") {
      const el = await mount<BkDialog>(`<bk-dialog heading="Restart?" sheet="${sheet}" style="${style}">${lines}<button slot="footer">OK</button></bk-dialog>`);
      el.show();
      await settled(el);
      return { dialog: inner(el, "dialog"), body: inner(el, ".body") };
    }

    it(`sheet="${sheet}": the body has the height of its content`, async () => {
      const { body } = await open();
      expect(basis(body)).toBe("auto");
      expect(body.clientHeight).toBeGreaterThan(100);
      expect(body.scrollHeight).toBe(body.clientHeight);
    });

    it(`sheet="${sheet}": the body shrinks and scrolls below a maximum height, and the footer stays in view`, async () => {
      const { dialog, body } = await open("--bk-dialog-max-height: 200px; --bk-dialog-sheet-max-height: 200px");
      expect(dialog.offsetHeight).toBeLessThanOrEqual(200);
      expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
      const footer = dialog.querySelector(".footer")!;
      expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(dialog.getBoundingClientRect().bottom);
      expect(footer.scrollHeight).toBe(footer.clientHeight);
    });

    it(`sheet="${sheet}": the body fills a dialog with a height`, async () => {
      const { dialog, body } = await open("--bk-dialog-height: 500px");
      expect(dialog.offsetHeight).toBe(500);
      expect(body.scrollHeight).toBe(body.clientHeight);
      const parts = [".header", ".body", ".footer"].reduce((sum, part) => sum + dialog.querySelector<HTMLElement>(part)!.offsetHeight, 0);
      expect(Math.abs(parts - dialog.clientHeight)).toBeLessThanOrEqual(1);
    });
  }

  it("bare: the content has its own height", async () => {
    const el = await mount<BkDialog>(`<bk-dialog bare aria-label="Text"><div>${lines}</div></bk-dialog>`);
    el.show();
    await settled(el);
    const content = el.firstElementChild as HTMLElement;
    expect(basis(content)).toBe("auto");
    expect(content.clientHeight).toBeGreaterThan(100);
    expect(content.scrollHeight).toBe(content.clientHeight);
  });
});

describe("content height: bk-popover", () => {
  const contents: [string, string][] = [
    ["bk-pane", `<bk-pane>${lines}</bk-pane>`],
    ["bk-panel", `<bk-panel heading="Panel">${lines}</bk-panel>`],
    ["bk-tabs", `<bk-tabs value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-panel value="a">${lines}</bk-tabs-panel></bk-tabs>`],
  ];
  for (const [name, html] of contents) {
    it(`${name}: the popover has the height of its content`, async () => {
      const el = await mount<BkPopover>(`<bk-popover sheet="never"><button slot="trigger">Open</button>${html}</bk-popover>`);
      el.show();
      await settled(el);
      await wait(50);
      const panel = inner(el, ".panel");
      expect(String(panel.computedStyleMap().get("height"))).toBe("auto");
      expect(panel.querySelector("slot")).toBeTruthy();
      expect((el.lastElementChild as HTMLElement).offsetHeight).toBeGreaterThan(100);
      expect(panel.scrollHeight).toBe(panel.clientHeight);
    });
  }
});

describe("content height: the scroll areas of content components", () => {
  const areas: [string, string, string[]][] = [
    ["bk-panel", `<bk-panel heading="Panel">${lines}</bk-panel>`, [".panel", ".body"]],
    ["bk-pane", `<bk-pane>${lines}</bk-pane>`, [".body"]],
    ["bk-tabs", `<bk-tabs value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-panel value="a">${lines}</bk-tabs-panel></bk-tabs>`, [".tabs", ".panels"]],
    ["bk-message-list", `<bk-message-list>${lines}</bk-message-list>`, [".scroller"]],
    ["bk-json-browser", `<bk-json-browser></bk-json-browser>`, ["bk-split, .raw"]],
    ["bk-folder-browser", `<bk-folder-browser></bk-folder-browser>`, [".scroll"]],
  ];
  for (const [name, html, parts] of areas) {
    it(`${name}: the basis is the content`, async () => {
      const el = await mount(html);
      for (const part of parts) expect(basis(inner(el, part)), part).toBe("auto");
    });
  }

  it("bk-tabs: the selected panel has the basis auto", async () => {
    const el = await mount(areas[2][1]);
    expect(basis(el.querySelector("bk-tabs-panel")!)).toBe("auto");
  });

  it("bk-panel: a filler takes the rest and scrolls, and the element beside it keeps its height", async () => {
    const box = await mount(`<div style="height: 300px"><bk-panel heading="Panel"><div style="height: 60px; overflow: hidden">Note</div>
      <bk-pane>${lines.repeat(10)}</bk-pane></bk-panel></div>`);
    const [note, pane] = box.querySelectorAll<HTMLElement>("bk-panel > *");
    expect(basis(pane)).toBe("auto");
    expect(note.offsetHeight).toBe(60);
    const scroll = inner(pane, ".body");
    expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
    expect(pane.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.getBoundingClientRect().bottom);
  });
});
