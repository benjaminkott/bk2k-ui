// A grid of fields shares the label, box and message tracks of each row (`bk-grid`). Each field of the library takes
// part: its box and its hint are on the lines of the field beside it.
import { expect, test } from "vitest";
import "./index.js";
import { settled } from "./test-utils.js";

test("each field of the library shares the rows of a field grid", async () => {
  const tags = Object.keys(import.meta.glob("./components/bk-*.ts"))
    .filter((f) => !/\.(test|stories)\.ts$/.test(f))
    .map((f) => f.slice(13, -3))
    .filter((tag) => (customElements.get(tag) as (CustomElementConstructor & { fieldLayout?: boolean }) | undefined)?.fieldLayout);
  // The list is not empty and contains the kinds of field: a text box, a choice, a date.
  expect(tags).toEqual(expect.arrayContaining(["bk-input-text", "bk-input-tags", "bk-select", "bk-select-tree", "bk-input-date", "bk-input-duration"]));
  const faults: string[] = [];
  for (const tag of tags) {
    const host = document.createElement("div");
    host.style.width = "640px";
    host.innerHTML = `<bk-grid><${tag} label="Field" hint="Short"></${tag}>
      <bk-input-text label="A label that is long enough to need two lines in this column of the grid, or three" hint="A hint that is long enough to need a second line in a narrow column."></bk-input-text></bk-grid>`;
    document.body.append(host);
    await settled(host);
    const grid = host.querySelector("bk-grid")!;
    const [field, text] = [...grid.children];
    const top = (el: Element, part: string) => Math.round(el.shadowRoot!.querySelector(part)?.getBoundingClientRect().top ?? NaN);
    if (!grid.matches(":state(field-rows)")) faults.push(`${tag}: the grid has no field rows`);
    else if (top(field, "[part~=box]") !== top(text, "[part~=box]")) faults.push(`${tag}: box at ${top(field, "[part~=box]")}, the text field at ${top(text, "[part~=box]")}`);
    else if (top(field, ".hint") !== top(text, ".hint")) faults.push(`${tag}: hint at ${top(field, ".hint")}, the text field at ${top(text, ".hint")}`);
    host.remove();
  }
  expect(faults).toEqual([]);
});
