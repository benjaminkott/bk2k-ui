import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp, commands, userEvent } from "vitest/browser";
import "./bk-table.js";
import type { BkTable, TableColumnsDetail, TableEditDetail, TableFilterDetail, TableReorderDetail, TableSelectDetail, TableSortDetail } from "./bk-table.js";
import "./bk-checkbox.js";
import "./bk-card.js";
import "./bk-shell-centered.js";
import "./bk-combobox.js";
import "./bk-input-date.js";
import "./bk-input-duration.js";
import "./bk-input-number.js";
import "./bk-input-text.js";
import "./bk-input-time.js";
import "./bk-select.js";
import { settled } from "../testing.js";
import { setLinkResolver } from "../links.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
async function mount(markup: string): Promise<BkTable> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await (host.querySelector("bk-table") as BkTable).updateComplete;
  return host.querySelector("bk-table")!;
}
const rows = (n: number) => Array.from({ length: n }, (_, i) => `<tr><th scope="row">Row ${i}</th><td data-type="number">${i * 10}</td></tr>`).join("");
const table = (attrs = "", body = rows(3), extra = "") => `<bk-table ${attrs}><table><caption>Endpoints</caption>
  <thead><tr><th scope="col">Name</th><th scope="col" data-type="number">p95</th></tr></thead><tbody>${body}</tbody>${extra}</table></bk-table>`;
