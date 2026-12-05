import { afterEach, describe, expect, it } from "vitest";
import "./bk-table.js";
import type { BkTable } from "./bk-table.js";

// This file imports only bk-table: the elements of its optional features must load late.
const optional = ["bk-checkbox", "bk-filter-bar", "bk-popover", "bk-menu-context", "bk-menu-item", "bk-skeleton", "bk-input-number", "bk-input-text"];
const defined = () => optional.filter((tag) => customElements.get(tag));

async function mount(attrs: string, head = `<th scope="col">Name</th>`): Promise<BkTable> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-table ${attrs}><table><thead><tr>${head}</tr></thead><tbody><tr data-key="a"><td>Alpha</td></tr></tbody></table></bk-table>`;
  document.body.append(host);
  const t = host.querySelector("bk-table")!;
  await t.updateComplete;
  return t;
}

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-table optional features", () => {
  it("a plain sortable table loads no optional element", async () => {
    await mount("sortable");
    expect(defined()).toEqual([]);
  });

  it("updateComplete includes the elements of the selection, the filters and the column menu", async () => {
    const t = await mount(`selection="multiple" column-menu`, `<th scope="col" data-filter="name">Name</th>`);
    expect(customElements.get("bk-checkbox")).toBeDefined();
    expect(customElements.get("bk-popover")).toBeDefined();
    expect(customElements.get("bk-filter-bar")).toBeDefined();
    expect(customElements.get("bk-menu-context")).toBeDefined();
    expect(t.shadowRoot!.querySelector(".filter-popover")!.matches(":defined")).toBe(true);
    expect(t.querySelector("tbody bk-checkbox")!.matches(":defined")).toBe(true);
  });
});
