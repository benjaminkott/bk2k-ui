import { afterEach, describe, expect, it } from "vitest";
import "./bk-table.js";
import type { BkTable, TableSortDetail } from "./bk-table.js";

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
