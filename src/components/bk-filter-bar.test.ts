import { afterEach, describe, expect, it } from "vitest";
import "./bk-filter-bar.js";
import "../icons/flags/de.js";
import type { BkChip } from "./bk-chip.js";
import type { BkFilterBar, FilterBarRemoveDetail } from "./bk-filter-bar.js";

const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function mount(markup = "") {
  document.body.insertAdjacentHTML("beforeend", `<bk-filter-bar>${markup}</bk-filter-bar>`);
  const bar = document.body.lastElementChild as BkFilterBar;
  bar.items = [{ key: "status", label: "Status: Open" }, { key: "owner", label: "Owner: Alex Rivera" }];
  await bar.updateComplete;
  await wait();
  return bar;
}
const chips = (bar: BkFilterBar) => [...bar.shadowRoot!.querySelectorAll<HTMLElement>("bk-chip")];
const live = () => document.querySelector("[data-bk-announcer]")?.textContent;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-filter-bar", () => {
  it("shows one removable chip per filter in a named chip group and a Clear all button", async () => {
    const bar = await mount();
    expect(chips(bar).map((c) => c.textContent)).toEqual(["Status: Open", "Owner: Alex Rivera"]);
    expect(chips(bar).every((c) => c.hasAttribute("removable"))).toBe(true);
    expect(bar.shadowRoot!.querySelector("bk-chip-group")!.getAttribute("label")).toBe("Active filters");
    expect(bar.shadowRoot!.querySelector("[part=clear]")!.textContent!.trim()).toBe("Clear all");
  });

  it("an item with an icon shows it on its chip; an item without one has no icon", async () => {
    const bar = await mount();
    bar.items = [{ key: "language", label: "Language: German", icon: "flag-de" }, { key: "status", label: "Status: Open" }];
    await bar.updateComplete;
    expect(chips(bar).map((c) => c.getAttribute("icon"))).toEqual(["flag-de", null]);
    await (chips(bar)[0] as BkChip).updateComplete;
    expect(chips(bar)[0].shadowRoot!.querySelector("bk-icon")!.getAttribute("name")).toBe("flag-de");
    expect(chips(bar)[0].textContent).toBe("Language: German");
  });

  it("a chip fires remove with its key (once, not the chip's own event)", async () => {
    const bar = await mount();
    const seen: unknown[] = [];
    bar.addEventListener("remove", (e) => seen.push((e as CustomEvent<FilterBarRemoveDetail>).detail));
    chips(bar)[1].shadowRoot!.querySelector<HTMLButtonElement>("button.remove")!.click();
    expect(seen).toEqual([{ key: "owner" }]);
  });

  it("Clear all fires clear; the new count is announced after the app sets the items", async () => {
    const bar = await mount();
    let cleared = 0;
    bar.addEventListener("clear", () => { cleared++; bar.items = []; });
    bar.shadowRoot!.querySelector<HTMLElement>("[part=clear]")!.click();
    expect(cleared).toBe(1);
    await bar.updateComplete;
    await wait(80);
    expect(live()).toBe("No filters active");
    expect(bar.shadowRoot!.querySelector("bk-chip-group")).toBeNull();
  });

  it("without items and slots it takes no room; the start slot stays", async () => {
    const bar = await mount(`<button slot="start">Add filter</button>`);
    bar.items = [];
    await bar.updateComplete;
    expect(bar.shadowRoot!.querySelector<HTMLElement>("[part=base]")!.hidden).toBe(false);
    bar.querySelector("button")!.remove();
    await wait();
    await bar.updateComplete;
    expect(bar.shadowRoot!.querySelector<HTMLElement>("[part=base]")!.hidden).toBe(true);
  });

  it("label and clear-label override the texts", async () => {
    const bar = await mount();
    bar.label = "Filters of the list";
    bar.clearLabel = "Reset";
    await bar.updateComplete;
    expect(bar.shadowRoot!.querySelector("bk-chip-group")!.getAttribute("label")).toBe("Filters of the list");
    expect(bar.shadowRoot!.querySelector("[part=clear]")!.textContent!.trim()).toBe("Reset");
  });
});