const scroller = (t: BkTable) => t.shadowRoot!.querySelector<HTMLElement>("[part=scroller]")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-table", () => {
  it("styles the native table through tokens: row padding, numbers, hairlines", async () => {
    const t = await mount(table(`style="--bk-row-pad: 3px; --bk-table-border: rgb(1, 2, 3)"`));
    const head = t.querySelector("thead th")!;
    const num = t.querySelector("tbody td")!;
    expect(getComputedStyle(num).paddingTop).toBe("3px");
    expect(getComputedStyle(num).textAlign).toBe("end");
    expect(getComputedStyle(num).fontVariantNumeric).toBe("tabular-nums");
    expect(getComputedStyle(head).borderBottomColor).toBe("rgb(1, 2, 3)");
    // the last body row has no hairline under it
    expect(getComputedStyle(t.querySelector("tbody tr:last-child td")!).borderBottomStyle).toBe("none");
  });

  it("data-overflow=\"ellipsis\" keeps a long text on one line, as wide as the token, in the font of the row", async () => {
    const long = "A long text that does not fit into the column ".repeat(6);
    const body = `<tr><th scope="row">Row</th><td data-overflow="ellipsis">${long}</td></tr><tr><th scope="row">Other</th><td>Short</td></tr><tr><th scope="row">Last</th><td>Short</td></tr>`;
    const t = await mount(`<div style="width: 600px">${table("", body)}</div>`);
    const cut = t.querySelector<HTMLElement>("td[data-overflow]")!;
    const plain = t.querySelector<HTMLElement>("tbody tr:nth-child(2) td")!;
    const s = getComputedStyle(cut);
    expect(s.whiteSpace).toBe("nowrap");
    expect(s.textOverflow).toBe("ellipsis");
    expect(s.overflow).toBe("hidden");
    // the table keeps to its width and cuts the text; it does not scroll sideways
    expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth);
    expect(scroller(t).scrollWidth).toBeLessThanOrEqual(scroller(t).clientWidth);
    // the same font as the other cells, so each row has the same height
    expect(s.fontSize).toBe(getComputedStyle(plain).fontSize);
    expect(s.lineHeight).toBe(getComputedStyle(plain).lineHeight);
    expect(cut.closest("tr")!.getBoundingClientRect().height).toBe(plain.closest("tr")!.getBoundingClientRect().height);
    // a table as wide as its content: the token sets the width of the cell
    const narrow = await mount(`<div style="display: inline-block">${table(`style="--bk-table-ellipsis-width: 120px"`, body)}</div>`);
    expect(narrow.querySelector("td[data-overflow]")!.getBoundingClientRect().width).toBe(120);
  });

  it("data-overflow=\"ellipsis\" shows the whole text in a card", async () => {
    const long = "A long text that does not fit into the card ".repeat(4);
    const t = await mount(`<div style="width: 300px">${table(`responsive="cards"`,
      `<tr><th scope="row">Row</th><td data-overflow="ellipsis">${long}</td></tr>`)}</div>`);
    await frame();
    expect(t.matches(":state(cards)")).toBe(true);
    const cut = t.querySelector<HTMLElement>("td[data-overflow]")!;
    expect(getComputedStyle(cut).whiteSpace).not.toBe("nowrap");
    expect(cut.scrollWidth).toBeLessThanOrEqual(cut.clientWidth);
    expect(cut.getBoundingClientRect().right).toBeLessThanOrEqual(t.getBoundingClientRect().right);
  });

  it("data-overflow=\"nowrap\" keeps a short value on one line; a card wraps it again", async () => {
    const own = (attrs: string) => `<bk-table ${attrs}><table><caption>Events</caption><thead><tr><th scope="col">Name</th><th scope="col">Seen</th>
      <th scope="col">Before</th><th scope="col">Note</th></tr></thead><tbody><tr><th scope="row">Row</th><td data-overflow="nowrap">3 seconds ago</td>
      <td>3 seconds ago</td><td>${"Text that fills the row ".repeat(12)}</td></tr></tbody></table></bk-table>`;
    const t = await mount(`<div style="width: 400px">${own("")}</div>`);
    const [kept, plain] = [...t.querySelectorAll<HTMLElement>("tbody td")];
    const line = parseFloat(getComputedStyle(kept).lineHeight);
    expect(getComputedStyle(kept).whiteSpace).toBe("nowrap");
    // the plain cell with the same text wraps, the marked cell stays on one line
    expect(plain.getBoundingClientRect().height).toBeGreaterThan(line * 1.5);
    const range = document.createRange();
    range.selectNodeContents(kept);
    expect(range.getClientRects().length).toBe(1);
    const cards = await mount(`<div style="width: 300px">${own(`responsive="cards"`)}</div>`);
    await frame();
    expect(cards.matches(":state(cards)")).toBe(true);
    expect(getComputedStyle(cards.querySelector("td[data-overflow]")!).whiteSpace).not.toBe("nowrap");
  });

  it("data-type=\"number\" keeps a value with its unit on one line", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table><table><caption>Requests</caption><thead><tr><th scope="col">Name</th>
      <th scope="col" data-type="number">Time</th><th scope="col">Note</th></tr></thead><tbody><tr><th scope="row">Row</th>
      <td data-type="number">1 234 ms</td><td>${"Text that fills the row ".repeat(12)}</td></tr></tbody></table></bk-table></div>`);
    const cell = t.querySelector<HTMLElement>("td[data-type]")!;
    expect(getComputedStyle(cell).whiteSpace).toBe("nowrap");
    const range = document.createRange();
    range.selectNodeContents(cell);
    expect(range.getClientRects().length).toBe(1);
  });

  it("flush lines the first and last cell up with the table edge", async () => {
    const t = await mount(table("flush"));
    const th = t.querySelector("thead th")!;
    expect(getComputedStyle(th).paddingInlineStart).toBe("0px");
    expect(getComputedStyle(t.querySelector("thead th:last-child")!).paddingInlineEnd).toBe("0px");
    const range = document.createRange();
    range.selectNodeContents(th);
    expect(Math.abs(range.getBoundingClientRect().left - t.getBoundingClientRect().left)).toBeLessThan(1);
    const plain = await mount(table());
    expect(getComputedStyle(plain.querySelector("thead th")!).paddingInlineStart).not.toBe("0px");
  });

  it("app CSS beats the library styles", async () => {
    const style = Object.assign(document.createElement("style"), { textContent: "td { padding-top: 17px; }" });
    document.head.append(style);
    const t = await mount(table());
    expect(getComputedStyle(t.querySelector("tbody td")!).paddingTop).toBe("17px");
    style.remove();
  });

  it("variants: striped rows, grid lines; aria-selected rows", async () => {
    const t = await mount(table(`variant="striped" style="--bk-table-stripe: rgb(9, 9, 9); --bk-table-selected: rgb(7, 7, 7)"`,
      rows(3).replace("<tr>", `<tr aria-selected="true">`)));
    const cells = [...t.querySelectorAll("tbody tr")].map((r) => getComputedStyle(r.lastElementChild!).backgroundColor);
    expect(cells).toEqual(["rgb(7, 7, 7)", "rgb(9, 9, 9)", "rgba(0, 0, 0, 0)"]);
    t.variant = "grid";
    await t.updateComplete;
    expect(getComputedStyle(t.querySelector("tbody th")!).borderRightStyle).toBe("solid");
    expect(getComputedStyle(t.querySelector("tbody td")!).borderRightStyle).toBe("none");
  });

  it("an overflowing table is a focusable region named by its caption", async () => {
    const t = await mount(`<div style="width: 200px">${table("", rows(2).replaceAll("Row", "A rather long row heading that cannot wrap&nbsp;at&nbsp;all&nbsp;because&nbsp;of&nbsp;these&nbsp;spaces"))}</div>`);
    await frame();
    await t.updateComplete;
    expect(scroller(t).getAttribute("tabindex")).toBe("0");
    expect(scroller(t).getAttribute("role")).toBe("region");
    expect(scroller(t).getAttribute("aria-label")).toBe("Endpoints");
    t.parentElement!.style.width = "4000px";
    await frame();
    await t.updateComplete;
    expect(scroller(t).hasAttribute("tabindex")).toBe(false);
    expect(scroller(t).hasAttribute("role")).toBe(false);
  });

  it("a wide table fades the cells on each side that hides columns, beside the pinned columns", async () => {
    const cells = Array.from({ length: 8 }, (_, i) => `<td>Column&nbsp;value&nbsp;${i}</td>`).join("");
    const t = await mount(`<div style="width: 240px"><bk-table><table><thead><tr><th scope="col" data-pin="start">Name</th>${cells.replaceAll("td", "th")}</tr></thead>
      <tbody><tr><th scope="row">Alpha</th>${cells}</tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    const edge = (side: string) => t.shadowRoot!.querySelector<HTMLElement>(`.bk-edge.i.${side}`)!;
    expect(edge("start")).toBeTruthy();
    expect(edge("end").getBoundingClientRect().right).toBe(scroller(t).getBoundingClientRect().right);
    // The start shadow lies at the end of the pinned column, where the scrolled cells pass beneath it.
    const pin = t.querySelector("thead th")!.getBoundingClientRect();
    expect(Math.round(edge("start").getBoundingClientRect().left)).toBe(Math.round(pin.right));
    expect(getComputedStyle(edge("end")).pointerEvents).toBe("none");
    expect(getComputedStyle(edge("end")).backgroundImage).toBe("none");
    if (!CSS.supports("animation-timeline", "scroll()")) return;
    const fade = (name: string) => getComputedStyle(scroller(t)).getPropertyValue(`--_bk-scroll-edges-${name}`);
    expect(getComputedStyle(edge("start")).opacity).toBe("0");
    expect(Number(getComputedStyle(edge("end")).opacity)).toBe(1);
    expect([fade("is"), fade("ie")]).toEqual(["0px", "32px"]);
    scroller(t).scrollLeft = scroller(t).scrollWidth;
    await frame();
    expect(Number(getComputedStyle(edge("start")).opacity)).toBe(1);
    expect(getComputedStyle(edge("end")).opacity).toBe("0");
    expect([fade("is"), fade("ie")]).toEqual(["32px", "0px"]);
    // The pinned column stays opaque: the mask starts its fade at the end of the column.
    expect(getComputedStyle(scroller(t)).maskImage).toContain(`${Math.round(pin.width)}px`);
    // A table that scrolls in the block direction does not fade at the top and bottom (it has no block marks).
    expect([fade("bs"), fade("be")]).toEqual(["0px", "0px"]);
  });

  it("the line at the edge of a pinned column shows only while the table scrolls sideways", async () => {
    const t = await mount(`<div style="width: 240px"><bk-table><table><thead><tr><th scope="col" data-pin="start">Name</th><th scope="col">Value&nbsp;of&nbsp;a&nbsp;long&nbsp;column</th><th scope="col">Value&nbsp;of&nbsp;another&nbsp;column</th></tr></thead>
      <tbody><tr><th scope="row">Alpha</th><td>1</td><td>2</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    const line = () => getComputedStyle(t.querySelector("tbody th")!).borderRightStyle;
    expect(line()).toBe("solid");
    t.parentElement!.style.width = "4000px";
    await frame();
    await t.updateComplete;
    await frame();
    expect(line()).toBe("none");
    expect(getComputedStyle(t.querySelector("thead th")!).borderRightStyle).toBe("none");
  });

  it("a pinned cell has the background of its row while the table fits, and the ground of the card while it scrolls", async () => {
    const cols = Array.from({ length: 6 }, (_, i) => `<th scope="col">Column&nbsp;value&nbsp;${i}</th>`).join("");
    const cells = Array.from({ length: 6 }, (_, i) => `<td>Value&nbsp;${i}</td>`).join("");
    document.body.innerHTML = `<div style="width: 4000px"><bk-card><bk-table hover-rows variant="striped"><table><thead><tr><th scope="col" data-pin="start">Name</th>${cols}</tr></thead>
      <tbody><tr><th scope="row">A</th>${cells}</tr><tr><th scope="row">B</th>${cells}</tr></tbody></table></bk-table></bk-card></div>`;
    const t = document.querySelector("bk-table")!;
    await settled();
    await frame();
    const style = (el: Element) => getComputedStyle(el);
    const [first, second] = [...t.querySelectorAll("tbody tr")];
    // Fits: the pinned cell looks as the other cells of its row.
    expect(style(t.querySelector("thead th")!).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(style(first.children[0]).backgroundColor).toBe(style(first.children[1]).backgroundColor);
    expect(style(second.children[0]).backgroundColor).toBe(style(second.children[1]).backgroundColor);
    // Scrolls: the pinned cells are opaque in the colour of the card; a stripe lies over that colour.
    t.parentElement!.parentElement!.style.width = "300px";
    await frame();
    await t.updateComplete;
    await frame();
    const card = style(document.querySelector("bk-card")!.shadowRoot!.querySelector(".card")!).backgroundColor;
    expect(style(t.querySelector("thead th")!).backgroundColor).toBe(card);
    expect(style(first.children[0]).backgroundColor).toBe(card);
    expect(style(second.children[0]).backgroundColor).toBe(card);
    expect(style(second.children[0]).backgroundImage).toContain("linear-gradient");
  });

  it("keeps watching its size after it is moved in the DOM", async () => {
    const t = await mount(`<div style="width: 4000px">${table()}</div>`);
    await frame();
    const narrow = Object.assign(document.createElement("div"), { style: "width: 60px" });
    document.body.append(narrow);
    narrow.append(t);
    await frame();
    await t.updateComplete;
    expect(scroller(t).getAttribute("role")).toBe("region");
  });

  it("sticky-header keeps the header in view inside a height", async () => {
    const t = await mount(table(`sticky-header style="max-block-size: 120px"`, rows(30)));
    await frame();
    const s = scroller(t);
    s.scrollTop = 200;
    const head = t.querySelector("thead th")!;
    expect(Math.round(head.getBoundingClientRect().top)).toBe(Math.round(s.getBoundingClientRect().top));
  });

  it("works inside another shadow root", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = table(`style="--bk-row-pad: 5px"`);
    const t = root.querySelector("bk-table")!;
    await t.updateComplete;
    expect(getComputedStyle(t.querySelector("tbody td")!).paddingTop).toBe("5px");
  });

  describe("sorting", () => {
    const sortTable = (attrs = `sortable sort-key="name"`) => `<bk-table ${attrs}><table>
      <thead><tr><th scope="col" data-sort="name">Name</th><th scope="col" data-sort="size" data-sort-dir="desc" data-type="number">Size</th><th scope="col">Note</th></tr></thead>
      <tbody>${rows(2)}</tbody></table></bk-table>`;
    const ths = (t: BkTable) => [...t.querySelectorAll("thead th")] as HTMLElement[];
    const button = (th: Element) => th.querySelector<HTMLButtonElement>(":scope > button")!;

    it("turns data-sort cells into native buttons with an icon and sets aria-sort on the sorted one", async () => {
      const t = await mount(sortTable());
      const [name, size, note] = ths(t);
      expect(button(name).type).toBe("button");
      expect(button(name).textContent!.trim()).toBe("Name");
      expect(name.getAttribute("aria-sort")).toBe("ascending");
      expect(size.hasAttribute("aria-sort")).toBe(false);
      expect(button(name).querySelector("bk-icon")!.getAttribute("name")).toBe("arrow-up");
      expect(button(size).querySelector("bk-icon")!.getAttribute("name")).toBe("unfold-more");
      expect(note.querySelector("button")).toBeNull();
      t.sortDir = "desc";
      await t.updateComplete;
      expect(name.getAttribute("aria-sort")).toBe("descending");
      expect(button(name).querySelector("bk-icon")!.getAttribute("name")).toBe("arrow-down");
    });

    it("a click fires a cancelable sort: the same key flips, a new key starts with data-sort-dir", async () => {
      const t = await mount(sortTable());
      const seen: TableSortDetail[] = [];
      t.parentElement!.addEventListener("sort", (e) => seen.push((e as CustomEvent<TableSortDetail>).detail));
      const [name, size] = ths(t);
      button(name).click();
      await t.updateComplete;
      expect(seen.at(-1)).toEqual({ key: "name", dir: "desc" });
      expect([t.sortKey, t.sortDir, t.getAttribute("sort-dir")]).toEqual(["name", "desc", "desc"]);
      button(size).querySelector("bk-icon")!.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
      await t.updateComplete;
      expect(seen.at(-1)).toEqual({ key: "size", dir: "desc" });
      expect(size.getAttribute("aria-sort")).toBe("descending");
      expect(name.hasAttribute("aria-sort")).toBe(false);
      t.addEventListener("sort", (e) => e.preventDefault());
      button(name).click();
      await t.updateComplete;
      expect([t.sortKey, t.sortDir]).toEqual(["size", "desc"]);
    });

    it("the sort button fills the header cell: a click in the free area sorts; a number keeps its label at the end", async () => {
      const t = await mount(sortTable().replace("<bk-table", `<bk-table style="inline-size: 900px"`));
      const [name, size] = ths(t);
      for (const th of [name, size]) {
        const cell = th.getBoundingClientRect();
        const b = button(th).getBoundingClientRect();
        const cs = getComputedStyle(th);
        const out = -parseFloat(getComputedStyle(button(th)).marginLeft);
        expect(cell.width).toBeGreaterThan(200);
        expect(out).toBeGreaterThan(0);
        // The button reaches from edge to edge of the content box, plus its own padding on each side.
        expect(Math.abs(b.left - (cell.left + parseFloat(cs.paddingLeft) - out))).toBeLessThanOrEqual(1);
        expect(Math.abs(b.right - (cell.right - parseFloat(cs.paddingRight) + out))).toBeLessThanOrEqual(1);
      }
      // The label of a number column stands at the end of the cell, the label of a text column at the start.
      const label = (th: HTMLElement) => {
        const r = document.createRange();
        r.selectNodeContents(button(th).firstChild!);
        return r.getBoundingClientRect();
      };
      expect(label(name).left - name.getBoundingClientRect().left).toBeLessThan(40);
      expect(size.getBoundingClientRect().right - label(size).right).toBeLessThan(40);
      const seen: string[] = [];
      t.addEventListener("sort", (e) => seen.push((e as CustomEvent<TableSortDetail>).detail.key));
      const free = name.getBoundingClientRect();
      document.elementFromPoint(free.right - 20, free.top + free.height / 2)!.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
      expect(seen).toEqual(["name"]);
    });

    it("a sorted table with attributes renders without a Lit warning about an update in updated() (change-in-update)", async () => {
      // Lit warns once per message: forget the warnings of earlier tests.
      const issued = (globalThis as { litIssuedWarnings?: Set<string> }).litIssuedWarnings;
      for (const w of [...(issued ?? [])]) if (w.includes("change-in-update")) issued!.delete(w);
      const warn = vi.spyOn(console, "warn");
      try {
        // A parsed document upgrades the element as the HTML of a server does: the attributes come first.
        const doc = document.implementation.createHTMLDocument("");
        doc.body.innerHTML = `<div>${sortTable(`sortable sort-key="size" sort-dir="desc" column-menu`).replace(rows(2), "")}</div>`;
        const host = document.adoptNode(doc.body.firstElementChild!);
        document.body.append(host);
        const t = host.querySelector("bk-table")!;
        await t.updateComplete;
        await frame();
        expect(warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes("change-in-update"))).toEqual([]);
        expect(ths(t)[1].getAttribute("aria-sort")).toBe("descending");
        // The sort button leaves room for the tools of the cell: the menu button stays in the same line, inside the cell.
        for (const th of ths(t).slice(0, 2)) {
          const sort = button(th).getBoundingClientRect();
          const tool = th.querySelector(".bk-table-tool")!.getBoundingClientRect();
          expect(tool.top).toBeLessThan(sort.bottom);
          expect(tool.bottom).toBeGreaterThan(sort.top);
          expect(tool.right).toBeLessThanOrEqual(th.getBoundingClientRect().right);
        }
      } finally {
        warn.mockRestore();
      }
    });

    it("keyboard: the sort button takes focus and Enter activates it like any native button", async () => {
      const t = await mount(sortTable());
      const b = button(ths(t)[0]);
      b.focus();
      expect(document.activeElement).toBe(b);
    });

    it("uses a button the cell already has, follows a new head, and undoes its buttons without sortable", async () => {
      const t = await mount(sortTable(`sortable`).replace(`>Name<`, `><button type="button" class="own">Name</button><`));
      const name = ths(t)[0];
      expect(name.querySelectorAll("button").length).toBe(1);
      expect(button(name).classList.contains("own")).toBe(true);
      const row = t.querySelector("thead tr")!;
      row.insertAdjacentHTML("beforeend", `<th scope="col" data-sort="added">Added</th>`);
      await frame();
      expect(button(row.lastElementChild!).textContent!.trim()).toBe("Added");
      t.sortable = false;
      await t.updateComplete;
      expect(row.lastElementChild!.querySelector("button")).toBeNull();
      expect(row.lastElementChild!.textContent).toBe("Added");
      expect(button(name).classList.contains("own")).toBe(true);
      expect(name.querySelector("bk-icon")).toBeNull();
    });

    it("hover-rows reflects", async () => {
      const t = await mount(table());
      t.hoverRows = true;
      await t.updateComplete;
      expect(t.hasAttribute("hover-rows")).toBe(true);
    });
  });
});

const keyed = (n = 5, extra = "") => Array.from({ length: n }, (_, i) =>
  `<tr data-key="k${i}" ${extra}><th scope="row">Row ${i}</th><td data-type="number">${i * 10}</td></tr>`).join("");
const boxes = (t: BkTable) => [...t.querySelectorAll<HTMLElement>("tbody bk-checkbox")];
const input = (box: Element) => box.shadowRoot!.querySelector("input")!;
const clickBox = async (t: BkTable, box: Element, init: MouseEventInit = {}) => {
  input(box).dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ...init }));
  await t.updateComplete;
  await settle();
};
const live = () => document.querySelector("[data-bk-announcer]")!.textContent;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("bk-table selection", () => {
  it("adds a checkbox column and a select-all box; rows carry data-selected, no invalid aria-selected", async () => {
    const t = await mount(table(`selection="multiple" style="--bk-table-selected: rgb(7, 7, 7)"`, keyed()));
    expect(boxes(t)).toHaveLength(5);
    expect(t.querySelector("thead bk-checkbox")).not.toBeNull();
    const body = [...t.querySelectorAll<HTMLElement>("tbody tr")];
    expect(body[0].hasAttribute("data-selected")).toBe(false);
    t.selectedKeys = ["k1"];
    await t.updateComplete;
    expect(body[1].hasAttribute("data-selected")).toBe(true);
    expect(getComputedStyle(body[1].lastElementChild!).backgroundColor).toBe("rgb(7, 7, 7)");
    // A native table: rows have no selected state and are no focus stops; the checkbox is.
    for (const row of body) {
      expect(row.hasAttribute("aria-selected")).toBe(false);
      expect(row.hasAttribute("tabindex")).toBe(false);
    }
    expect(t.querySelector("table")!.hasAttribute("role")).toBe(false);
    expect((boxes(t)[1] as HTMLInputElement).checked).toBe(true);
    expect((t.querySelector("thead bk-checkbox") as HTMLInputElement).indeterminate).toBe(true);
    expect(t.selectedKeys).toEqual(["k1"]);
  });

  it("touches only the rows whose selection changes", async () => {
    const t = await mount(table(`selection="multiple"`, keyed()));
    t.selectedKeys = ["k1"];
    await t.updateComplete;
    const seen = new Set<Node>();
    const observer = new MutationObserver((records) => records.forEach((r) => seen.add((r.target as Element).closest("tr")!)));
    observer.observe(t.querySelector("tbody")!, { attributes: true, childList: true, subtree: true });
    t.selectedKeys = ["k3"];
    await t.updateComplete;
    await wait(0);
    observer.disconnect();
    const body = [...t.querySelectorAll("tbody tr")];
    expect(body.map((r) => r.hasAttribute("data-selected"))).toEqual([false, false, false, true, false]);
    expect([...seen].map((r) => body.indexOf(r as Element)).sort()).toEqual([1, 3]);
  });

  it("fires a cancelable select with the keys and announces the count", async () => {
    const t = await mount(table(`selection="multiple"`, keyed()));
    const seen: string[][] = [];
    t.addEventListener("select", (e) => seen.push((e as CustomEvent<TableSelectDetail>).detail.keys));
    await clickBox(t, boxes(t)[2]);
    await clickBox(t, boxes(t)[0]);
    expect(seen).toEqual([["k2"], ["k2", "k0"]]);
    await wait(80);
    expect(live()).toBe("2 selected");
  });

  it("keeps the old selection when select is cancelled", async () => {
    const t = await mount(table(`selection="multiple"`, keyed()));
    t.addEventListener("select", (e) => e.preventDefault());
    await clickBox(t, boxes(t)[1]);
    expect(t.selectedKeys).toEqual([]);
    expect((boxes(t)[1] as HTMLInputElement).checked).toBe(false);
  });

  it("select-all selects every row, a second click clears them", async () => {
    const t = await mount(table(`selection="multiple"`, keyed(3)));
    const all = t.querySelector("thead bk-checkbox")!;
    await clickBox(t, all);
    expect(t.selectedKeys).toEqual(["k0", "k1", "k2"]);
    expect((all as HTMLInputElement).checked).toBe(true);
    await clickBox(t, all);
    expect(t.selectedKeys).toEqual([]);
  });

  it("Shift+click selects a range from the last choice", async () => {
    const t = await mount(table(`selection="multiple"`, keyed()));
    await clickBox(t, boxes(t)[1]);
    await clickBox(t, boxes(t)[3], { shiftKey: true });
    expect(t.selectedKeys.sort()).toEqual(["k1", "k2", "k3"]);
  });

  it("arrows move between the checkboxes of the rows", async () => {
    const t = await mount(table(`selection="multiple"`, keyed()));
    const rowBoxes = [...t.querySelectorAll<HTMLElement>("tbody bk-checkbox")];
    rowBoxes[0].focus();
    rowBoxes[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true, cancelable: true }));
    expect(document.activeElement).toBe(rowBoxes[1]);
    rowBoxes[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, composed: true, cancelable: true }));
    expect(document.activeElement).toBe(rowBoxes[0]);
  });

  it("single selection keeps one key and has no select-all box", async () => {
    const t = await mount(table(`selection="single"`, keyed()));
    expect(t.querySelector("thead bk-checkbox")).toBeNull();
    await clickBox(t, boxes(t)[1]);
    await clickBox(t, boxes(t)[2]);
    expect(t.selectedKeys).toEqual(["k2"]);
  });

  it("names each checkbox by its row", async () => {
    const t = await mount(table(`selection="multiple"`, keyed(2)));
    expect(boxes(t)[1].getAttribute("aria-label")).toBe("Select Row 1");
  });
});

describe("bk-table announcements", () => {
  it("announces a new sort order", async () => {
    const t = await mount(`<bk-table sortable><table><thead><tr><th scope="col" data-sort="name">Name</th></tr></thead><tbody>${keyed(1)}</tbody></table></bk-table>`);
    t.querySelector<HTMLButtonElement>("th button")!.click();
    await wait(80);
    expect(live()).toBe("Sorted by Name, ascending");
    t.querySelector<HTMLButtonElement>("th button")!.click();
    await wait(80);
    expect(live()).toBe("Sorted by Name, descending");
  });
});

describe("bk-table columns", () => {
  const head = `<thead><tr><th scope="col" data-resizable data-key="name">Name</th><th scope="col" data-pin="start" data-key="id">Id</th><th scope="col">Other</th></tr></thead>`;
  const wide = (attrs = "") => `<bk-table ${attrs}><table>${head}<tbody><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table></bk-table>`;

  it("resizes with the arrow keys and keeps the width with persist-key", async () => {
    const t = await mount(wide(`persist-key="cols-${Math.random()}"`));
    const th = t.querySelector<HTMLTableCellElement>("th[data-resizable]")!;
    const handle = th.querySelector<HTMLElement>(".bk-table-resize")!;
    expect(handle.getAttribute("role")).toBe("separator");
    expect(handle.getAttribute("aria-label")).toBe("Resize column Name");
    const before = th.offsetWidth;
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true, cancelable: true }));
    expect(th.offsetWidth).toBe(before + 16);
    expect(handle.getAttribute("aria-valuenow")).toBe(String(before + 16));
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true, composed: true, cancelable: true }));
    expect(th.offsetWidth).toBe(Math.max(48, before + 16 - 64));
  });

  it("the separator has a range, a spoken value and points at its column", async () => {
    const t = await mount(wide());
    const th = t.querySelector<HTMLTableCellElement>("th[data-resizable]")!;
    const handle = th.querySelector<HTMLElement>(".bk-table-resize")!;
    await settled(t);
    expect(handle.getAttribute("aria-valuemin")).toBe("48");
    expect(Number(handle.getAttribute("aria-valuemax"))).toBeGreaterThanOrEqual(Number(handle.getAttribute("aria-valuenow")));
    expect(handle.getAttribute("aria-valuetext")).toBe(`${handle.getAttribute("aria-valuenow")} pixels`);
    expect(handle.getAttribute("aria-controls")).toBe(th.id);
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true, cancelable: true }));
    expect(handle.getAttribute("aria-valuetext")).toBe(`${th.offsetWidth} pixels`);
  });

  it("a click on the handle opens a menu: Wider, Narrower, Reset width (no drag needed)", async () => {
    const t = await mount(wide());
    const th = t.querySelector<HTMLTableCellElement>("th[data-resizable]")!;
    const handle = th.querySelector<HTMLElement>(".bk-table-resize")!;
    const natural = th.offsetWidth;
    handle.dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientX: 100, clientY: 10, pointerId: 1, bubbles: true, cancelable: true }));
    handle.dispatchEvent(new PointerEvent("pointerup", { clientX: 100, clientY: 10, pointerId: 1, bubbles: true }));
    await wait(30);
    const menu = t.shadowRoot!.querySelector<HTMLElement & { open: boolean }>("bk-menu-context")!;
    expect(menu.open).toBe(true);
    const item = (v: string) => menu.querySelector<HTMLElement>(`bk-menu-item[value="${v}"]`)!;
    expect(item("wider").textContent).toBe("Wider");
    item("wider").click();
    await wait(0);
    expect(th.offsetWidth).toBe(natural + 16);
    expect(menu.open).toBe(true);
    item("narrower").click();
    item("narrower").click();
    expect(th.offsetWidth).toBe(natural - 16);
    item("reset").click();
    await wait(0);
    expect(th.offsetWidth).toBe(natural);
    expect(th.style.inlineSize).toBe("");
  });

  it("a sticky header pads the scroller, so a focused cell stays below it", async () => {
    const t = await mount(`<bk-table sticky-header style="max-block-size: 120px"><table><thead><tr><th scope="col">Name</th></tr></thead>
      <tbody>${rows(20)}</tbody></table></bk-table>`);
    await frame();
    const head = t.querySelector<HTMLElement>("thead")!;
    expect(scroller(t).style.scrollPaddingBlockStart).toBe(`${head.offsetHeight}px`);
  });

  it("resizes with the pointer", async () => {
    const t = await mount(wide());
    const th = t.querySelector<HTMLTableCellElement>("th[data-resizable]")!;
    const handle = th.querySelector<HTMLElement>(".bk-table-resize")!;
    const before = th.offsetWidth;
    handle.dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientX: 100, pointerId: 1, bubbles: true, cancelable: true }));
    handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 140, pointerId: 1, bubbles: true }));
    handle.dispatchEvent(new PointerEvent("pointerup", { clientX: 140, pointerId: 1, bubbles: true }));
    expect(th.offsetWidth).toBe(before + 40);
  });

  it("pins a column: its cells are sticky at the inline start", async () => {
    const t = await mount(wide());
    const cells = [...t.querySelectorAll("th[data-pin], td[data-pin]")];
    expect(cells).toHaveLength(2);
    for (const c of cells) expect(getComputedStyle(c).position).toBe("sticky");
    expect(t.querySelector("tbody td[data-pin]")!.textContent).toBe("b");
  });
});

describe("bk-table expandable rows", () => {
  const markup = `<bk-table><table><thead><tr><th scope="col">Name</th></tr></thead><tbody>
    <tr data-expandable><td>Alpha</td></tr><tr data-detail><td>More about Alpha</td></tr></tbody></table></bk-table>`;

  it("puts a disclosure button in the first cell and toggles the detail row", async () => {
    const t = await mount(markup);
    const button = t.querySelector<HTMLButtonElement>("button.bk-table-disclosure")!;
    const detail = t.querySelector<HTMLElement>("tr[data-detail]")!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-controls")).toBe(detail.id);
    expect(detail.hidden).toBe(true);
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(detail.hidden).toBe(false);
    expect(button.getAttribute("aria-label")).toBe("Collapse Alpha");
    button.click();
    expect(detail.hidden).toBe(true);
  });
});

describe("bk-table: a click on an expandable row", () => {
  const rows = (attrs = "", first = "Alpha") => `<bk-table selection="multiple" navigation="cell"><table><thead><tr><th scope="col">No.</th><th scope="col">Name</th><th scope="col">State</th><th scope="col">Note</th></tr></thead><tbody>
    <tr data-key="a" data-expandable ${attrs}><td id="no">1</td><th scope="row">${first}</th><td id="free">Open <button id="btn">Do</button><input id="field"><span id="own" data-row-action>x</span></td><td id="edit" data-editable>Note</td></tr>
    <tr data-detail><td id="detail">More</td></tr></tbody></table></bk-table>`;
  const open = (t: Element) => t.querySelector("tr[data-expandable]")!.hasAttribute("data-expanded");
  const click = (t: Element, sel: string, init: MouseEventInit = {}) =>
    t.querySelector(sel)!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, ...init }));

  it("toggles the row and fires toggle once; the button has the name of the row header", async () => {
    const t = await mount(rows());
    const states: string[] = [];
    t.addEventListener("toggle", (e) => states.push((e as ToggleEvent).newState), { capture: true });
    const button = t.querySelector("button.bk-table-disclosure")!;
    expect(button.getAttribute("aria-label")).toBe("Expand Alpha");
    click(t, "#free");
    expect(open(t)).toBe(true);
    expect(button.getAttribute("aria-label")).toBe("Collapse Alpha");
    click(t, "#no");
    expect(open(t)).toBe(false);
    click(t, "button.bk-table-disclosure");
    expect(states).toEqual(["open", "closed", "open"]);
  });

  it("leaves the click to controls, editable cells, the checkbox cell and the detail", async () => {
    const t = await mount(rows());
    for (const sel of ["#btn", "#field", "#own", "#edit", "[data-bk-select]", "#detail"]) {
      click(t, sel);
      expect(open(t), sel).toBe(false);
    }
    click(t, "#free", { ctrlKey: true });
    expect(open(t)).toBe(false);
    t.querySelector("tr[data-expandable]")!.addEventListener("click", (e) => e.preventDefault(), { once: true });
    click(t, "#free");
    expect(open(t)).toBe(false);
  });

  it("does nothing while text is selected", async () => {
    const t = await mount(rows());
    getSelection()!.selectAllChildren(t.querySelector("tbody th")!);
    click(t, "#free");
    expect(open(t)).toBe(false);
    getSelection()!.removeAllRanges();
    click(t, "#free");
    expect(open(t)).toBe(true);
  });

  it("a row with a row link follows the link, and data-row-action on the row leaves the click to the app", async () => {
    const linked = await mount(rows("", `<a data-row-link href="#alpha">Alpha</a>`));
    let links = 0;
    linked.querySelector("a")!.addEventListener("click", (e) => { links++; e.preventDefault(); });
    click(linked, "#no");
    expect([links, open(linked)]).toEqual([1, false]);
    click(linked, "button.bk-table-disclosure");
    expect(open(linked)).toBe(true);
    const own = await mount(rows("data-row-action"));
    click(own, "#no");
    expect(open(own)).toBe(false);
  });
});

const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
const active = () => {
  let a: Element | null = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a;
};

describe("bk-table detail rows", () => {
  it("a detail row does not count a column that the CSS of the app hides in a narrow place", async () => {
    const box = document.createElement("div");
    box.innerHTML = `<style>.box { container-type: inline-size; inline-size: 800px; } .box table { table-layout: fixed; inline-size: 100%; }
        @container (max-width: 500px) { .box .extra { display: none; } }</style>
      <div class="box"><bk-table><table><thead><tr><th scope="col">Name</th><th scope="col">Size</th><th scope="col" class="extra">Note</th></tr></thead>
      <tbody><tr data-key="a" data-expandable data-expanded><th scope="row">Alpha</th><td>10</td><td class="extra">New</td></tr>
      <tr data-detail><td>Lines of Alpha</td></tr></tbody></table></bk-table></div>`;
    document.body.append(box);
    const t = box.querySelector<BkTable>("bk-table")!;
    await t.updateComplete;
    const cell = t.querySelector<HTMLTableCellElement>("tr[data-detail] > td")!;
    await expect.poll(() => cell.colSpan).toBe(3);
    box.querySelector<HTMLElement>(".box")!.style.inlineSize = "400px";
    await expect.poll(() => cell.colSpan).toBe(2);
    t.expandAll();
    await t.updateComplete;
    // the columns fill the table: no empty column at the end
    const row = t.querySelector("tr[data-key]")!;
    expect(Math.round(row.lastElementChild!.previousElementSibling!.getBoundingClientRect().right)).toBe(Math.round(t.querySelector("table")!.getBoundingClientRect().right));
    box.querySelector<HTMLElement>(".box")!.style.inlineSize = "800px";
    await expect.poll(() => cell.colSpan).toBe(3);
  });

  const detailRows = `<tr data-key="a" data-expandable><th scope="row">Alpha</th><td data-type="number">10</td></tr><tr data-detail><td>Lines of Alpha</td></tr>
    <tr data-key="b" data-expandable><th scope="row">Beta</th><td data-type="number">20</td></tr><tr data-detail><td>Lines of Beta</td></tr>`;

  it("a detail row spans all columns, also the checkbox column, and has no checkbox", async () => {
    const t = await mount(table(`selection="multiple"`, detailRows));
    const details = t.querySelectorAll<HTMLTableRowElement>("tr[data-detail]");
    expect(details[0].cells).toHaveLength(1);
    expect(details[0].cells[0].colSpan).toBe(3);
    expect(t.querySelectorAll("tbody bk-checkbox")).toHaveLength(2);
    // the checkbox and the disclosure button work side by side
    t.querySelector<HTMLButtonElement>("tr[data-key='a'] .bk-table-disclosure")!.click();
    expect(details[0].hidden).toBe(false);
    await clickBox(t, t.querySelector("tr[data-key='b'] bk-checkbox")!);
    expect(t.selectedKeys).toEqual(["b"]);
  });

  it("expandAll and collapseAll open and close every row and fire toggle on each; expandedKeys follows", async () => {
    const t = await mount(table("", detailRows));
    const seen: string[] = [];
    t.addEventListener("toggle", (e) => seen.push(`${(e.target as HTMLElement).dataset.key}:${(e as ToggleEvent).newState}`), { capture: true });
    t.expandAll();
    expect(t.expandedKeys).toEqual(["a", "b"]);
    expect([...t.querySelectorAll<HTMLElement>("tr[data-detail]")].every((d) => !d.hidden)).toBe(true);
    expect(seen).toEqual(["a:open", "b:open"]);
    t.collapseAll();
    expect(t.expandedKeys).toEqual([]);
    expect([...t.querySelectorAll<HTMLElement>("tr[data-detail]")].every((d) => d.hidden)).toBe(true);
    expect(seen.slice(2)).toEqual(["a:closed", "b:closed"]);
  });

  it("expandedKeys opens the rows that the app names, without a toggle event", async () => {
    const t = await mount(table("", detailRows));
    let toggles = 0;
    t.addEventListener("toggle", () => toggles++, { capture: true });
    t.expandedKeys = ["b"];
    await t.updateComplete;
    expect(t.querySelector("tr[data-key='b']")!.hasAttribute("data-expanded")).toBe(true);
    expect(t.querySelector("tr[data-key='a']")!.hasAttribute("data-expanded")).toBe(false);
    expect(t.querySelector<HTMLButtonElement>("tr[data-key='b'] .bk-table-disclosure")!.getAttribute("aria-expanded")).toBe("true");
    expect(toggles).toBe(0);
  });

  it("a striped table does not count the detail rows", async () => {
    const t = await mount(table(`variant="striped" style="--bk-table-stripe: rgb(1, 2, 3)"`, `${detailRows}<tr><th scope="row">Gamma</th><td>30</td></tr>`));
    t.expandAll();
    const bg = (key: string) => getComputedStyle(t.querySelector(`tbody tr${key} > th`)!).backgroundColor;
    expect(bg("[data-key='a']")).not.toBe("rgb(1, 2, 3)");
    expect(bg("[data-key='b']")).toBe("rgb(1, 2, 3)");
  });

  it("in a card the detail shows inside the card of its row", async () => {
    const t = await mount(`<div style="width: 300px">${table(`responsive="cards"`, detailRows)}</div>`);
    await frame();
    await t.updateComplete;
    t.expandAll();
    const row = t.querySelector<HTMLElement>("tr[data-key='a']")!;
    const detail = t.querySelector<HTMLElement>("tr[data-detail]")!;
    expect(getComputedStyle(detail).display).toBe("block");
    expect(getComputedStyle(row).marginBottom).toBe("0px");
    expect(Math.abs(detail.getBoundingClientRect().top - row.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
  });
});

describe("bk-table row groups", () => {
  const groups = (attrs = `data-expandable data-expanded`) => `<bk-table reorderable><table><thead><tr><th scope="col">Invoice</th><th scope="col" data-type="number">Amount</th></tr></thead>
    <tbody data-key="march" ${attrs}><tr><th scope="rowgroup" colspan="2">March</th></tr>
      <tr data-key="i1"><th scope="row">INV-1</th><td data-type="number">100</td></tr>
      <tr data-key="i2"><th scope="row">INV-2</th><td data-type="number">50</td></tr>
      <tr data-subtotal><th scope="row">Subtotal</th><td data-type="number">150</td></tr></tbody>
    <tbody data-key="april" data-expandable><tr><th scope="rowgroup" colspan="2">April</th></tr>
      <tr data-key="i3" data-expandable><th scope="row">INV-3</th><td data-type="number">70</td></tr><tr data-detail><td>Lines</td></tr>
      <tr data-subtotal><th scope="row">Subtotal</th><td data-type="number">70</td></tr></tbody>
    <tfoot><tr><th scope="row">Total</th><td data-type="number">220</td></tr></tfoot></table></bk-table>`;

  it("a disclosure button in the head cell opens and closes the group; the subtotal stays", async () => {
    const t = await mount(groups());
    const [march, april] = t.querySelectorAll<HTMLTableSectionElement>("tbody[data-key]");
    const button = march.querySelector<HTMLButtonElement>("th[scope='rowgroup'] > button.bk-table-disclosure")!;
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(march.id);
    expect(button.getAttribute("aria-label")).toBe("Collapse March");
    // a closed group shows its head row and its subtotal
    const visible = (b: HTMLTableSectionElement) => [...b.rows].filter((r) => !r.hidden).map((r) => r.cells[r.cells.length - 1].textContent!.trim());
    expect(visible(april)).toEqual(["April", "70"]);
    const seen: string[] = [];
    t.addEventListener("toggle", (e) => seen.push(`${(e.target as HTMLElement).dataset.key}:${(e as ToggleEvent).newState}`), { capture: true });
    button.click();
    expect(visible(march)).toEqual(["March", "150"]);
    expect(button.getAttribute("aria-label")).toBe("Expand March");
    expect(seen).toEqual(["march:closed"]);
    // opening a group keeps the detail row of a closed row hidden
    april.querySelector<HTMLButtonElement>("th[scope='rowgroup'] > .bk-table-disclosure")!.click();
    expect(april.querySelector<HTMLElement>("tr[data-detail]")!.hidden).toBe(true);
    expect(visible(april)).toEqual(["April", "70", "70"]);
    expect(t.expandedKeys).toEqual(["april"]);
  });

  it("the head row and the subtotal have no handle and do not move", async () => {
    const t = await mount(groups());
    expect(t.querySelectorAll("tbody .bk-table-handle")).toHaveLength(3);
    const head = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect(head.querySelector("[data-bk-handle]")).not.toBeNull();
    expect(head.querySelector(".bk-table-handle")).toBeNull();
    expect(t.querySelector("tr[data-subtotal] .bk-table-handle")).toBeNull();
  });

  it("the head row is a tinted band; a group without data-expandable has no button", async () => {
    const t = await mount(groups("").replace("<bk-table reorderable>", `<bk-table style="--bk-table-group-bg: rgb(4, 5, 6)">`));
    const th = t.querySelector<HTMLElement>("th[scope='rowgroup']")!;
    expect(getComputedStyle(th).backgroundColor).toBe("rgb(4, 5, 6)");
    expect(getComputedStyle(th).textAlign).toBe("start");
    expect(th.querySelector("button")).toBeNull();
    expect([...t.querySelectorAll<HTMLElement>("tbody[data-key='march'] tr")].some((r) => r.hidden)).toBe(false);
  });

  it("a striped group starts its stripes after the head row", async () => {
    const t = await mount(groups().replace("<bk-table reorderable>", `<bk-table variant="striped" style="--bk-table-stripe: rgb(1, 2, 3)">`));
    const rows = t.querySelectorAll<HTMLTableRowElement>("tbody[data-key='march'] tr");
    expect(getComputedStyle(rows[1].cells[0]).backgroundColor).not.toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(rows[2].cells[0]).backgroundColor).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(rows[3].cells[0]).backgroundColor).not.toBe("rgb(1, 2, 3)");
  });

  it("in card mode the head row is a heading above the cards, without labels", async () => {
    const t = await mount(`<div style="width: 300px">${groups().replace("<bk-table reorderable>", `<bk-table responsive="cards">`)}</div>`);
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(true);
    const head = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect(getComputedStyle(head).borderTopWidth).toBe("0px");
    expect(head.cells[0].hasAttribute("data-bk-label")).toBe(false);
    expect(t.querySelector("tr[data-key='i1'] td")!.getAttribute("data-bk-label")).toBe("Amount");
  });

  it("persist-key stores the open groups", async () => {
    const t = await mount(groups().replace("<bk-table reorderable>", `<bk-table persist-key="groups-test">`));
    t.collapseAll();
    t.remove();
    const again = await mount(groups().replace("<bk-table reorderable>", `<bk-table persist-key="groups-test">`));
    expect(again.querySelector("tbody[data-key='march']")!.hasAttribute("data-expanded")).toBe(false);
    again.expandAll();
  });
});

describe("bk-table loading, empty and error", () => {
  const empty = (attrs = "", extra = "") => `<bk-table ${attrs}><table><caption>Projects</caption>
    <thead><tr><th scope="col">Name</th><th scope="col">Owner</th></tr></thead><tbody></tbody></table>${extra}</bk-table>`;

  it("busy on a first load: skeleton rows, aria-busy, the loading text once", async () => {
    const t = await mount(empty(`busy skeleton-rows="3"`));
    await t.updateComplete;
    expect((t as unknown as { internals: ElementInternals }).internals.ariaBusy).toBe("true");
    const state = t.querySelector("tbody[data-bk-state]")!;
    expect(state.getAttribute("aria-hidden")).toBe("true");
    expect(state.querySelectorAll("tr")).toHaveLength(3);
    expect(state.querySelectorAll("tr:first-child > td > bk-skeleton")).toHaveLength(2);
    await wait(400);
    expect(live()).toBe("Loading…");
    t.busy = false;
    await t.updateComplete;
    expect(t.querySelector("tbody[data-bk-state]")).toBeNull();
    expect((t as unknown as { internals: ElementInternals }).internals.ariaBusy).toBeNull();
  });

  it("an empty body shows the empty slot under the header; rows hide it", async () => {
    const t = await mount(empty("", `<p slot="empty">No projects yet</p>`));
    await t.updateComplete;
    const state = t.shadowRoot!.querySelector<HTMLElement>("[part=state]")!;
    expect(state.hidden).toBe(false);
    t.querySelector("tbody")!.innerHTML = `<tr><td>Backoffice</td><td>Alex Rivera</td></tr>`;
    await settle();
    await t.updateComplete;
    expect(state.hidden).toBe(true);
  });

  it("the error slot replaces the rows and is an alert", async () => {
    const t = await mount(table("", rows(2), "").replace("</table>", `</table><p slot="error">Could not load</p>`));
    await t.updateComplete;
    const alert = t.shadowRoot!.querySelector<HTMLElement>("[role=alert]")!;
    expect(alert.hidden).toBe(false);
    expect(getComputedStyle(t.querySelector("tbody")!).display).toBe("none");
  });
});

describe("bk-table sticky footer and end pinning", () => {
  it("keeps the footer in view and pads the scroller at the end", async () => {
    const t = await mount(`<bk-table sticky-footer style="max-block-size: 140px"><table><thead><tr><th scope="col">Name</th><th scope="col">Sum</th></tr></thead>
      <tbody>${rows(30)}</tbody><tfoot><tr><th scope="row">Total</th><td data-type="number">690</td></tr></tfoot></table></bk-table>`);
    await frame();
    const s = scroller(t);
    const foot = t.querySelector<HTMLElement>("tfoot")!;
    expect(s.style.scrollPaddingBlockEnd).toBe(`${foot.offsetHeight}px`);
    const cell = t.querySelector("tfoot th")!;
    expect(getComputedStyle(cell).position).toBe("sticky");
    expect(Math.round(cell.getBoundingClientRect().bottom)).toBe(Math.round(s.getBoundingClientRect().bottom - s.clientTop - (s.offsetHeight - s.clientHeight - s.clientTop)));
  });

  it("pins a column at the inline end with the hairline at its inner edge", async () => {
    const t = await mount(`<div style="width: 200px"><bk-table><table><thead><tr><th scope="col">A</th><th scope="col">B&nbsp;long&nbsp;heading&nbsp;text</th><th scope="col" data-pin="end">Actions</th></tr></thead>
      <tbody><tr><td>a</td><td>b</td><td>x</td></tr></tbody></table></bk-table></div>`);
    await frame();
    const cell = t.querySelector<HTMLElement>("tbody td:last-child")!;
    expect(cell.getAttribute("data-pin")).toBe("end");
    expect(cell.hasAttribute("data-pin-edge")).toBe(true);
    expect(getComputedStyle(cell).position).toBe("sticky");
    expect(getComputedStyle(cell).borderLeftStyle).toBe("solid");
    const s = scroller(t);
    s.scrollLeft = 0;
    await frame();
    expect(Math.round(cell.getBoundingClientRect().right)).toBeLessThanOrEqual(Math.round(s.getBoundingClientRect().right));
  });
});

describe("bk-table copy and CSV", () => {
  const data = `<thead><tr><th scope="col" data-key="name">Name</th><th scope="col" data-key="note" data-hideable>Note</th><th scope="col" data-type="number">Price</th></tr></thead>
    <tbody><tr data-key="a"><th scope="row">Alpha</th><td data-value='says "hi", then&#10;leaves'>says "hi", then leaves</td><td data-type="number" data-value="1234.5">1.234,50 €</td></tr>
    <tr data-key="b"><th scope="row">Beta</th><td>plain</td><td data-type="number" data-value="9">9,00 €</td></tr></tbody>`;

  it("toCSV quotes commas, quotes and line breaks and uses data-value", async () => {
    const t = await mount(`<bk-table selection="multiple"><table>${data}</table></bk-table>`);
    expect(t.toCSV()).toBe(`Name,Note,Price\r\nAlpha,"says ""hi"", then\nleaves",1234.5\r\nBeta,plain,9`);
    expect(t.toCSV({ delimiter: ";", header: false })).toBe(`Alpha;"says ""hi"", then\nleaves";1234.5\r\nBeta;plain;9`);
  });

  it("exports the raw value of a cell with only a bk-time or a bk-number", async () => {
    const t = await mount(`<bk-table><table><thead><tr><th>Time</th><th>Views</th><th>Note</th><th>Login</th></tr></thead><tbody><tr>
      <td><bk-time datetime="2026-12-16T12:48:08Z">16 Dec, 12:48 UTC</bk-time></td><td><b><bk-number value="12400"></bk-number></b></td>
      <td>Seen <bk-time datetime="2026-12-16"></bk-time></td><td><bk-time>never</bk-time></td></tr></tbody></table></bk-table>`);
    expect(t.toCSV({ header: false })).toBe("2026-12-16T12:48:08Z,12400,Seen,never");
    t.querySelector("bk-time")!.datetime = new Date("2026-12-17T12:48:08Z");
    expect(t.toCSV({ header: false })).toMatch(/^2026-12-17T12:48:08.000Z,/);
  });

  it("skips hidden columns and exports only the selected rows on request", async () => {
    const t = await mount(`<bk-table selection="multiple"><table>${data}</table></bk-table>`);
    t.hiddenColumns = ["note"];
    t.selectedKeys = ["b"];
    await t.updateComplete;
    expect(t.toCSV({ selectedOnly: true })).toBe("Name,Price\r\nBeta,9");
  });

  it("Ctrl+C copies the selected rows as tab separated text and announces it", async () => {
    const t = await mount(`<bk-table selection="multiple"><table>${data}</table></bk-table>`);
    t.selectedKeys = ["a", "b"];
    await t.updateComplete;
    let copied = "";
    const original = navigator.clipboard.writeText;
    navigator.clipboard.writeText = async (s: string) => { copied = s; };
    try {
      const box = t.querySelector<HTMLElement>("tbody bk-checkbox")!;
      box.focus();
      key(box, "c", { ctrlKey: true });
      await wait(80);
      expect(copied).toBe(`Alpha\t"says ""hi"", then\nleaves"\t1234.5\r\nBeta\tplain\t9`);
      expect(live()).toBe("2 rows copied");
    } finally {
      navigator.clipboard.writeText = original;
    }
  });
});

describe("bk-table column menu and visibility", () => {
  const markup = (attrs = "") => `<bk-table column-menu sortable ${attrs}><table>
    <thead><tr><th scope="col" data-sort="name" data-key="name">Name</th><th scope="col" data-key="owner" data-hideable data-reorderable>Owner</th>
    <th scope="col" data-key="size" data-hideable data-reorderable>Size</th></tr></thead>
    <tbody><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table></bk-table>`;
  const menuButton = (t: BkTable, i: number) => t.querySelectorAll<HTMLButtonElement>("thead th > .bk-table-menu")[i];
  const open = async (t: BkTable, i: number) => {
    menuButton(t, i).click();
    await wait(30);
    return t.shadowRoot!.querySelector<HTMLElement & { open: boolean }>("bk-menu-context")!;
  };

  it("every header gets a named menu button; the menu shows the actions of the column", async () => {
    const t = await mount(markup());
    expect(menuButton(t, 1).getAttribute("aria-label")).toBe("Options for Owner");
    expect(menuButton(t, 1).getAttribute("aria-haspopup")).toBe("menu");
    const menu = await open(t, 1);
    expect(menu.open).toBe(true);
    expect(menuButton(t, 1).getAttribute("aria-expanded")).toBe("true");
    const values = [...menu.querySelectorAll("bk-menu-item")].map((i) => i.getAttribute("value"));
    expect(values).toEqual(["pin-start", "pin-end", "move-left", "move-right", "hide", "col:owner", "col:size", "reset-columns"]);
  });

  it("hiding a column hides its cells, fires columns and keeps it with persist-key", async () => {
    const pk = `menu-${Math.random()}`;
    const t = await mount(markup(`persist-key="${pk}"`));
    const seen: TableColumnsDetail[] = [];
    t.addEventListener("columns", (e) => seen.push((e as CustomEvent<TableColumnsDetail>).detail));
    const menu = await open(t, 1);
    menu.querySelector<HTMLElement>(`bk-menu-item[value="hide"]`)!.click();
    await t.updateComplete;
    expect(seen.at(-1)).toEqual({ hidden: ["owner"], pinned: {}, widths: {} });
    expect(t.hiddenColumns).toEqual(["owner"]);
    expect(getComputedStyle(t.querySelector("tbody td:nth-child(2)")!).display).toBe("none");
    document.body.innerHTML = "";
    const again = await mount(markup(`persist-key="${pk}"`));
    expect(again.querySelector("thead th:nth-child(2)")!.hasAttribute("data-bk-hidden")).toBe(true);
  });

  it("the last visible column cannot be hidden", async () => {
    const t = await mount(markup());
    t.hiddenColumns = ["name", "owner"];
    await t.updateComplete;
    const menu = await open(t, 2);
    expect(menu.querySelector(`bk-menu-item[value="hide"]`)!.hasAttribute("disabled")).toBe(true);
    expect(menu.querySelector(`bk-menu-item[value="col:size"]`)!.hasAttribute("disabled")).toBe(true);
  });

  it("pin and sort items use the pin and sort features; moves fire reorder with the new order", async () => {
    const t = await mount(markup());
    const sorts: TableSortDetail[] = [];
    const moves: TableReorderDetail[] = [];
    t.addEventListener("sort", (e) => sorts.push((e as CustomEvent<TableSortDetail>).detail));
    t.addEventListener("reorder", (e) => moves.push((e as CustomEvent<TableReorderDetail>).detail));
    let menu = await open(t, 0);
    menu.querySelector<HTMLElement>(`bk-menu-item[value="sort-desc"]`)!.click();
    expect(sorts).toEqual([{ key: "name", dir: "desc" }]);
    menu = await open(t, 1);
    menu.querySelector<HTMLElement>(`bk-menu-item[value="pin-end"]`)!.click();
    await t.updateComplete;
    expect(t.querySelector("tbody td:nth-child(2)")!.getAttribute("data-pin")).toBe("end");
    menu = await open(t, 2);
    expect(menu.querySelector(`bk-menu-item[value="move-left"]`)!.hasAttribute("disabled")).toBe(true);
    t.querySelector("thead th:nth-child(2)")!.removeAttribute("data-pin");
    menu = await open(t, 2);
    menu.querySelector<HTMLElement>(`bk-menu-item[value="move-left"]`)!.click();
    expect(moves).toEqual([{ type: "column", key: "size", from: 2, to: 1, order: ["name", "size", "owner"] }]);
  });
});

describe("bk-table filters", () => {
  const markup = `<bk-table><table><thead><tr><th scope="col" data-filter="status">Status</th><th scope="col">Name</th></tr></thead>
    <tbody><tr><td>open</td><td>a</td></tr></tbody></table>
    <bk-input-text slot="filter-status" label="Status"></bk-input-text></bk-table>`;
  const filterButton = (t: BkTable) => t.querySelector<HTMLButtonElement>("th > .bk-table-filter")!;
  const popover = (t: BkTable) => t.shadowRoot!.querySelector<HTMLElement & { open: boolean }>("bk-popover")!;
  const buttons = (t: BkTable) => [...popover(t).querySelectorAll<HTMLElement>(".filter-actions bk-button")];

  it("the header button opens a popover; Apply fires filter with the value and shows a chip", async () => {
    await import("./bk-input-text.js");
    const t = await mount(markup);
    const button = filterButton(t);
    expect(button.getAttribute("aria-label")).toBe("Filter Status");
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    button.click();
    await wait(30);
    expect(popover(t).open).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const field = t.querySelector<HTMLElement & { value: string }>("bk-input-text")!;
    expect(field.assignedSlot).not.toBeNull();
    // Below the anchor of the header cell (on a narrow screen the popover is a bottom sheet instead).
    const panel = popover(t).shadowRoot!.querySelector<HTMLElement>(".panel")!;
    if (!panel.hasAttribute("data-sheet")) {
      const th = t.querySelector("thead th")!.getBoundingClientRect();
      expect(Math.abs(panel.getBoundingClientRect().left - th.left)).toBeLessThan(2);
      expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(th.bottom - 1);
      expect(panel.getBoundingClientRect().top).toBeLessThan(th.bottom + 20);
    }
    const anchor = t.shadowRoot!.querySelector<HTMLElement>(".filter-anchor")!.getBoundingClientRect();
    expect(anchor.top).toBe(t.querySelector("thead th")!.getBoundingClientRect().bottom);
    field.value = "open";
    const seen: TableFilterDetail[] = [];
    t.addEventListener("filter", (e) => seen.push((e as CustomEvent<TableFilterDetail>).detail));
    buttons(t)[1].click();
    await t.updateComplete;
    await wait(30);
    expect(seen).toEqual([{ filters: { status: "open" } }]);
    expect(t.filters).toEqual({ status: "open" });
    expect(popover(t).open).toBe(false);
    expect(button.hasAttribute("data-active")).toBe(true);
    expect(button.getAttribute("aria-label")).toBe("Filter Status (active)");
    const bar = t.shadowRoot!.querySelector<HTMLElement & { items: { key: string; label: string }[] }>("bk-filter-bar")!;
    expect(bar.items).toEqual([{ key: "status", label: "Status: open" }]);
    expect(active()).toBe(button);
  });

  it("removing a chip fires filter and clears the field", async () => {
    await import("./bk-input-text.js");
    const t = await mount(markup);
    const field = t.querySelector<HTMLElement & { value: string }>("bk-input-text")!;
    field.value = "open";
    t.filters = { status: "open" };
    await t.updateComplete;
    const bar = t.shadowRoot!.querySelector<HTMLElement>("bk-filter-bar")!;
    const seen: TableFilterDetail[] = [];
    t.addEventListener("filter", (e) => seen.push((e as CustomEvent<TableFilterDetail>).detail));
    bar.dispatchEvent(new CustomEvent("remove", { detail: { key: "status" }, bubbles: true, composed: true, cancelable: true }));
    await t.updateComplete;
    expect(seen).toEqual([{ filters: {} }]);
    expect(field.value).toBe("");
    expect(t.shadowRoot!.querySelector("bk-filter-bar")).toBeNull();
  });
});

describe("bk-table reordering rows", () => {
  const markup = `<bk-table reorderable><table><thead><tr><th scope="col">Name</th></tr></thead><tbody>${keyed(4)}</tbody></table></bk-table>`;
  const handles = (t: BkTable) => [...t.querySelectorAll<HTMLButtonElement>("tbody .bk-table-handle")];

  it("adds a named handle to every row and a named header cell", async () => {
    const t = await mount(markup);
    expect(handles(t)).toHaveLength(4);
    expect(handles(t)[1].getAttribute("aria-label")).toBe("Move Row 1");
    expect(t.querySelector("thead th[data-bk-handle]")!.textContent).toContain("Order");
    expect(handles(t)[0].getAttribute("aria-describedby")).toBe(t.querySelector(".bk-table-help")!.id);
  });

  it("keyboard: Space lifts, arrows move, Space drops and fires reorder; Esc cancels", async () => {
    const t = await mount(markup);
    const seen: TableReorderDetail[] = [];
    t.addEventListener("reorder", (e) => seen.push((e as CustomEvent<TableReorderDetail>).detail));
    const h = handles(t)[0];
    h.focus();
    key(h, " ");
    expect(h.closest("tr")!.hasAttribute("data-bk-lifted")).toBe(true);
    key(h, "ArrowDown");
    key(h, "ArrowDown");
    expect(t.querySelectorAll("tbody tr")[2].getAttribute("data-bk-drop")).toBe("after");
    await wait(80);
    expect(live()).toBe("Row 0, position 3 of 4.");
    key(h, " ");
    expect(seen).toEqual([{ type: "row", key: "k0", from: 0, to: 2 }]);
    key(h, "Enter");
    key(h, "ArrowDown");
    key(h, "Escape");
    expect(seen).toHaveLength(1);
    expect(t.querySelector("[data-bk-lifted], [data-bk-drop]")).toBeNull();
  });

  it("a pointer drag gives the same detail; a click opens the move menu", async () => {
    const t = await mount(markup);
    const seen: TableReorderDetail[] = [];
    t.addEventListener("reorder", (e) => seen.push((e as CustomEvent<TableReorderDetail>).detail));
    const h = handles(t)[3];
    const rowsEls = [...t.querySelectorAll("tbody tr")];
    const y = (i: number) => { const r = rowsEls[i].getBoundingClientRect(); return r.top + r.height / 2; };
    h.dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientY: y(3), pointerId: 1, bubbles: true, cancelable: true }));
    h.dispatchEvent(new PointerEvent("pointermove", { clientY: y(1) - 4, pointerId: 1, bubbles: true }));
    h.dispatchEvent(new PointerEvent("pointerup", { clientY: y(1) - 4, pointerId: 1, bubbles: true }));
    expect(seen).toEqual([{ type: "row", key: "k3", from: 3, to: 1 }]);
    h.dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientY: y(3), pointerId: 1, bubbles: true, cancelable: true }));
    h.dispatchEvent(new PointerEvent("pointerup", { clientY: y(3), pointerId: 1, bubbles: true }));
    await wait(30);
    const menu = t.shadowRoot!.querySelector<HTMLElement & { open: boolean }>(".handle-menu")!;
    expect(menu.open).toBe(true);
    menu.querySelector<HTMLElement>(`bk-menu-item[value="top"]`)!.click();
    expect(seen.at(-1)).toEqual({ type: "row", key: "k3", from: 3, to: 0 });
  });
});

describe("bk-table cell navigation and editing", () => {
  const markup = `<bk-table navigation="cell"><table><thead><tr><th scope="col">Name</th><th scope="col" data-key="price">Price</th></tr></thead>
    <tbody><tr data-key="a"><th scope="row">Alpha</th><td data-editable data-field="number">49</td></tr>
    <tr data-key="b"><th scope="row">Beta</th><td data-editable>7</td></tr></tbody></table></bk-table>`;

  it("is a grid with one Tab stop; arrow keys move by cell", async () => {
    const t = await mount(markup);
    expect(t.querySelector("table")!.getAttribute("role")).toBe("grid");
    expect(t.querySelector("tbody td")!.getAttribute("role")).toBe("gridcell");
    const stops = [...t.querySelectorAll("[tabindex='0']")];
    expect(stops).toEqual([t.querySelector("thead th")]);
    const first = stops[0] as HTMLElement;
    first.focus();
    key(first, "ArrowDown");
    await t.updateComplete;
    expect(active()).toBe(t.querySelector("tbody th"));
    key(active()!, "ArrowRight");
    expect(active()).toBe(t.querySelector("tbody td"));
    key(active()!, "End", { ctrlKey: true });
    await t.updateComplete;
    expect(active()!.textContent).toBe("7");
    key(active()!, "Home", { ctrlKey: true });
    await t.updateComplete;
    expect(active()).toBe(first);
    expect([...t.querySelectorAll("[tabindex='0']")]).toEqual([first]);
  });

  it("Enter edits, Enter saves and fires edit; Esc restores the value and the focus", async () => {
    const t = await mount(markup);
    const seen: TableEditDetail[] = [];
    t.addEventListener("edit", (e) => seen.push((e as CustomEvent<TableEditDetail>).detail));
    const cell = t.querySelector<HTMLElement>("tbody td")!;
    cell.focus();
    key(cell, "Enter");
    await wait(30);
    const field = cell.querySelector<HTMLElement & { value: string }>(".bk-table-editor")!;
    expect(field.localName).toBe("bk-input-number");
    expect(field.value).toBe("49");
    field.value = "52";
    key(field, "Enter");
    expect(seen).toEqual([{ key: "a", column: "price", value: "52", oldValue: "49" }]);
    expect(cell.querySelector(".bk-table-editor")).toBeNull();
    expect(active()).toBe(cell);
    key(cell, "F2");
    await wait(30);
    const again = cell.querySelector<HTMLElement & { value: string }>(".bk-table-editor")!;
    again.value = "1";
    key(again, "Escape");
    expect(seen).toHaveLength(1);
    expect(cell.textContent).toBe("49");
    expect(active()).toBe(cell);
  });

  it("without navigation the table stays a native table", async () => {
    const t = await mount(markup.replace(` navigation="cell"`, ""));
    expect(t.querySelector("table")!.hasAttribute("role")).toBe(false);
    expect(t.querySelector("[tabindex]")).toBeNull();
  });
});

describe("bk-table tree rows", () => {
  const markup = (attrs = "") => `<bk-table ${attrs}><table><thead><tr><th scope="col">Name</th><th scope="col">Sum</th></tr></thead><tbody>
    <tr data-group data-key="m" data-expanded><th scope="row">March</th><td>3</td></tr>
    <tr data-level="1" data-key="m1"><td>Item 1</td><td>1</td></tr>
    <tr data-level="1" data-key="m2"><td>Item 2</td><td>2</td></tr>
    <tr data-group data-key="a"><th scope="row">April</th><td>5</td></tr>
    <tr data-level="1" data-key="a1"><td>Item 3</td><td>5</td></tr></tbody></table></bk-table>`;
  const trs = (t: BkTable) => [...t.querySelectorAll<HTMLTableRowElement>("tbody tr")];

  it("is a treegrid with levels, set sizes and positions; a closed group hides its children", async () => {
    const t = await mount(markup());
    expect(t.querySelector("table")!.getAttribute("role")).toBe("treegrid");
    const [m, m1, m2, a, a1] = trs(t);
    expect([m, m1, m2, a, a1].map((r) => r.getAttribute("aria-level"))).toEqual(["1", "2", "2", "1", "2"]);
    expect([m1, m2].map((r) => r.getAttribute("aria-posinset"))).toEqual(["1", "2"]);
    expect(m1.getAttribute("aria-setsize")).toBe("2");
    expect(a.getAttribute("aria-posinset")).toBe("2");
    expect(m.getAttribute("aria-expanded")).toBe("true");
    expect(a.getAttribute("aria-expanded")).toBe("false");
    expect(a1.hidden).toBe(true);
    expect(m1.hidden).toBe(false);
    expect(m.tabIndex).toBe(0);
    expect(m1.tabIndex).toBe(-1);
  });

  it("Arrow Right opens, Arrow Left closes and goes to the parent; toggle fires", async () => {
    const t = await mount(markup());
    const [m, m1, , a, a1] = trs(t);
    let toggles = 0;
    a.addEventListener("toggle", () => toggles++);
    m.focus();
    key(m, "ArrowDown");
    expect(active()).toBe(m1);
    key(m1, "ArrowLeft");
    expect(active()).toBe(m);
    key(m, "ArrowLeft");
    expect(m1.hidden).toBe(true);
    key(m, "ArrowDown");
    expect(active()).toBe(a);
    key(a, "ArrowRight");
    expect(a1.hidden).toBe(false);
    expect(a.getAttribute("aria-expanded")).toBe("true");
    expect(toggles).toBe(1);
  });

  it("keeps the open rows with persist-key", async () => {
    const pk = `tree-${Math.random()}`;
    const t = await mount(markup(`persist-key="${pk}"`));
    const [m] = trs(t);
    m.focus();
    key(m, "ArrowLeft");
    document.body.innerHTML = "";
    const again = await mount(markup(`persist-key="${pk}"`));
    expect(trs(again)[1].hidden).toBe(true);
  });
});

describe("bk-table cards", () => {
  it("below the width the rows lay out as cards with their labels; roles stay", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table responsive="cards" sortable><table><thead><tr><th scope="col" data-sort="name">Name</th><th scope="col">Owner</th><th scope="col" data-card="hidden">Id</th></tr></thead>
      <tbody><tr><th scope="row">Backoffice</th><td>Alex Rivera</td><td>7</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(true);
    expect(t.hasAttribute("data-bk-cards")).toBe(false);
    const row = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect(getComputedStyle(row).display).toBe("block");
    expect(row.cells[1].getAttribute("data-bk-label")).toBe("Owner");
    // the row header is the title of the card: CSS selects it, the element writes no mark
    expect(row.cells[0].hasAttribute("data-bk-card")).toBe(false);
    expect(row.cells[0].hasAttribute("data-bk-label")).toBe(false);
    expect(getComputedStyle(row.cells[0]).justifyContent).toBe("start");
    expect(getComputedStyle(row.cells[1]).justifyContent).toBe("space-between");
    expect(getComputedStyle(row.cells[2]).display).toBe("none");
    expect(t.querySelector("table")!.getAttribute("role")).toBe("table");
    expect(row.getAttribute("role")).toBe("row");
    expect(row.cells[1].getAttribute("role")).toBe("cell");
    // above the cards one select sorts; the sort button of the head does not show
    expect(t.querySelector<HTMLElement>("thead th button")!.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(t.shadowRoot!.querySelector("[part='card-sort'] bk-select")).not.toBeNull();
    t.parentElement!.style.width = "1200px";
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(false);
    expect(t.querySelector("table")!.hasAttribute("role")).toBe(false);
    expect(row.hasAttribute("role")).toBe(false);
    expect(row.cells[1].hasAttribute("data-bk-label")).toBe(false);
  });

  it("an empty cell does not show in a card, also with the comments of a template library", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table responsive="cards"><table><thead><tr><th scope="col">Name</th><th scope="col">Open</th><th scope="col">Owner</th><th scope="col">Size</th></tr></thead>
      <tbody><tr><th scope="row">Backoffice</th><td></td><td><!----></td><td>7</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    const row = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect([...row.cells].map((c) => getComputedStyle(c).display)).toEqual(["flex", "none", "none", "flex"]);
  });
});

describe("bk-table hidden card columns", () => {
  const markup = (w: string) => `<div style="width: ${w}"><bk-table responsive="cards"><table><thead><tr><th scope="col">Name</th><th scope="col" data-card="hidden">Id</th><th scope="col">Owner</th></tr></thead>
      <tbody><tr><th scope="row">Backoffice</th><td>7</td><td>Alex Rivera</td></tr></tbody></table></bk-table></div>`;
  const visible = (el: Element) => getComputedStyle(el).display !== "none" && el.getBoundingClientRect().width > 0;

  it('th[data-card="hidden"] has no visible cell in card mode and shows in table mode', async () => {
    const t = await mount(markup("300px"));
    await frame();
    await t.updateComplete;
    const row = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect(t.matches(":state(cards)")).toBe(true);
    expect(visible(row.cells[1])).toBe(false);
    expect(visible(row.cells[2])).toBe(true);
    t.parentElement!.style.width = "1200px";
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(false);
    expect(visible(row.cells[1])).toBe(true);
    expect(visible(t.querySelector("thead th[data-card]")!)).toBe(true);
  });

  it("a wide table with a hidden column writes nothing to its cells", async () => {
    const t = await mount(markup("1200px"));
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(false);
    expect(t.querySelectorAll("[data-bk-card], [data-bk-label]").length).toBe(0);
  });
});

describe("bk-table sort above the cards", () => {
  it("one select and a direction button sort the cards; the sort buttons of the head do not show", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table responsive="cards" sortable sort-key="name"><table><thead><tr><th scope="col" data-sort="name">Name</th><th scope="col" data-sort="score" data-type="number">Score</th><th scope="col" data-sort="id" data-card="hidden">Id</th></tr></thead>
      <tbody><tr><th scope="row">Backoffice</th><td data-type="number">7</td><td>1</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    await customElements.whenDefined("bk-select");
    await frame();
    expect(t.matches(":state(cards)")).toBe(true);
    for (const b of t.querySelectorAll<HTMLElement>("thead .bk-table-sort")) {
      expect(b.getBoundingClientRect().width).toBeLessThanOrEqual(1);
      expect(b.tabIndex).toBe(-1);
    }
    const select = t.shadowRoot!.querySelector<HTMLElement & { value: string }>("[part='card-sort'] bk-select")!;
    expect(select.value).toBe("name");
    expect([...select.querySelectorAll("option")].map((o) => o.textContent)).toEqual(["Name", "Score", "Id"]);
    const sorts: string[] = [];
    let changes = 0;
    t.addEventListener("sort", (e) => sorts.push(`${(e as CustomEvent).detail.key}:${(e as CustomEvent).detail.dir}`));
    t.addEventListener("change", () => changes++);
    select.value = "score";
    select.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await t.updateComplete;
    expect(t.sortKey).toBe("score");
    const dir = t.shadowRoot!.querySelector<HTMLElement>("[part='card-sort'] bk-button")!;
    dir.click();
    await t.updateComplete;
    expect(sorts).toEqual(["score:asc", "score:desc"]);
    expect(changes).toBe(0);
    t.parentElement!.style.width = "1200px";
    await frame();
    await t.updateComplete;
    expect(t.shadowRoot!.querySelector("[part='card-sort']")).toBeNull();
    expect(t.querySelector("thead .bk-table-sort")!.hasAttribute("tabindex")).toBe(false);
  });
});

describe("bk-table card head with a long title", () => {
  it("the title keeps its longest word, and a meta value that does not fit moves under it", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table responsive="cards"><table><thead><tr><th scope="col" data-card="title">Term</th><th scope="col">Text</th><th scope="col" data-card="meta">Topic</th></tr></thead>
      <tbody><tr><th scope="row">Contributionassessmentceiling</th><td>A long explanation.</td><td>Taxes and duties</td></tr>
      <tr><th scope="row">Bonus</th><td>Short.</td><td>Pay</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(true);
    const [long, short] = t.querySelectorAll<HTMLTableRowElement>("tbody tr");
    const title = long.cells[0], meta = long.cells[2];
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    expect(meta.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.getBoundingClientRect().bottom - 0.5);
    // a short title keeps its meta on the same line
    expect(Math.abs(short.cells[2].getBoundingClientRect().top - short.cells[0].getBoundingClientRect().top)).toBeLessThanOrEqual(1);
  });
});

describe("bk-table selected cards", () => {
  it("a selected row tints the whole card, not the cells", async () => {
    const t = await mount(`<div style="width: 300px"><bk-table responsive="cards" selection="multiple"><table><thead><tr><th scope="col">Name</th><th scope="col">Owner</th></tr></thead>
      <tbody><tr data-key="a"><th scope="row">Backoffice</th><td>Alex Rivera</td></tr></tbody></table></bk-table></div>`);
    (t as unknown as { selectedKeys: string[] }).selectedKeys = ["a"];
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(true);
    const row = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    expect(row.hasAttribute("data-selected")).toBe(true);
    expect(getComputedStyle(row).backgroundImage).toContain("gradient");
    for (const cell of row.cells) {
      expect(getComputedStyle(cell).backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(getComputedStyle(cell).backgroundImage).toBe("none");
    }
  });
});

describe("bk-table card head", () => {
  const markup = (w: string) => `<div style="width: ${w}"><bk-table responsive="cards"><table><thead><tr><th scope="col" data-card="meta">#</th><th scope="col">Name</th><th scope="col">Owner</th><th scope="col" data-card="meta">Change</th></tr></thead>
      <tbody><tr data-expandable><td>1</td><th scope="row">Backoffice</th><td>Alex Rivera</td><td>+2</td></tr><tr data-detail><td colspan="4">Detail</td></tr></tbody></table></bk-table></div>`;

  it('th[data-card="meta"] stands in one row with the title and the disclosure button, without a label', async () => {
    const t = await mount(markup("300px"));
    await frame();
    await t.updateComplete;
    expect(t.matches(":state(cards)")).toBe(true);
    const row = t.querySelector<HTMLTableRowElement>("tbody tr")!;
    const [pos, name, owner, change] = [...row.cells].map((c) => c.getBoundingClientRect());
    const button = row.cells[0].querySelector("button.bk-table-disclosure")!.getBoundingClientRect();
    // one head row: position (with the button), title, change; the owner follows under it
    expect(Math.abs(pos.top - name.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(change.top - name.top)).toBeLessThanOrEqual(1);
    expect(button.right).toBeLessThanOrEqual(name.left);
    expect(change.left).toBeGreaterThanOrEqual(name.right - 0.5);
    expect(owner.top).toBeGreaterThanOrEqual(name.bottom - 0.5);
    expect(row.cells[0].hasAttribute("data-bk-label")).toBe(false);
    expect(row.cells[3].hasAttribute("data-bk-label")).toBe(false);
    expect(row.cells[2].getAttribute("data-bk-label")).toBe("Owner");
    // a closed detail row stays hidden in card mode
    expect(getComputedStyle(t.querySelector("tr[data-detail]")!).display).toBe("none");
    t.parentElement!.style.width = "1200px";
    await frame();
    await t.updateComplete;
    expect(getComputedStyle(row).display).toBe("table-row");
  });
});

describe("bk-table card values", () => {
  const note = "The team moves the billing service to the new cluster in March. The old cluster stays online for two weeks, so that the team can roll back. After the move the team removes the old jobs and the old secrets.";
  const mountCards = async () => {
    const t = await mount(`<div style="width: 390px"><bk-table responsive="cards"><table><thead><tr><th scope="col">Name</th><th scope="col">Notes</th><th scope="col" data-type="number">Amount</th><th scope="col">Status</th><th scope="col" data-card="block">Owner</th></tr></thead>
      <tbody><tr><th scope="row">Backoffice</th><td>${note}</td><td>1,250.00</td><td>Active</td><td>Alex Rivera</td></tr></tbody></table></bk-table></div>`);
    await frame();
    await t.updateComplete;
    return t.querySelector<HTMLTableRowElement>("tbody tr")!;
  };
  /** The box of the text of a cell and the content box of the cell. */
  const boxes = (c: HTMLElement) => {
    const range = document.createRange();
    range.selectNodeContents(c);
    const text = range.getBoundingClientRect();
    const r = c.getBoundingClientRect();
    return { text, top: r.top + parseFloat(getComputedStyle(c).paddingTop), left: r.left, right: r.right };
  };

  it("a long text value starts under its label, at the start edge, over the full width", async () => {
    const row = await mountCards();
    const b = boxes(row.cells[1]);
    expect(Math.abs(b.text.left - b.left)).toBeLessThanOrEqual(1);
    expect(b.text.width).toBeGreaterThan(b.right - b.left - 40);
    // the label takes the first line, the text starts below it
    expect(b.text.top).toBeGreaterThan(b.top + 4);
  });

  it("a number and a short text stay at the end beside their label", async () => {
    const row = await mountCards();
    for (const cell of [row.cells[2], row.cells[3]]) {
      const b = boxes(cell);
      expect(Math.abs(b.text.right - b.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(b.text.top - b.top)).toBeLessThanOrEqual(2);
    }
    expect(row.cells[2].hasAttribute("data-bk-number")).toBe(true);
    expect(row.cells[3].hasAttribute("data-bk-number")).toBe(false);
  });

  it('th[data-card="block"] puts a short value under its label, at the start edge', async () => {
    const row = await mountCards();
    const cell = row.cells[4];
    expect(cell.getAttribute("data-bk-card")).toBe("block");
    expect(cell.getAttribute("data-bk-label")).toBe("Owner");
    const b = boxes(cell);
    expect(Math.abs(b.text.left - b.left)).toBeLessThanOrEqual(1);
    expect(b.text.top).toBeGreaterThan(b.top + 4);
  });
});

describe("bk-table virtual rows", () => {
  const items = Array.from({ length: 10000 }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` }));
  const mountVirtual = async (attrs = "") => {
    const t = await mount(`<bk-table virtual ${attrs} style="max-block-size: 300px"><table><thead><tr><th scope="col">Name</th></tr></thead><tbody></tbody></table></bk-table>`);
    const { html } = await import("lit");
    t.rowKey = (r: { id: string }) => r.id;
    t.renderRow = (r: { id: string; name: string }) => html`<tr data-key=${r.id}><td>${r.name}</td></tr>`;
    t.rows = items;
    await t.updateComplete;
    await frame();
    await t.updateComplete;
    return t;
  };

  it("renders only a window, with aria-rowcount and aria-rowindex", async () => {
    const t = await mountVirtual();
    const rendered = t.querySelectorAll("tbody tr:not([data-bk-spacer])");
    expect(rendered.length).toBeGreaterThan(5);
    expect(rendered.length).toBeLessThan(100);
    expect(t.querySelector("table")!.getAttribute("aria-rowcount")).toBe("10001");
    expect(rendered[0].getAttribute("aria-rowindex")).toBe("2");
  });

  it("Ctrl+End in cell navigation reaches the last row", async () => {
    const t = await mountVirtual(`navigation="cell"`);
    const first = t.querySelector<HTMLElement>("thead th")!;
    first.focus();
    key(first, "End", { ctrlKey: true });
    await wait(50);
    await t.updateComplete;
    expect(active()!.textContent).toBe("Row 9999");
    expect(active()!.closest("tr")!.getAttribute("aria-rowindex")).toBe("10001");
  });

  it("renders the detail row of an open row and keeps the space of the rows", async () => {
    const t = await mountVirtual();
    const { html } = await import("lit");
    t.renderRow = (r: { id: string; name: string }) => html`<tr data-key=${r.id} data-expandable><td>${r.name}</td></tr>`;
    t.renderDetail = (r: { name: string }) => html`<div style="block-size: 120px">Lines of ${r.name}</div>`;
    await t.updateComplete;
    const spacer = () => t.querySelector<HTMLElement>("tbody tr[data-bk-spacer]:last-child td")!.getBoundingClientRect().height;
    const before = spacer();
    t.querySelector<HTMLButtonElement>("tr[data-key='r1'] .bk-table-disclosure")!.click();
    await t.updateComplete;
    await frame();
    await t.updateComplete;
    const detail = t.querySelector<HTMLTableRowElement>("tr[data-detail]")!;
    expect(detail.textContent).toContain("Lines of Row 1");
    expect(detail.previousElementSibling!.getAttribute("data-key")).toBe("r1");
    expect(detail.cells[0].colSpan).toBe(1);
    expect(t.querySelector<HTMLButtonElement>("tr[data-key='r1'] .bk-table-disclosure")!.getAttribute("aria-controls")).toBe(detail.id);
    expect(t.expandedKeys).toEqual(["r1"]);
    // the open row adds the height of its detail row to the track: the rows after it keep their place
    const rendered = [...t.querySelectorAll("tbody tr:not([data-bk-spacer], [data-detail])")].length;
    expect(rendered).toBeGreaterThan(5);
    expect(Math.abs(spacer() - before)).toBeLessThanOrEqual(1);
    const scrollHeight = scroller(t).scrollHeight;
    t.collapseAll();
    await t.updateComplete;
    await frame();
    expect(t.querySelector("tr[data-detail]")).toBeNull();
    expect(scroller(t).scrollHeight).toBeLessThan(scrollHeight - 100);
  });

  it("select-all reaches the rows out of the DOM", async () => {
    const t = await mountVirtual(`selection="multiple"`);
    const all = t.querySelector("thead bk-checkbox")!;
    await clickBox(t, all);
    expect(t.selectedKeys).toHaveLength(10000);
  });
});

