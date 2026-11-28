import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-chip-group.js";
import "./bk-chip.js";
import type { BkChipGroup } from "./bk-chip-group.js";
import type { BkChip } from "./bk-chip.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host;
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const chips = (host: Element) => [...host.querySelectorAll<BkChip>("bk-chip")];

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-chip-group", () => {
  it("removable chips: one Tab stop, arrows move, Backspace fires remove and the next chip takes the focus", async () => {
    const host = await mount(`<button>before</button><bk-chip-group label="Tags">
      <bk-chip removable>alpha</bk-chip><bk-chip removable>bravo</bk-chip><bk-chip removable>charlie</bk-chip>
    </bk-chip-group><button>after</button>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const [a, b, c] = chips(host);
    expect(internals(group).role).toBe("list");
    expect(a.getAttribute("role")).toBe("listitem");
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1]);
    host.querySelector("button")!.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(a);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(b);
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(c);
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(a);
    await userEvent.keyboard("{ArrowRight}");
    const removed: string[] = [];
    group.addEventListener("remove", (e) => {
      removed.push((e.target as BkChip).textContent!);
      (e.target as BkChip).remove();
    });
    await userEvent.keyboard("{Backspace}");
    await settle();
    expect(removed).toEqual(["bravo"]);
    expect(document.activeElement).toBe(c);
    expect(c.tabIndex).toBe(0);
  });

  it("the remove button of a grouped chip is not a Tab stop; a lone chip keeps it", async () => {
    const host = await mount(`<bk-chip-group label="Tags"><bk-chip removable>alpha</bk-chip></bk-chip-group><bk-chip removable>lone</bk-chip>`);
    const [grouped, lone] = chips(host);
    expect(grouped.shadowRoot!.querySelector<HTMLElement>(".remove")!.tabIndex).toBe(-1);
    expect(lone.shadowRoot!.querySelector<HTMLElement>(".remove")!.tabIndex).toBe(0);
  });

  it("selection sets selected on the chosen chips, with a check mark", async () => {
    const host = await mount(`<bk-chip-group label="Filter" selection="multiple"><bk-chip value="a">A</bk-chip><bk-chip value="b">B</bk-chip></bk-chip-group>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const [a, b] = chips(host);
    group.values = ["b"];
    await group.updateComplete;
    await b.updateComplete;
    expect([a.selected, b.selected]).toEqual([false, true]);
    expect(b.shadowRoot!.querySelector(".check")).not.toBeNull();
    a.click();
    await group.updateComplete;
    await a.updateComplete;
    expect([a.selected, b.selected]).toEqual([true, true]);
    expect(a.hasAttribute("selected")).toBe(true);
  });

  it("plain chips without selection or remove are not focusable", async () => {
    const host = await mount(`<bk-chip-group label="Status"><bk-chip>one</bk-chip><bk-chip>two</bk-chip></bk-chip-group>`);
    expect(chips(host).map((c) => c.hasAttribute("tabindex"))).toEqual([false, false]);
  });

  it("selection=multiple: toggle buttons, form value, input and change", async () => {
    const host = await mount(`<form><bk-chip-group name="f" label="Filters" selection="multiple">
      <bk-chip value="open">Open</bk-chip><bk-chip value="done">Done</bk-chip><bk-chip>Later</bk-chip>
    </bk-chip-group></form>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const [open, done, later] = chips(host);
    expect(internals(group).role).toBe("toolbar");
    expect(open.getAttribute("role")).toBe("button");
    expect(open.getAttribute("aria-pressed")).toBe("false");
    let changes = 0;
    group.addEventListener("change", () => changes++);
    done.click();
    later.click();
    await group.updateComplete;
    expect(group.values).toEqual(["done", "Later"]);
    expect(done.getAttribute("aria-pressed")).toBe("true");
    expect(changes).toBe(2);
    expect(new FormData(host.querySelector("form")!).getAll("f")).toEqual(["done", "Later"]);
    done.focus();
    await userEvent.keyboard(" ");
    await group.updateComplete;
    expect(group.values).toEqual(["Later"]);
    host.querySelector("form")!.reset();
    await group.updateComplete;
    expect(group.values).toEqual([]);
  });

  it("selection=single: a listbox of options; required", async () => {
    const host = await mount(`<form><bk-chip-group name="s" label="Size" selection="single" required value="m">
      <bk-chip value="s">S</bk-chip><bk-chip value="m">M</bk-chip><bk-chip value="l">L</bk-chip>
    </bk-chip-group></form>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const [s, m, l] = chips(host);
    expect(internals(group).role).toBe("listbox");
    expect(m.getAttribute("aria-selected")).toBe("true");
    expect(m.tabIndex).toBe(0);
    expect(group.checkValidity()).toBe(true);
    l.focus();
    await userEvent.keyboard("{Enter}");
    await group.updateComplete;
    expect(group.value).toBe("l");
    expect([s, m, l].map((c) => c.getAttribute("aria-selected"))).toEqual(["false", "false", "true"]);
    expect(new FormData(host.querySelector("form")!).get("s")).toBe("l");
  });
});
