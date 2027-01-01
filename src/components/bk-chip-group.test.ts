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

describe("bk-chip-group max", () => {
  const seven = (attrs: string) => `<bk-chip-group label="Tags" ${attrs}>${["a", "b", "c", "d", "e", "f", "g"].map((t) => `<bk-chip>${t}</bk-chip>`).join("")}</bk-chip-group>`;
  const visible = (host: Element) => chips(host).filter((c) => getComputedStyle(c).display !== "none").length;
  const more = (group: Element) => group.shadowRoot!.querySelector<HTMLElement>("bk-button.more");
  const expandedOf = (group: Element) => more(group)!.shadowRoot!.querySelector("button")!.getAttribute("aria-expanded");
  const text = (group: Element) => (more(group)!.textContent ?? "").trim();

  it("shows the first max chips and a +N more button that expands and collapses", async () => {
    const host = await mount(seven(`max="3"`));
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    expect(visible(host)).toBe(3);
    expect(text(group)).toBe("+4 more");
    expect(expandedOf(group)).toBe("false");
    more(group)!.focus();
    more(group)!.click();
    await settle();
    await group.updateComplete;
    expect(visible(host)).toBe(7);
    expect(text(group)).toBe("Show less");
    expect(expandedOf(group)).toBe("true");
    expect(group.shadowRoot!.activeElement).toBe(more(group));
    more(group)!.click();
    await settle();
    await group.updateComplete;
    expect(visible(host)).toBe(3);
    expect(text(group)).toBe("+4 more");
  });

  it("never hides a single chip: max + 1 chips show all, without a button", async () => {
    const host = await mount(`<bk-chip-group label="Tags" max="3"><bk-chip>a</bk-chip><bk-chip>b</bk-chip><bk-chip>c</bk-chip><bk-chip>d</bk-chip></bk-chip-group>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    expect(visible(host)).toBe(4);
    expect(more(group)).toBeNull();
    const extra = document.createElement("bk-chip");
    extra.textContent = "e";
    group.append(extra);
    await settle();
    await group.updateComplete;
    expect(visible(host)).toBe(3);
    expect(text(group)).toBe("+2 more");
  });

  it("without max it shows all chips and no button", async () => {
    const host = await mount(seven(""));
    expect(visible(host)).toBe(7);
    expect(more(host.querySelector("bk-chip-group")!)).toBeNull();
  });

  it("arrow keys skip hidden chips; Tab reaches the button", async () => {
    const host = await mount(`<bk-chip-group label="Tags" max="2" selection="multiple">${["a", "b", "c", "d"].map((t) => `<bk-chip>${t}</bk-chip>`).join("")}</bk-chip-group>`);
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const [a, b] = chips(host);
    a.focus();
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(b);
    await userEvent.tab();
    expect(group.shadowRoot!.activeElement).toBe(more(group));
  });

  it("speaks German", async () => {
    const host = await mount(seven(`max="3" lang="de"`));
    const group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    expect(text(group)).toBe("+4 weitere");
    more(group)!.click();
    await settle();
    await group.updateComplete;
    expect(text(group)).toBe("Weniger anzeigen");
  });
});

describe("bk-chip-group nowrap", () => {
  const names = ["Exposure", "White balance", "Saturation", "Brightness", "Contrast", "Blacks"];
  const markup = (attrs: string) => `<div style="inline-size: 200px"><bk-chip-group ${attrs} selection="single" label="Control" value="Blacks">${names.map((n) => `<bk-chip>${n}</bk-chip>`).join("")}</bk-chip-group></div>`;
  const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

  it("keeps one row that scrolls; the chips keep their width", async () => {
    const wrapped = chips(await mount(markup(""))), row = chips(await mount(markup("nowrap")));
    const top = (list: BkChip[]) => new Set(list.map((c) => Math.round(c.getBoundingClientRect().top))).size;
    expect(top(wrapped)).toBeGreaterThan(1);
    expect(top(row)).toBe(1);
    row.forEach((c, i) => expect(c.getBoundingClientRect().width).toBeCloseTo(wrapped[i].getBoundingClientRect().width, 0));
    const group = row[0].parentElement!;
    expect(group.getBoundingClientRect().width).toBe(200);
  });

  it("the row does not cut the focus ring, and is as high as a row that wraps", async () => {
    const host = await mount(markup("nowrap")), row = host.querySelector("bk-chip-group")!.shadowRoot!.querySelector(".chips")!;
    await userEvent.tab();
    await userEvent.keyboard("{Home}");
    await frame();
    for (const keys of ["{Home}", "{End}"]) {
      await userEvent.keyboard(keys);
      await frame();
      const chip = document.activeElement as BkChip, style = getComputedStyle(chip);
      const ring = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
      expect(style.outlineStyle).not.toBe("none");
      expect(Number.parseFloat(style.outlineOffset)).toBeGreaterThanOrEqual(0);
      const c = chip.getBoundingClientRect(), r = row.getBoundingClientRect();
      for (const room of [c.top - r.top, r.bottom - c.bottom, c.left - r.left, r.right - c.right]) expect(room).toBeGreaterThanOrEqual(ring - 0.5);
    }
    expect(host.querySelector("bk-chip-group")!.getBoundingClientRect().height).toBe(chips(host)[0].getBoundingClientRect().height);
  });

  it("the chosen chip is in the view at the start and after a new value", async () => {
    const host = await mount(markup("nowrap")), group = host.querySelector<BkChipGroup>("bk-chip-group")!;
    const inView = (c: BkChip) => {
      const box = group.getBoundingClientRect(), r = c.getBoundingClientRect();
      return r.left >= box.left - 1 && r.right <= box.right + 1;
    };
    await frame();
    await frame();
    expect(inView(chips(host)[5])).toBe(true);
    expect(inView(chips(host)[0])).toBe(false);
    group.value = "Exposure";
    await group.updateComplete;
    await frame();
    await frame();
    expect(inView(chips(host)[0])).toBe(true);
  });
});