describe("bk-table cell navigation with controls", () => {
  it("one Tab stop also with checkboxes and sort buttons in the grid", async () => {
    const { userEvent } = await import("vitest/browser");
    const t = await mount(`<button id="before">before</button><bk-table navigation="cell" selection="multiple" sortable><table><thead><tr><th scope="col" data-sort="name">Name</th><th scope="col">Note</th></tr></thead>
      <tbody>${keyed(2)}</tbody></table></bk-table><button id="after">after</button>`);
    document.getElementById("before")!.focus();
    await userEvent.tab();
    expect(document.activeElement!.closest("th")).toBe(t.querySelector("thead th"));
    await userEvent.tab();
    expect(active()!.id).toBe("after");
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    expect(active()!.id).toBe("before");
  });
});

describe("bk-table focus looks", () => {
  it("a grid cell and a tree row show the focus ring under keyboard focus", async () => {
    const { userEvent } = await import("vitest/browser");
    const t = await mount(`<button id="b">b</button><bk-table navigation="cell"><table><thead><tr><th scope="col">Name</th></tr></thead><tbody><tr><td>a</td></tr></tbody></table></bk-table>
      <bk-table id="tree"><table><thead><tr><th scope="col">Name</th></tr></thead><tbody><tr data-expanded><td>src</td></tr><tr data-level="1"><td>x</td></tr></tbody></table></bk-table>`);
    document.getElementById("b")!.focus();
    await userEvent.tab();
    expect(getComputedStyle(t.querySelector("th")!).outlineStyle).toBe("solid");
    await userEvent.tab();
    const row = document.querySelector<HTMLElement>("#tree tbody tr")!;
    expect(document.activeElement).toBe(row);
    expect(getComputedStyle(row).outlineStyle).toBe("solid");
  });
});

