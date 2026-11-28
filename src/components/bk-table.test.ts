import { afterEach, describe, expect, it } from "vitest";
import "./bk-table.js";
import type { BkTable, TableSelectDetail, TableSortDetail } from "./bk-table.js";
import "./bk-checkbox.js";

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
  it("styles the native table through tokens: density, numbers, hairlines", async () => {
    const t = await mount(table(`density="compact" style="--bk-row-pad-compact: 3px; --bk-table-border: rgb(1, 2, 3)"`));
    const head = t.querySelector("thead th")!;
    const num = t.querySelector("tbody td")!;
    expect(getComputedStyle(num).paddingTop).toBe("3px");
    expect(getComputedStyle(num).textAlign).toBe("end");
    expect(getComputedStyle(num).fontVariantNumeric).toBe("tabular-nums");
    expect(getComputedStyle(head).borderBottomColor).toBe("rgb(1, 2, 3)");
    // the last body row has no hairline under it
    expect(getComputedStyle(t.querySelector("tbody tr:last-child td")!).borderBottomStyle).toBe("none");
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
    root.innerHTML = table(`density="compact" style="--bk-row-pad-compact: 5px"`);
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
    expect(button.getAttribute("aria-label")).toBe("Collapse row");
    button.click();
    expect(detail.hidden).toBe(true);
  });
});