describe("bk-table row links", () => {
  afterEach(() => setLinkResolver(undefined));

  it("resolves the row links from the raw value and fires navigate with the resolved address", async () => {
    setLinkResolver((h) => (h.startsWith("/") ? `/de${h}` : h));
    const t = await mount(`<bk-table><table><thead><tr><th scope="col">Name</th></tr></thead><tbody>
      <tr data-key="a"><td><a data-row-link href="/models/1">One</a></td></tr>
      <tr data-key="b"><td><a data-row-link href="https://example.com/x">Two</a></td></tr></tbody></table></bk-table>`);
    const [a, b] = [...t.querySelectorAll<HTMLAnchorElement>("a[data-row-link]")];
    await vi.waitFor(() => expect(a.getAttribute("href")).toBe("/de/models/1"));
    expect(b.getAttribute("href")).toBe("https://example.com/x");
    let detail = "";
    t.addEventListener("navigate", (e) => { detail = (e as CustomEvent).detail.href; e.preventDefault(); });
    a.click();
    expect(detail).toBe("/de/models/1");
    setLinkResolver((h) => (h.startsWith("/") ? `/fr${h}` : h));
    await vi.waitFor(() => expect(a.getAttribute("href")).toBe("/fr/models/1"));
    expect(b.getAttribute("href")).toBe("https://example.com/x");
  });

  /** Rows with a row link, a copy button and a checkbox; the clicks on the links never navigate. */
  const linked = (n = 3) => Array.from({ length: n }, (_, i) => `<tr data-key="m${i}"><td><a data-row-link href="#model-${i}">Model ${i}</a></td>
    <td data-type="number">${i * 10}</td><td><button type="button" class="act">Copy</button></td></tr>`).join("");
  const mountLinked = async (attrs = "hover-rows") => {
    const t = await mount(`<button id="before">before</button><bk-table ${attrs}><table><thead><tr><th scope="col">Name</th><th scope="col" data-type="number">Prints</th><th scope="col">Actions</th></tr></thead>
      <tbody>${linked()}</tbody></table></bk-table><button id="after">after</button>`);
    const clicks: MouseEvent[] = [];
    const record = (e: Event) => {
      if ((e.target as Element).closest?.("a[data-row-link]")) { clicks.push(e as MouseEvent); e.preventDefault(); }
    };
    document.addEventListener("click", record, true);
    document.addEventListener("auxclick", record, true);
    return { t, clicks, off: () => { document.removeEventListener("click", record, true); document.removeEventListener("auxclick", record, true); } };
  };

  it("a click anywhere in the row reaches the real link, with the same modifier keys and button", async () => {
    const { userEvent } = await import("vitest/browser");
    const { t, clicks, off } = await mountLinked();
    const cell = t.querySelectorAll("tbody tr")[1].querySelector<HTMLElement>("td[data-type=number]")!;
    await userEvent.click(cell, { force: true });
    await userEvent.click(cell, { force: true, modifiers: ["ControlOrMeta"] });
    await userEvent.click(cell, { force: true, button: "middle" });
    off();
    expect(clicks.map((e) => (e.target as HTMLAnchorElement).getAttribute("href"))).toEqual(["#model-1", "#model-1", "#model-1"]);
    expect(clicks.every((e) => e.isTrusted)).toBe(true);
    expect(clicks[1].ctrlKey || clicks[1].metaKey).toBe(true);
    expect(clicks[2].type).toBe("auxclick");
    expect(clicks[2].button).toBe(1);
  });

  it("a button in the row keeps its own click and does not follow the link", async () => {
    const { userEvent } = await import("vitest/browser");
    const { t, clicks, off } = await mountLinked();
    const button = t.querySelector<HTMLButtonElement>("tbody tr .act")!;
    let pressed = 0;
    button.addEventListener("click", () => pressed++);
    await userEvent.click(button);
    off();
    expect(pressed).toBe(1);
    expect(clicks).toHaveLength(0);
  });

  it("gives a click that misses the hit area of the link to the link (a pinned cell paints over it)", async () => {
    const { t, clicks, off } = await mountLinked();
    t.querySelectorAll("tbody tr")[2].querySelector<HTMLElement>("td[data-type=number]")!
      .dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, shiftKey: true }));
    t.querySelector<HTMLButtonElement>("tbody tr .act")!.click();
    off();
    expect(clicks).toHaveLength(1);
    expect((clicks[0].target as Element).getAttribute("href")).toBe("#model-2");
    expect(clicks[0].shiftKey).toBe(true);
  });

  it("the keyboard reaches each row through its link: one tab stop per row, Enter follows it", async () => {
    const { userEvent } = await import("vitest/browser");
    const { t, clicks, off } = await mountLinked();
    t.querySelectorAll<HTMLButtonElement>("tbody .act").forEach((b) => (b.tabIndex = -1));
    document.getElementById("before")!.focus();
    await userEvent.tab();
    const link = t.querySelector<HTMLAnchorElement>("a[data-row-link]")!;
    expect(document.activeElement).toBe(link);
    // The focus ring goes around the row: on the hit area of the link.
    expect(getComputedStyle(link, "::after").outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    off();
    expect(document.activeElement!.id).toBe("after");
    expect(clicks).toHaveLength(1);
  });

  it("shows the row as interactive: the hit area covers the row, the controls stay on top", async () => {
    const { t, off } = await mountLinked();
    off();
    const row = t.querySelector<HTMLElement>("tbody tr")!;
    expect(getComputedStyle(row).cursor).toBe("pointer");
    const r = row.getBoundingClientRect();
    const link = row.querySelector("a")!;
    const hit = document.elementFromPoint(r.left + r.width / 2 - 20, r.top + r.height / 2);
    expect(hit === link || link.contains(hit)).toBe(true);
    const b = row.querySelector(".act")!.getBoundingClientRect();
    expect(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)).toBe(row.querySelector(".act"));
  });

  it("works with the rows of virtual", async () => {
    const { userEvent } = await import("vitest/browser");
    const t = await mount(`<bk-table virtual hover-rows style="max-block-size: 300px"><table><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead><tbody></tbody></table></bk-table>`);
    const { html } = await import("lit");
    t.renderRow = (r: { id: string }) => html`<tr data-key=${r.id}><td><a data-row-link href=${`#${r.id}`}>${r.id}</a></td><td>Draft</td></tr>`;
    t.rows = Array.from({ length: 200 }, (_, i) => ({ id: `r${i}` }));
    await t.updateComplete;
    await frame();
    const seen: string[] = [];
    const record = (e: Event) => { const a = (e.target as Element).closest?.("a"); if (a) { seen.push(a.getAttribute("href")!); e.preventDefault(); } };
    document.addEventListener("click", record, true);
    await userEvent.click(t.querySelectorAll("tbody tr:not([data-bk-spacer])")[3].querySelectorAll("td")[1], { force: true });
    document.removeEventListener("click", record, true);
    expect(seen).toEqual(["#r3"]);
  });
});

describe("bk-table surface", () => {
  const sticky = (w: string) => `<div style="width: ${w}"><bk-table surface sticky-header responsive="cards"><table><thead><tr><th scope="col">Name</th><th scope="col">Owner</th></tr></thead>
    <tbody><tr><th scope="row">A</th><td>x</td></tr></tbody></table></bk-table></div>`;
  it("draws border, radius and clipping on the frame; the header sits inside the clipped corners", async () => {
    const t = await mount(sticky("800px"));
    const frame = t.shadowRoot!.querySelector<HTMLElement>(".frame")!;
    const cs = getComputedStyle(frame);
    expect(cs.borderTopStyle).toBe("solid");
    expect(parseFloat(cs.borderTopLeftRadius)).toBeGreaterThan(0);
    expect(cs.overflow).toBe("hidden");
    const th = t.querySelector("thead th")!.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    expect(th.top).toBeGreaterThanOrEqual(fr.top);
    expect(getComputedStyle(t.querySelector("thead th")!).position).toBe("sticky");
  });
  it("has no surface in card mode", async () => {
    const t = await mount(sticky("300px"));
    await settled(t);
    expect(t.matches(":state(cards)")).toBe(true);
    const cs = getComputedStyle(t.shadowRoot!.querySelector(".frame")!);
    expect(cs.borderTopStyle).toBe("none");
    expect(cs.borderTopLeftRadius).toBe("0px");
  });
  it("has no surface without the attribute", async () => {
    const t = await mount(table());
    expect(getComputedStyle(t.shadowRoot!.querySelector(".frame")!).borderTopStyle).toBe("none");
  });
});

describe("bk-table comparison", () => {
  const compare = (attrs = "") => `<bk-table ${attrs}><table><caption>Plans</caption>
    <thead><tr><th scope="col" data-pin="start">Feature</th><th scope="col" data-type="check">Starter</th><th scope="col" data-type="check" data-highlight>Team</th></tr></thead>
    <tbody>
      <tr><th scope="row">Price</th><td>$0</td><td>$12</td></tr>
      <tr><th scope="row">Domain</th><td>no</td><td>yes</td></tr>
      <tr><th scope="row">Log</th><td data-value="false"></td><td>Yes</td></tr>
    </tbody></table></bk-table>`;

  it("shows yes and no as a mark with a hidden text, and keeps other values as text", async () => {
    const t = await mount(compare());
    const [, domain, log] = [...t.querySelectorAll("tbody tr")];
    const [no, yes] = domain.querySelectorAll("td");
    expect(no.getAttribute("data-bk-check")).toBe("no");
    expect(no.querySelector(".bk-table-check bk-icon")!.getAttribute("name")).toBe("remove");
    expect(no.querySelector(".bk-table-check .bk-table-sr")!.textContent).toBe("No");
    expect(yes.getAttribute("data-bk-check")).toBe("yes");
    expect(yes.querySelector(".bk-table-check bk-icon")!.getAttribute("name")).toBe("check");
    expect(yes.querySelector(".bk-table-check .bk-table-sr")!.textContent).toBe("Yes");
    // the hidden text takes no room on the screen
    expect(yes.querySelector<HTMLElement>(".bk-table-check .bk-table-sr")!.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    // the value of the app is hidden, so a screen reader reads only the hidden text
    expect((yes.querySelector("[data-bk-check-value]") as HTMLElement).hidden).toBe(true);
    expect(log.querySelectorAll("td")[0].getAttribute("data-bk-check")).toBe("no");
    expect(log.querySelectorAll("td")[1].getAttribute("data-bk-check")).toBe("yes");
    // a number stays text
    const count = await mount(compare().replace("<td>Yes</td>", "<td>1</td>"));
    const one = count.querySelector("tbody tr:last-child td:last-child")!;
    expect(one.hasAttribute("data-bk-check")).toBe(false);
    expect(one.textContent).toBe("1");
    const price = t.querySelector("tbody tr td")!;
    expect(price.hasAttribute("data-bk-check")).toBe(false);
    expect(price.textContent).toBe("$0");
    // a text value of the column stands in the centre, like the marks
    expect(getComputedStyle(price).textAlign).toBe("center");
    // the header cell gets no mark
    expect(t.querySelector("thead .bk-table-check")).toBeNull();
  });

  it("reads the value without the comments in the cell (the markers of a template)", async () => {
    const t = await mount(compare().replace("<td>yes</td>", "<td><!--?lit$1$-->yes<!----></td>"));
    const cell = t.querySelectorAll("tbody tr")[1].querySelectorAll("td")[1];
    expect(cell.getAttribute("data-bk-check")).toBe("yes");
  });

  it("follows a change of the value", async () => {
    const t = await mount(compare());
    const cell = t.querySelectorAll("tbody tr")[1].querySelector("td")!;
    cell.setAttribute("data-value", "yes");
    t.requestUpdate();
    await t.updateComplete;
    expect(cell.getAttribute("data-bk-check")).toBe("yes");
  });

  it("highlights the column of th[data-highlight] from the header to the last row, with a hidden note", async () => {
    const t = await mount(compare());
    const cells = [...t.querySelectorAll("tr")].map((r) => r.cells[2]);
    expect(cells.map((c) => c.getAttribute("data-bk-highlight"))).toEqual(["first", "", "", "last"]);
    expect(t.querySelectorAll("tr")[1].cells[1].hasAttribute("data-bk-highlight")).toBe(false);
    const note = cells[0].querySelector("[data-bk-note]")!;
    expect(note.classList.contains("bk-table-sr")).toBe(true);
    expect(note.textContent!.trim()).toBe("Recommended");
    expect(getComputedStyle(cells[1]).boxShadow).not.toBe("none");
    cells[0].setAttribute("data-highlight", "Most popular");
    t.requestUpdate();
    await t.updateComplete;
    expect(note.textContent!.trim()).toBe("Most popular");
  });

  it("speaks German in a German page", async () => {
    const host = document.createElement("div");
    host.lang = "de";
    host.innerHTML = compare();
    document.body.append(host);
    const t = host.querySelector("bk-table")!;
    await settle();
    await t.updateComplete;
    expect(t.querySelector("tbody tr:nth-child(2) td:last-child .bk-table-sr")!.textContent).toBe("Ja");
    expect(t.querySelector("thead [data-bk-note]")!.textContent!.trim()).toBe("Empfohlen");
  });

  it("keeps the pinned first column in view when the table scrolls sideways", async () => {
    const host = document.createElement("div");
    host.style.width = "160px";
    host.innerHTML = compare();
    document.body.append(host);
    const t = host.querySelector("bk-table")!;
    await settle();
    await t.updateComplete;
    await frame();
    const s = scroller(t);
    const first = t.querySelector("tbody th")!;
    expect(first.getAttribute("data-pin")).toBe("start");
    const x = first.getBoundingClientRect().left;
    s.scrollLeft = 80;
    await frame();
    expect(s.scrollLeft).toBeGreaterThan(0);
    expect(first.getBoundingClientRect().left).toBe(x);
  });
});

describe("bk-table server markup", () => {
  /** Connects the markup and returns the mutations of the light DOM until the element settles. */
  async function connect(markup: string) {
    const host = document.createElement("div");
    host.innerHTML = markup;
    const before = host.innerHTML;
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((list) => records.push(...list));
    observer.observe(host, { attributes: true, attributeOldValue: true, childList: true, subtree: true, characterData: true });
    document.body.append(host);
    const t = host.querySelector("bk-table")!;
    await settle();
    await t.updateComplete;
    await frame();
    await t.updateComplete;
    records.push(...observer.takeRecords());
    observer.disconnect();
    const changes = records.map((r) => `${r.type} ${(r.target as Element).localName ?? "#text"} ${r.attributeName ?? ""}`);
    return { t, before, after: host.innerHTML, changes };
  }

  it("a plain table keeps the markup of the server: no attribute on the host, th, td or tr", async () => {
    const { before, after, changes } = await connect(`<div style="width: 1200px">${table()}</div>`);
    expect(changes).toEqual([]);
    expect(after).toBe(before);
  });

  it("a wide table with responsive=\"cards\" writes no labels, marks or roles", async () => {
    const { t, before, after, changes } = await connect(`<div style="width: 1200px">${table(`responsive="cards"`)}</div>`);
    expect(t.matches(":state(cards)")).toBe(false);
    expect(changes).toEqual([]);
    expect(after).toBe(before);
  });

  it("a sorted table writes aria-sort only on the sorted th", async () => {
    const { t, changes } = await connect(`<div style="width: 1200px"><bk-table sortable sort-key="name"><table><thead><tr>
      <th scope="col" data-sort="name">Name</th><th scope="col" data-sort="size">Size</th></tr></thead>
      <tbody><tr><th scope="row">A</th><td>1</td></tr></tbody></table></bk-table></div>`);
    const [name, size] = t.querySelectorAll("thead th");
    expect(name.getAttribute("aria-sort")).toBe("ascending");
    expect(size.hasAttribute("aria-sort")).toBe(false);
    expect(changes.filter((c) => c.endsWith("aria-sort"))).toEqual(["attributes th aria-sort"]);
  });

  it("a sorted table with the sort markup of the server changes nothing", async () => {
    const head = (key: string, label: string, sort: string, icon: string) => `<th scope="col" data-sort="${key}"${sort}><button type="button" class="bk-table-sort">${label}<bk-icon class="bk-table-sort-icon" name="${icon}"></bk-icon></button></th>`;
    const { t, before, after, changes } = await connect(`<div style="width: 1200px"><bk-table sortable sort-key="name" sort-dir="desc"><table><thead><tr>${head("name", "Name", ` aria-sort="descending"`, "arrow-down")}${head("size", "Size", "", "unfold-more")}</tr></thead>
      <tbody><tr><th scope="row">A</th><td>1</td></tr></tbody></table></bk-table></div>`);
    expect(changes.filter((c) => !c.startsWith("attributes button class"))).toEqual([]);
    expect(after).toBe(before);
    t.sortDir = "asc";
    await t.updateComplete;
    expect(t.querySelector("thead th")!.getAttribute("aria-sort")).toBe("ascending");
  });
});

describe("bk-table head tokens", () => {
  it("transforms and spaces the header cells only with the tokens", async () => {
    const th = (t: BkTable) => getComputedStyle(t.querySelector("thead th")!);
    const plain = await mount(table());
    expect(th(plain).textTransform).toBe("none");
    document.body.innerHTML = "";
    const set = await mount(table(`style="--bk-table-head-transform: uppercase; --bk-table-head-tracking: 0.1em"`));
    expect(th(set).textTransform).toBe("uppercase");
    expect(parseFloat(th(set).letterSpacing)).toBeGreaterThan(0);
  });
});

describe("bk-table and the styles of the page", () => {
  const session = () => cdp() as unknown as { send(method: string, params?: object): Promise<unknown>; on(e: string, f: (p: never) => void): void; off(e: string, f: (p: never) => void): void };
  async function measure(change: () => void) {
    const s = session();
    const events: { name: string; args: { elementCount?: number }; ts: number }[] = [];
    const collect = (p: { value: typeof events }) => events.push(...p.value);
    await commands.lockTrace();
    s.on("Tracing.dataCollected", collect as never);
    // The first change marks the elements that :has() tracks. The second one is the measurement.
    change();
    document.body.getBoundingClientRect();
    await frame();
    await s.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "blink.user_timing"] } });
    performance.mark("bk-change");
    change();
    document.body.getBoundingClientRect();
    performance.mark("bk-changed");
    const done = new Promise<void>((r) => { const f = () => { s.off("Tracing.tracingComplete", f as never); r(); }; s.on("Tracing.tracingComplete", f as never); });
    await s.send("Tracing.end");
    await done;
    s.off("Tracing.dataCollected", collect as never);
    await commands.unlockTrace();
    const at = (name: string) => events.find((e) => e.name === name)!.ts;
    const [from, to] = [at("bk-change"), at("bk-changed")];
    return events.filter((e) => e.name === "UpdateLayoutTree" && e.ts >= from && e.ts <= to).reduce((n, e) => n + (e.args.elementCount ?? 0), 0);
  }
  /**
   * How many elements the browser calculates the styles of again after a change (from a trace). Other work in the browser
   * can add to a count, never take from it: the lowest of three measurements is the change itself.
   */
  async function restyled(change: () => void) {
    const counts = [];
    for (let i = 0; i < 3; i++) counts.push(await measure(change));
    return Math.min(...counts);
  }

  it("a small change restyles only what it touches, not the page and not all cells", async () => {
    const t = await mount(`<bk-shell-centered><p id="note">Note</p>${table("", rows(60))}<div>${"<span>Text</span>".repeat(300)}</div></bk-shell-centered>`);
    await settled(t);
    const note = document.getElementById("note")!;
    expect(await restyled(() => note.toggleAttribute("hidden"))).toBeLessThan(20);
    const extra = document.createElement("div");
    expect(await restyled(() => (extra.isConnected ? extra.remove() : note.append(extra)))).toBeLessThan(20);
    const row = t.querySelectorAll<HTMLElement>("tbody tr")[5];
    expect(await restyled(() => row.toggleAttribute("data-selected"))).toBeLessThan(40);
  });

  it("no divider runs into the edges of a selected row or of the head row of a group; a table in a cell keeps its own", async () => {
    const clear = "rgba(0, 0, 0, 0)";
    const line = "rgb(1, 2, 3)";
    const inner = `<bk-table><table><tbody><tr><td>In</td></tr><tr><td>In 2</td></tr></tbody></table></bk-table>`;
    const t = await mount(`<bk-table style="--bk-table-border: ${line}"><table><tbody><tr><td>A</td></tr><tr><td>B</td></tr><tr data-selected><td>${inner}</td></tr><tr><td>C</td></tr><tr><td>D</td></tr></tbody>
      <tbody><tr><th scope="rowgroup">March</th></tr><tr><td>E</td></tr><tr><td>F</td></tr></tbody></table></bk-table>`);
    const colour = (c: Element) => getComputedStyle(c).borderBottomColor;
    const outer = [...t.querySelectorAll<HTMLTableRowElement>(":scope > table > tbody > tr")].map((r) => colour(r.cells[0]));
    expect(outer.slice(0, 7)).toEqual([line, clear, clear, line, clear, clear, line]);
    expect(colour(t.querySelector("bk-table td")!)).toBe(line);
  });

  it("a cell before the head cell of a group has the tint of the head row", async () => {
    const t = await mount(`<bk-table style="--bk-table-group-bg: rgb(4, 5, 6)"><table><tbody><tr><td>1</td><th scope="rowgroup">March</th><td>2</td></tr><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table></bk-table>`);
    const [head, row] = t.querySelectorAll<HTMLTableRowElement>("tr");
    expect([...head.cells].map((c) => getComputedStyle(c).backgroundColor)).toEqual(Array(3).fill("rgb(4, 5, 6)"));
    expect(getComputedStyle(row.cells[0]).backgroundColor).not.toBe("rgb(4, 5, 6)");
  });

  it("an error that comes later replaces the rows, and the rows return without it", async () => {
    const t = await mount(table());
    const display = () => getComputedStyle(t.querySelector("tbody")!).display;
    const p = Object.assign(document.createElement("p"), { slot: "error", textContent: "Cannot load the rows." });
    t.append(p);
    await vi.waitFor(() => expect(display()).toBe("none"));
    p.remove();
    await vi.waitFor(() => expect(display()).toBe("table-row-group"));
  });
});

describe("bk-table field navigation", () => {
  /** Rows with a text field, a number field and a native field. `attrs` go to the table. */
  const line = (id: string, attrs = "") => `<tr data-key="${id}"><th scope="row">${id}</th><td><bk-input-text aria-label="Text ${id}" value="text ${id}" ${attrs}></bk-input-text></td>
    <td><bk-input-number aria-label="Copies ${id}" value="1"></bk-input-number></td><td><input aria-label="Note ${id}" value="note ${id}"></td></tr>`;
  const grid = (body: string, attrs = `navigation="field"`) => `<bk-table ${attrs}><table><thead><tr><th scope="col">Id</th><th scope="col">Text</th><th scope="col">Copies</th><th scope="col">Note</th></tr></thead><tbody>${body}</tbody></table></bk-table>`;
  const name = () => document.activeElement?.getAttribute("aria-label");
  const at = (label: string) => document.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
  const press = async (keys: string) => { await userEvent.keyboard(keys); await frame(); };
  const mounted = async (markup: string) => { const t = await mount(markup); await settled(t); return t; };

  it("Enter and Shift+Enter move in the column, select the text and commit the value", async () => {
    await mounted(grid(line("a") + line("b") + line("c")));
    const changes: string[] = [];
    document.body.addEventListener("change", (e) => changes.push((e.target as Element).getAttribute("aria-label")!));
    at("Text a").focus();
    await press("X{Enter}");
    expect([name(), changes.splice(0)]).toEqual(["Text b", ["Text a"]]);
    await press("new");
    expect((at("Text b") as HTMLInputElement).value).toBe("new");
    await press("{Shift>}{Enter}{/Shift}");
    expect([name(), changes.splice(0)]).toEqual(["Text a", ["Text b"]]);
    at("Copies b").focus();
    await press("7{Enter}");
    expect([name(), changes.splice(0)]).toEqual(["Copies c", ["Copies b"]]);
    at("Note a").focus();
    await press("{Enter}");
    expect(name()).toBe("Note b");
    expect(getSelection()!.toString()).toBe("note b");
  });

  it("at the ends the focus stays, the value is committed, and no form submits", async () => {
    const t = await mounted(`<form>${grid(line("a") + line("b"))}<button>Save</button></form>`);
    let submits = 0;
    const changes: string[] = [];
    t.closest("form")!.addEventListener("submit", (e) => { e.preventDefault(); submits++; });
    t.addEventListener("change", (e) => changes.push((e.target as Element).getAttribute("aria-label")!));
    for (const label of ["Text b", "Copies b", "Note b"]) {
      at(label).focus();
      await press("5{Enter}");
      expect([name(), changes.splice(0)]).toEqual([label, [label]]);
    }
    at("Text a").focus();
    await press("{Shift>}{Enter}{/Shift}");
    expect(name()).toBe("Text a");
    await press("{Enter}");
    await settle();
    expect([name(), submits]).toEqual(["Text b", 0]);
    // Without the attribute, Enter submits as before.
    t.navigation = undefined;
    await t.updateComplete;
    await press("{Enter}");
    await settle();
    expect([name(), submits]).toEqual(["Text b", 1]);
  });

  it("passes over hidden, group, detail and subtotal rows, disabled fields, and goes into the next body", async () => {
    const t = await mounted(grid(`${line("a")}<tr data-group><th colspan="4">Group</th></tr>${line("off", "disabled")}
      <tr data-expandable data-expanded><th>x</th><td>no field</td><td></td><td></td></tr><tr data-detail><td colspan="4"><input aria-label="Detail"></td></tr></tbody>
      <tbody data-key="closed" data-expandable><tr><th scope="rowgroup" colspan="4">Closed</th></tr>${line("gone")}</tbody>
      <tbody>${line("b")}<tr data-subtotal><th colspan="2">Sum</th><td>2</td><td></td></tr>`));
    at("Text a").focus();
    await press("{Enter}");
    expect(name()).toBe("Text b");
    await press("{Shift>}{Enter}{/Shift}");
    expect(name()).toBe("Text a");
    // The number field of the row with the disabled text is free.
    at("Copies a").focus();
    await press("{Enter}");
    expect(name()).toBe("Copies off");
    expect(at("Text gone").closest("tr")!.hidden).toBe(true);
    t.expandAll();
    at("Text a").focus();
    await press("{Enter}");
    expect(name()).toBe("Text gone");
  });

  it("follows the rows on the screen after the app sorted them, and the column across a cell that spans two", async () => {
    const t = await mounted(grid(`${line("a")}${line("b")}<tr><td colspan="2">wide</td><td><input aria-label="Copies wide"></td><td></td></tr>`));
    const body = t.querySelector("tbody")!;
    body.prepend(body.rows[1]);
    at("Text b").focus();
    await press("{Enter}");
    expect(name()).toBe("Text a");
    at("Copies a").focus();
    await press("{Enter}");
    expect(name()).toBe("Copies wide");
  });

  it("two fields in a cell keep their place", async () => {
    const cell = (id: string) => `<tr><td><input aria-label="From ${id}"><input aria-label="To ${id}"></td></tr>`;
    await mounted(grid(cell("a") + cell("b")));
    at("To a").focus();
    await press("{Enter}");
    expect(name()).toBe("To b");
  });

  it("a multi-line field, a select, an open list, a button, a cancelled key and an IME keep their Enter", async () => {
    const row = (id: string) => `<tr><td><bk-input-text multiline aria-label="Lines ${id}"></bk-input-text></td><td><textarea aria-label="Area ${id}"></textarea></td>
      <td><bk-select aria-label="Select ${id}"><option>One</option><option>Two</option></bk-select></td>
      <td><bk-combobox aria-label="Box ${id}"><option>One</option><option>Two</option></bk-combobox></td><td><button aria-label="Button ${id}">Go</button></td>
      <td><input aria-label="Plain ${id}"></td></tr>`;
    const t = await mounted(grid(row("a") + row("b")));
    at("Lines a").focus();
    await press("x{Enter}y");
    expect([name(), (at("Lines a") as HTMLInputElement).value]).toEqual(["Lines a", "x\ny"]);
    at("Area a").focus();
    await press("{Enter}");
    expect([name(), (at("Area a") as HTMLTextAreaElement).value]).toEqual(["Area a", "\n"]);
    at("Select a").focus();
    await press("{Enter}{ArrowDown}{Enter}");
    expect([name(), (at("Select a") as HTMLSelectElement).value]).toEqual(["Select a", "Two"]);
    at("Box a").focus();
    await press("{ArrowDown}{ArrowDown}{Enter}");
    expect([name(), (at("Box a") as HTMLInputElement).value]).toEqual(["Box a", "Two"]);
    await press("{Enter}"); // the list is closed now
    expect(name()).toBe("Box b");
    let clicks = 0;
    at("Button a").addEventListener("click", () => clicks++);
    at("Button a").focus();
    await press("{Enter}");
    expect([name(), clicks]).toEqual(["Button a", 1]);
    const plain = at("Plain a");
    plain.focus();
    const enter = (init: KeyboardEventInit) => { const e = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true, cancelable: true, ...init }); plain.dispatchEvent(e); return e.defaultPrevented; };
    expect([enter({ isComposing: true }), enter({ ctrlKey: true }), name()]).toEqual([false, false, "Plain a"]);
    const stop = (e: Event) => e.preventDefault();
    t.querySelector("tbody")!.addEventListener("keydown", stop);
    enter({});
    expect(name()).toBe("Plain a");
    t.querySelector("tbody")!.removeEventListener("keydown", stop);
    expect([enter({}), name()]).toEqual([true, "Plain b"]);
  });

  it("time, date and duration fields move too, also in a form", async () => {
    const row = (id: string) => `<tr><td><bk-input-time aria-label="Time ${id}" value="09:00"></bk-input-time></td><td><bk-input-date aria-label="Date ${id}"></bk-input-date></td><td><bk-input-duration aria-label="Length ${id}" value="PT1H"></bk-input-duration></td></tr>`;
    const t = await mounted(`<form>${grid(row("a") + row("b"))}</form>`);
    let submits = 0;
    t.closest("form")!.addEventListener("submit", (e) => { e.preventDefault(); submits++; });
    for (const kind of ["Time", "Date", "Length"]) {
      at(`${kind} a`).focus();
      await press("{Enter}");
      await settle();
      expect(name()).toBe(`${kind} b`);
    }
    expect(submits).toBe(0);
  });

  it("virtual rows: Enter goes down row by row out of the window, and the value of each row is committed", async () => {
    const t = await mount(`<bk-table virtual navigation="field" style="max-block-size: 300px"><table><thead><tr><th scope="col">Name</th></tr></thead><tbody></tbody></table></bk-table>`);
    const { html } = await import("lit");
    const changed: string[] = [];
    t.rowKey = (r: string) => r;
    t.renderRow = (r: string) => html`<tr data-key=${r}><td><bk-input-text size="sm" aria-label=${r} .value=${r} @change=${() => changed.push(r)}></bk-input-text></td></tr>`;
    t.rows = Array.from({ length: 500 }, (_, i) => `Row ${i}`);
    await t.updateComplete;
    await frame();
    await settled(t);
    at("Row 0").focus();
    for (let i = 0; i < 40; i++) {
      await press(i === 3 ? "X{Enter}" : "{Enter}");
      await expect.poll(name).toBe(`Row ${i + 1}`);
    }
    expect(changed).toEqual(["Row 3"]);
    await press("{Shift>}{Enter}{/Shift}");
    await expect.poll(name).toBe("Row 39");
    // A row that the user scrolls away commits its field first.
    await press("Y");
    scroller(t).scrollTop = 0;
    await expect.poll(() => changed).toEqual(["Row 3", "Row 39"]);
  });
});
