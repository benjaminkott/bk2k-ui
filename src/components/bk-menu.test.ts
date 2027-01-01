import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-context.js";
import "./bk-menu-label.js";
import "./bk-status-dot.js";
import "./bk-menu-list.js";
import type { BkMenu, MenuSelectDetail } from "./bk-menu.js";
import { BkMenuItem as BkMenuItemCtor } from "./bk-menu-item.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import { frames } from "../test-utils.js";
import "./bk-menu-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkMenu> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.querySelector("bk-menu")!;
}

const markup = `<bk-menu>
  <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>
  <bk-menu-item value="edit" icon="edit">Edit</bk-menu-item>
  <bk-menu-item value="copy" disabled>Copy</bk-menu-item>
  <bk-menu-item value="duplicate">Duplicate</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
</bk-menu>`;

const triggerButton = (m: BkMenu) => m.querySelector("bk-button")!.shadowRoot!.querySelector("button")!;
const panel = (m: BkMenu) => m.shadowRoot!.querySelector<HTMLElement>("[popover]")!;
const item = (m: BkMenu, value: string) => m.querySelector<BkMenuItem>(`bk-menu-item[value="${value}"]`)!;
/** The menu item that has focus, if any. */
const focusedItem = () => (deepActiveElement()?.getRootNode() as ShadowRoot | undefined)?.host?.getAttribute?.("value") ?? null;
async function frame(m: BkMenu) {
  await m.updateComplete;
  await frames(2);
}

// Anchored placement is under test here; the sheet below --bk-sheet-below has its own tests.
document.documentElement.style.setProperty("--bk-sheet-below", "0px");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-menu", () => {
  it("a destructive item has a red icon; its label and its highlight are those of the other items", async () => {
    const m = await mount(markup);
    m.show();
    await frame(m);
    const look = (i: BkMenuItem) => {
      i.focus();
      const row = i.shadowRoot!.querySelector(".item")!;
      row.getAnimations().forEach((a) => a.finish());
      return [getComputedStyle(row).color, getComputedStyle(row).backgroundColor];
    };
    const danger = item(m, "delete"), other = m.querySelector<BkMenuItem>("bk-menu-item:not([tone])")!;
    expect(look(danger)).toEqual(look(other));
    const probe = document.createElement("i");
    probe.style.color = "var(--bk-danger-text)";
    m.append(probe);
    expect(getComputedStyle(danger.shadowRoot!.querySelector("bk-icon")!).color).toBe(getComputedStyle(probe).color);
  });

  it("lays out its items the same wherever it stands: text styles of the trigger's context stay outside", async () => {
    const m = await mount(`<div style="text-align: end; text-transform: uppercase; letter-spacing: 0.2em; font-weight: 700; white-space: nowrap">${markup}</div>`);
    const p = panel(m);
    const text = getComputedStyle(p);
    expect([text.textAlign, text.textTransform, text.letterSpacing, text.fontWeight, text.whiteSpace]).toEqual(["start", "none", "normal", "400", "normal"]);
    // The items are slotted into the panel: they inherit from it, not from the cell.
    expect(getComputedStyle(item(m, "edit")).textAlign).toBe("start");
  });

  it("lets items with a second line grow wider before they wrap", async () => {
    const long = "build and export the assembled product as one file, a part per colour, or as separate files";
    const plain = await mount(`<bk-menu><bk-button slot="trigger" label="More" icon="more-vert"></bk-button><bk-menu-item>${long}</bk-menu-item></bk-menu>`);
    const narrow = parseFloat(getComputedStyle(panel(plain)).maxWidth);
    document.body.innerHTML = "";
    const rich = await mount(`<bk-menu><bk-button slot="trigger" label="More" icon="more-vert"></bk-button><bk-menu-item description="${long}">Build</bk-menu-item></bk-menu>`);
    expect(parseFloat(getComputedStyle(panel(rich)).maxWidth)).toBeGreaterThan(narrow);
  });

  it("is as tall as the room in the window: a long menu doesn't scroll while the window has room", async () => {
    const rows = Array.from({ length: 12 }, (_, i) => `<bk-menu-item value="i${i}">Item ${i}</bk-menu-item>`).join("");
    const m = await mount(`<bk-menu style="position: fixed; top: 8px; left: 8px">
      <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>${rows}</bk-menu>`);
    m.show();
    await frame(m);
    const list = m.shadowRoot!.querySelector("bk-menu-list")!;
    expect(panel(m).getBoundingClientRect().height).toBeGreaterThan(360);
    expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight + 1);
    expect(panel(m).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  });

  it("opens on the side with more room and keeps inside the window", async () => {
    const rows = Array.from({ length: 40 }, (_, i) => `<bk-menu-item value="i${i}">Item ${i}</bk-menu-item>`).join("");
    const m = await mount(`<bk-menu style="position: fixed; bottom: 8px; left: 8px">
      <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>${rows}</bk-menu>`);
    m.show();
    await frame(m);
    const box = panel(m).getBoundingClientRect();
    const trigger = m.querySelector("bk-button")!.getBoundingClientRect();
    expect(box.bottom).toBeLessThanOrEqual(trigger.top);
    expect(box.top).toBeGreaterThanOrEqual(0);
  });

  it("a menu that fits opens at its placement, also where the other side has more room", async () => {
    const m = await mount(`<bk-menu style="position: fixed; top: 60%; left: 8px">
      <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button><bk-menu-item value="a">Rename</bk-menu-item></bk-menu>`);
    const trigger = () => m.querySelector("bk-button")!.getBoundingClientRect();
    m.show();
    await frame(m);
    expect(panel(m).getBoundingClientRect().top).toBeGreaterThanOrEqual(trigger().bottom);
    // The next time it has too many items for the room below, and after that it fits again.
    m.hide();
    await frame(m);
    const more = Array.from({ length: 40 }, () => m.appendChild(document.createElement("bk-menu-item")));
    for (const i of more) i.textContent = "Item";
    m.show();
    await frame(m);
    expect(panel(m).getBoundingClientRect().bottom).toBeLessThanOrEqual(trigger().top);
    m.hide();
    await frame(m);
    for (const i of more) i.remove();
    m.show();
    await frame(m);
    expect(panel(m).getBoundingClientRect().top).toBeGreaterThanOrEqual(trigger().bottom);
  });

  it("mirrors a radio item's check column at its end; a plain item ends as it starts", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger" label="More" icon="more-vert"></bk-button>
      <bk-menu-item value="a" type="radio" icon="edit">Alpha</bk-menu-item><bk-menu-item value="b" icon="edit">Beta</bk-menu-item></bk-menu>`);
    m.show();
    await frame(m);
    const [radio, plain] = [...m.querySelectorAll("bk-menu-item")];
    const row = (el: Element) => el.shadowRoot!.querySelector(".item")!;
    const style = (el: Element) => getComputedStyle(row(el));
    // The radio row's icon starts after the (empty) check column: the end keeps the same distance.
    const box = row(radio).getBoundingClientRect();
    const icon = radio.shadowRoot!.querySelector("bk-icon:not(.check)")!.getBoundingClientRect();
    expect(Math.round(parseFloat(style(radio).paddingInlineEnd))).toBe(Math.round(icon.left - box.left));
    expect(style(plain).paddingInlineEnd).toBe(style(plain).paddingInlineStart);
  });

  it("keeps a status dot at the start a dot, centred in the icon column", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger" label="More" icon="more-vert"></bk-button>
      <bk-menu-item value="a"><bk-status-dot slot="start" tone="success" label="Online"></bk-status-dot>Online</bk-menu-item>
      <bk-menu-item value="b" icon="edit">Edit</bk-menu-item></bk-menu>`);
    m.show();
    await frame(m);
    const dot = m.querySelector("bk-status-dot")!.getBoundingClientRect();
    expect(Math.round(dot.width)).toBe(Math.round(dot.height));
    const [a, b] = [...m.querySelectorAll("bk-menu-item")].map((i) => i.shadowRoot!.querySelector(".start")!.getBoundingClientRect());
    expect(Math.round(a.left)).toBe(Math.round(b.left));
    expect(Math.round(a.width)).toBe(Math.round(b.width));
  });

  it("keeps a section heading in view while its items scroll under it", async () => {
    const rows = Array.from({ length: 30 }, (_, i) => `<bk-menu-item value="i${i}">Item ${i}</bk-menu-item>`).join("");
    const m = await mount(`<bk-menu style="--bk-menu-max-height: 200px">
      <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>
      <bk-menu-label>Project</bk-menu-label>${rows}</bk-menu>`);
    m.show();
    await frame(m);
    const list = m.shadowRoot!.querySelector("bk-menu-list")!;
    list.scrollTop = 300;
    await frame(m);
    const label = m.querySelector("bk-menu-label")!;
    expect(Math.round(label.getBoundingClientRect().top)).toBe(Math.round(list.getBoundingClientRect().top));
    expect(getComputedStyle(label).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("wires roles and aria state on the trigger's real button", async () => {
    const m = await mount(markup);
    const btn = triggerButton(m);
    expect(btn.getAttribute("aria-haspopup")).toBe("menu");
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(panel(m).getAttribute("role")).toBe("menu");
    expect(item(m, "edit").shadowRoot!.querySelector(".item")!.getAttribute("role")).toBe("menuitem");
    expect(item(m, "copy").shadowRoot!.querySelector(".item")!.getAttribute("aria-disabled")).toBe("true");
    m.show();
    await frame(m);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
  });

  it("Enter on the trigger opens and focuses the first item; arrows skip disabled and wrap", async () => {
    const m = await mount(markup);
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(m.open).toBe(true);
    expect(panel(m).matches(":popover-open")).toBe(true);
    expect(focusedItem()).toBe("edit");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("duplicate");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("delete");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("edit");
    await userEvent.keyboard("{ArrowUp}");
    expect(focusedItem()).toBe("delete");
    await userEvent.keyboard("{Home}");
    expect(focusedItem()).toBe("edit");
    await userEvent.keyboard("{End}");
    expect(focusedItem()).toBe("delete");
  });

  it("ArrowUp on the trigger opens on the last item, ArrowDown on the first", async () => {
    const m = await mount(markup);
    triggerButton(m).focus();
    await userEvent.keyboard("{ArrowUp}");
    await frame(m);
    expect(focusedItem()).toBe("delete");
    await userEvent.keyboard("{Escape}");
    await frame(m);
    await userEvent.keyboard("{ArrowDown}");
    await frame(m);
    expect(focusedItem()).toBe("edit");
  });

  it("a menu of choices opens on the checked radio item; ArrowUp still opens on the last", async () => {
    const m = await mount(`<bk-menu>
      <bk-button variant="ghost" slot="trigger" icon="tune" label="Mode"></bk-button>
      <bk-menu-item type="radio" name="mode" value="ask">Ask</bk-menu-item>
      <bk-menu-item type="radio" name="mode" value="auto" checked>Auto</bk-menu-item>
      <bk-menu-item type="radio" name="mode" value="full">Full</bk-menu-item>
    </bk-menu>`);
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(focusedItem()).toBe("auto");
    await userEvent.keyboard("{Escape}");
    await frame(m);
    await userEvent.keyboard("{ArrowUp}");
    await frame(m);
    expect(focusedItem()).toBe("full");
  });

  it("typeahead jumps to the next matching item", async () => {
    const m = await mount(markup);
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    await userEvent.keyboard("d");
    expect(focusedItem()).toBe("duplicate");
    await userEvent.keyboard("d");
    expect(focusedItem()).toBe("delete");
  });

  it("Esc calls preventDefault and lets the key bubble: the handler of an app sees defaultPrevented", async () => {
    const m = await mount(markup);
    const seen: boolean[] = [];
    const log = (e: KeyboardEvent) => { if (e.key === "Escape") seen.push(e.defaultPrevented); };
    document.addEventListener("keydown", log);
    try {
      triggerButton(m).focus();
      await userEvent.keyboard("{Enter}");
      await frame(m);
      await userEvent.keyboard("{Escape}");
      await frame(m);
      expect(m.open).toBe(false);
      // Nothing open: the key is the app's.
      await userEvent.keyboard("{Escape}");
      expect(seen).toEqual([true, false]);
    } finally {
      document.removeEventListener("keydown", log);
    }
  });

  it("Esc closes and returns focus to the trigger", async () => {
    const m = await mount(markup);
    let closes = 0;
    m.addEventListener("close", () => closes++);
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    await userEvent.keyboard("{Escape}");
    await frame(m);
    expect(m.open).toBe(false);
    expect(panel(m).matches(":popover-open")).toBe(false);
    expect(deepActiveElement()).toBe(triggerButton(m));
    expect(triggerButton(m).getAttribute("aria-expanded")).toBe("false");
    expect(closes).toBe(1);
  });

  it("Tab closes the menu", async () => {
    const m = await mount(markup + `<button id="after">after</button>`);
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    await userEvent.keyboard("{Tab}");
    await frame(m);
    expect(m.open).toBe(false);
    expect(focusedItem()).toBe(null);
  });

  it("Enter on an item fires click on the item and select on the menu, then closes", async () => {
    const m = await mount(markup);
    const events: string[] = [];
    let detail: MenuSelectDetail | undefined;
    item(m, "duplicate").addEventListener("click", () => events.push("click"));
    m.addEventListener("select", (e) => {
      events.push("select");
      detail = (e as CustomEvent<MenuSelectDetail>).detail;
    });
    triggerButton(m).focus();
    await userEvent.keyboard("{Enter}");
    await frame(m);
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(events).toEqual(["click", "select"]);
    expect(detail?.value).toBe("duplicate");
    expect(detail?.item).toBe(item(m, "duplicate"));
    expect(m.open).toBe(false);
    expect(deepActiveElement()).toBe(triggerButton(m));
  });

  it("a cancelled select keeps the menu open", async () => {
    const m = await mount(markup);
    m.addEventListener("select", (e) => e.preventDefault());
    m.show();
    await frame(m);
    await userEvent.click(item(m, "edit"));
    await frame(m);
    expect(m.open).toBe(true);
  });

  it("disabled items can't be chosen", async () => {
    const m = await mount(markup);
    let selects = 0;
    m.addEventListener("select", () => selects++);
    m.show();
    await frame(m);
    item(m, "copy").click();
    await frame(m);
    expect(selects).toBe(0);
    expect(m.open).toBe(true);
  });

  it("checkbox and radio items toggle their state", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger">View</bk-button>
      <bk-menu-item type="checkbox" value="grid">Grid</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="name" checked>Name</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="date">Date</bk-menu-item></bk-menu>`);
    m.addEventListener("select", (e) => e.preventDefault());
    m.show();
    await frame(m);
    item(m, "grid").click();
    item(m, "date").click();
    await frame(m);
    expect(item(m, "grid").checked).toBe(true);
    expect(item(m, "grid").shadowRoot!.querySelector(".item")!.getAttribute("role")).toBe("menuitemcheckbox");
    expect(item(m, "grid").shadowRoot!.querySelector(".item")!.getAttribute("aria-checked")).toBe("true");
    expect(item(m, "name").checked).toBe(false);
    expect(item(m, "date").checked).toBe(true);
  });

  it("mouse: trigger click opens, a second click closes instead of reopening", async () => {
    const m = await mount(markup);
    await userEvent.click(m.querySelector("bk-button")!);
    await frame(m);
    expect(m.open).toBe(true);
    await userEvent.click(m.querySelector("bk-button")!);
    await frame(m);
    expect(m.open).toBe(false);
  });

  it("an outside click closes it", async () => {
    const m = await mount(markup + `<p id="outside" style="padding:40px">outside</p>`);
    m.show();
    await frame(m);
    await userEvent.click(document.getElementById("outside")!);
    await frame(m);
    expect(m.open).toBe(false);
  });

  it("items with href render real links", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger">Go</bk-button><bk-menu-item href="#docs" shortcut="⌘D">Docs</bk-menu-item></bk-menu>`);
    const a = m.querySelector("bk-menu-item")!.shadowRoot!.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("#docs");
    expect(a.getAttribute("role")).toBe("menuitem");
    expect(a.textContent).toContain("⌘D");
  });

  it("opens below the trigger, in the top layer", async () => {
    const m = await mount(`<div style="padding:40px; overflow:hidden; height:60px">${markup}</div>`);
    m.show();
    await frame(m);
    panel(m).getAnimations().forEach((a) => a.finish());
    const t = m.querySelector("bk-button")!.getBoundingClientRect();
    const p = panel(m).getBoundingClientRect();
    expect(Math.abs(p.top - (t.bottom + 4))).toBeLessThan(2);
    expect(Math.abs(p.left - t.left)).toBeLessThan(2);
    expect(p.height).toBeGreaterThan(100); // not clipped by the overflow:hidden parent
  });

  it("does not scroll sideways: a divider runs to the panel edge inside the scrolling list", async () => {
    const m = await mount(markup);
    m.show();
    await frame(m);
    panel(m).getAnimations().forEach((a) => a.finish());
    const list = m.shadowRoot!.querySelector("bk-menu-list")!;
    expect(list.scrollWidth).toBe(list.clientWidth);
    const d = m.querySelector("bk-menu-divider")!.getBoundingClientRect();
    const p = panel(m).getBoundingClientRect();
    expect(d.left - p.left).toBeLessThanOrEqual(1);
    expect(p.right - d.right).toBeLessThanOrEqual(1);
  });

  it("falls back to a translated name without label or trigger; label wins", async () => {
    const m = await mount(`<div lang="de"><bk-menu><bk-menu-item>Edit</bk-menu-item></bk-menu></div>`);
    expect(panel(m).getAttribute("aria-label")).toBe("Menü");
    m.label = "Aktionen";
    await m.updateComplete;
    expect(panel(m).getAttribute("aria-label")).toBe("Aktionen");
  });
});

describe("bk-menu filter, footer, tiles", () => {
  const long = `<bk-menu filter>
    <bk-button slot="trigger">Add</bk-button>
    <bk-menu-label>backoffice</bk-menu-label>
    <bk-menu-item value="a1" description="Fix the build">Ada</bk-menu-item>
    <bk-menu-item value="a2" description="Write docs">Bert</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-label>bk2k-ui</bk-menu-label>
    <bk-menu-item value="b1" description="Nested nav">Cleo</bk-menu-item>
    <span slot="footer" class="note">Shown in the open group</span>
  </bk-menu>`;
  const field = (m: BkMenu) => m.shadowRoot!.querySelector<HTMLElement & { value: string }>(".filter bk-input-text")!;

  it("focuses the field on open; typing hides what doesn't match, with empty sections", async () => {
    const m = await mount(long);
    m.show();
    await frame(m);
    expect(deepActiveElement()?.closest?.("bk-input-text") ?? (deepActiveElement()?.getRootNode() as ShadowRoot).host).toBe(field(m));
    expect(panel(m).getAttribute("role")).toBe("dialog");
    expect(m.shadowRoot!.querySelector("bk-menu-list")!.hasAttribute("role")).toBe(false);
    await userEvent.keyboard("nested");
    await frame(m);
    expect(item(m, "a1").hidden).toBe(true);
    expect(item(m, "b1").hidden).toBe(false); // matched by its description
    const [labelA, labelB] = [...m.querySelectorAll("bk-menu-label")] as HTMLElement[];
    expect(labelA.hidden).toBe(true);
    expect(labelB.hidden).toBe(false);
    expect((m.querySelector("bk-menu-divider") as HTMLElement).hidden).toBe(true);
    // ↓ goes to the first match, ↑ back to the field.
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("b1");
    await userEvent.keyboard("{ArrowUp}");
    expect((deepActiveElement()?.getRootNode() as ShadowRoot).host).toBe(field(m));
    // A section label matches all its items.
    await userEvent.keyboard("{ArrowUp}");
    (field(m) as HTMLElement & { value: string }).value = "";
    await userEvent.keyboard("bk2k");
    await frame(m);
    expect(item(m, "b1").hidden).toBe(false);
    expect(item(m, "a1").hidden).toBe(true);
    await userEvent.keyboard("zzz");
    await frame(m);
    expect(m.shadowRoot!.querySelector(".empty")!.textContent).toBe("No matches");
  });

  it("matches every word, across the label, the description and the section's name; not the section's note", async () => {
    const m = await mount(`<bk-menu filter>
      <bk-button slot="trigger">Add</bk-button>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>backoffice<span slot="end">WSL</span></bk-menu-label>
      <bk-menu-item value="a1" description="Fix the build">Ada</bk-menu-item>
      <bk-menu-item value="a2" description="Write docs">Bert</bk-menu-item>
      <bk-menu-label>bk2k-ui</bk-menu-label>
      <bk-menu-item value="b1" description="Fix the menu">Cleo</bk-menu-item>
    </bk-menu>`);
    m.show();
    await frame(m);
    await userEvent.keyboard("backoffice fix");
    await frame(m);
    expect(["a1", "a2", "b1"].map((v) => item(m, v).hidden)).toEqual([false, true, true]);
    (field(m) as HTMLElement & { value: string }).value = "";
    await userEvent.keyboard("wsl");
    await frame(m);
    expect(["a1", "a2", "b1"].map((v) => item(m, v).hidden)).toEqual([true, true, true]);
  });

  it("a label puts its picture in the items' icon column and its note at the end", async () => {
    const m = await mount(`<bk-menu>
      <bk-button slot="trigger">Add</bk-button>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>backoffice<span slot="end">WSL</span></bk-menu-label>
      <bk-menu-item value="a1" icon="edit">Ada</bk-menu-item>
    </bk-menu>`);
    m.show();
    await frame(m);
    const label = m.querySelector("bk-menu-label")!;
    const name = label.shadowRoot!.querySelector(".name")!.getBoundingClientRect();
    const itemLabel = item(m, "a1").shadowRoot!.querySelector(".label")!.getBoundingClientRect();
    expect(Math.abs(name.left - itemLabel.left)).toBeLessThan(1);
    const note = label.querySelector("[slot=end]")!.getBoundingClientRect();
    expect(note.left).toBeGreaterThan(name.left);
    expect(Math.abs(note.right - label.shadowRoot!.querySelector(".group-label")!.getBoundingClientRect().right)).toBeLessThan(20);
  });

  it("an item's start content sits in the icon column: a status dot's label lines up with an icon's", async () => {
    const m = await mount(`<bk-menu>
      <bk-button slot="trigger">Add</bk-button>
      <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>backoffice</bk-menu-label>
      <bk-menu-item value="a1" icon="edit">Ada</bk-menu-item>
      <bk-menu-item value="a2"><bk-status-dot slot="start" tone="success"></bk-status-dot>Bert</bk-menu-item>
    </bk-menu>`);
    m.show();
    await frame(m);
    const left = (v: string) => item(m, v).shadowRoot!.querySelector(".label")!.getBoundingClientRect().left;
    expect(Math.abs(left("a1") - left("a2"))).toBeLessThan(1);
    const name = m.querySelector("bk-menu-label")!.shadowRoot!.querySelector(".name")!.getBoundingClientRect();
    expect(Math.abs(name.left - left("a2"))).toBeLessThan(1);
  });

  it("Enter in the field passes over a match that is off with a reason", async () => {
    const m = await mount(`<bk-menu filter><bk-button slot="trigger">Open</bk-button>
      <bk-menu-item value="one" disabled-reason="Not yet.">Plan one</bk-menu-item><bk-menu-item value="two">Plan two</bk-menu-item></bk-menu>`);
    const got: string[] = [];
    m.addEventListener("select", (e) => got.push((e as CustomEvent<{ value: string }>).detail.value));
    m.show();
    await settle();
    field(m).focus();
    await userEvent.keyboard("plan{Enter}");
    expect(got).toEqual(["two"]);
  });

  it("Enter in the field chooses the first match; closing clears the filter", async () => {
    const m = await mount(long);
    const picked: string[] = [];
    m.addEventListener("select", (e) => picked.push((e as CustomEvent<MenuSelectDetail>).detail.value));
    m.show();
    await frame(m);
    await userEvent.keyboard("bert{Enter}");
    await frame(m);
    expect(picked).toEqual(["a2"]);
    expect(m.open).toBe(false);
    expect(item(m, "a1").hidden).toBe(false);
    expect(field(m).value).toBe("");
  });

  it("the footer's content starts where a section label starts, and a field label in it reads like one", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-menu><button slot="trigger">Open</button><bk-menu-label>Model</bk-menu-label>
      <bk-menu-item value="a">Large</bk-menu-item>
      <bk-segmented slot="footer" label="Reasoning" value="low"><bk-segmented-item value="low">Low</bk-segmented-item><bk-segmented-item value="high">High</bk-segmented-item></bk-segmented></bk-menu>`;
    document.body.append(host);
    await import("./bk-segmented.js");
    const m = host.querySelector<BkMenu>("bk-menu")!;
    await m.updateComplete;
    m.show();
    await frame(m);
    const name = host.querySelector("bk-menu-label")!.shadowRoot!.querySelector<HTMLElement>(".name")!;
    const label = host.querySelector("bk-segmented")!.shadowRoot!.querySelector<HTMLElement>(".label")!;
    expect(Math.abs(label.getBoundingClientRect().left - name.getBoundingClientRect().left)).toBeLessThan(0.5);
    for (const p of ["fontSize", "fontWeight", "color"] as const) expect(getComputedStyle(label)[p], p).toBe(getComputedStyle(name.parentElement!)[p]);
  });

  it("the footer shows below the items and stays out of the list", async () => {
    const m = await mount(long);
    m.show();
    await frame(m);
    const footer = m.shadowRoot!.querySelector<HTMLElement>("[part=footer]")!;
    expect(footer.hidden).toBe(false);
    const list = m.shadowRoot!.querySelector("bk-menu-list")!;
    expect(footer.getBoundingClientRect().top).toBeGreaterThanOrEqual(list.getBoundingClientRect().bottom);
    expect(list.items.length).toBe(3);
  });

  it("an item's description is a second line, not part of its typeahead text", async () => {
    const m = await mount(long);
    expect(item(m, "a1").text).toBe("Ada");
    expect(item(m, "a1").descriptionText).toBe("Fix the build");
    expect(item(m, "a1").shadowRoot!.querySelector("[part=description]")!.hasAttribute("hidden")).toBe(false);
  });

  it("tiles: a grid; arrows move by tile and by row", async () => {
    const m = await mount(`<bk-menu variant="tiles" style="--bk-menu-tile-columns: 2">
      <bk-button slot="trigger">Layout</bk-button>
      ${[1, 2, 3, 4].map((n) => `<bk-menu-item value="t${n}"><span slot="preview">▦</span>Layout ${n}</bk-menu-item>`).join("")}
    </bk-menu>`);
    m.show();
    await frame(m);
    expect(item(m, "t1").tile).toBe(true);
    item(m, "t1").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedItem()).toBe("t2");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("t4");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedItem()).toBe("t3");
    const r1 = item(m, "t1").getBoundingClientRect(), r2 = item(m, "t2").getBoundingClientRect();
    expect(r2.top).toBe(r1.top);
    expect(r2.left).toBeGreaterThan(r1.left);
  });

  it("tiles: a heading and a divider span the row above the tiles", async () => {
    const m = await mount(`<bk-menu variant="tiles" style="--bk-menu-tile-columns: 2">
      <bk-button slot="trigger">Layout</bk-button>
      <bk-menu-label>Layout</bk-menu-label>
      ${[1, 2].map((n) => `<bk-menu-item value="t${n}"><span slot="preview">▦</span>Layout ${n}</bk-menu-item>`).join("")}
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="t3"><span slot="preview">▦</span>Layout 3</bk-menu-item>
    </bk-menu>`);
    m.show();
    await frame(m);
    const label = m.querySelector("bk-menu-label")!.getBoundingClientRect();
    const r1 = item(m, "t1").getBoundingClientRect(), r2 = item(m, "t2").getBoundingClientRect();
    expect(r1.top).toBeGreaterThanOrEqual(label.bottom);
    expect(r2.top).toBe(r1.top);
    expect(label.right).toBeGreaterThanOrEqual(r2.right - 1);
    const divider = m.querySelector("bk-menu-divider")!.getBoundingClientRect();
    expect(divider.width).toBeGreaterThanOrEqual(r2.right - r1.left - 1);
    expect(item(m, "t3").getBoundingClientRect().top).toBeGreaterThan(divider.top);
  });
});

describe("bk-menu corners", () => {
  it("the panel is concentric with its rows: its radius is the row radius plus the padding and the border", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger">Open</bk-button><bk-menu-item value="a">A</bk-menu-item></bk-menu>`);
    m.show();
    await frame(m);
    const p = getComputedStyle(panel(m));
    const row = getComputedStyle(item(m, "a").shadowRoot!.querySelector(".item")!);
    const px = (v: string) => parseFloat(v);
    expect(px(p.borderTopLeftRadius)).toBeCloseTo(px(row.borderTopLeftRadius) + px(p.paddingTop) + px(p.borderTopWidth), 1);
    expect(px(p.borderTopLeftRadius)).toBeGreaterThan(px(row.borderTopLeftRadius));
  });
});

describe("bk-menu header", () => {
  it("shows the header above the items, at the start of their labels; the keyboard skips it", async () => {
    const m = await mount(`<bk-menu>
      <bk-button slot="trigger">Account</bk-button>
      <span slot="header" class="who">Alex Rivera</span>
      <bk-menu-item value="profile">Profile</bk-menu-item>
      <bk-menu-item value="out">Sign out</bk-menu-item>
    </bk-menu>`);
    m.show();
    await frame(m);
    const header = m.shadowRoot!.querySelector<HTMLElement>("[part=header]")!;
    expect(header.hidden).toBe(false);
    const list = m.shadowRoot!.querySelector("bk-menu-list")!;
    expect(header.getBoundingClientRect().bottom).toBeLessThanOrEqual(list.getBoundingClientRect().top);
    const who = m.querySelector<HTMLElement>(".who")!.getBoundingClientRect();
    const label = item(m, "profile").shadowRoot!.querySelector<HTMLElement>(".label")!.getBoundingClientRect();
    expect(Math.abs(who.left - label.left)).toBeLessThan(1);
    expect(focusedItem()).toBe("profile");
    await userEvent.keyboard("{ArrowUp}");
    expect(focusedItem()).toBe("out");
  });

  it("takes no space without header content", async () => {
    const m = await mount(`<bk-menu><bk-button slot="trigger">Open</bk-button><bk-menu-item value="a">A</bk-menu-item></bk-menu>`);
    m.show();
    await frame(m);
    expect(getComputedStyle(m.shadowRoot!.querySelector("[part=header]")!).display).toBe("none");
  });
});

describe("bk-menu: a trigger that is off", () => {
  it("does not open from a trigger with disabled-reason, by click or keys; the trigger stays focusable", async () => {
    const m = await mount(markup.replace('label="More"', 'label="More" disabled-reason="Nothing selected"'));
    const t = triggerButton(m);
    t.click();
    await frame(m);
    expect(m.open).toBe(false);
    t.focus();
    expect(deepActiveElement()).toBe(t);
    await userEvent.keyboard("{ArrowDown}");
    await frame(m);
    expect(m.open).toBe(false);
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(m.open).toBe(false);
    expect(panel(m).matches(":popover-open")).toBe(false);
  });
});

describe("bk-menu: submenus", () => {
  const sub = `<bk-menu>
    <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>
    <bk-menu-item value="edit">Edit</bk-menu-item>
    <bk-menu-item value="move">Move to
      <bk-menu-list slot="submenu" label="Move to"><bk-menu-item value="inbox">Inbox</bk-menu-item><bk-menu-item value="archive">Archive</bk-menu-item></bk-menu-list>
    </bk-menu-item>
    <bk-menu-item value="delete">Delete</bk-menu-item>
  </bk-menu>`;
  // Park the real pointer in a corner: a pointer left over a menu of an earlier test would move the highlight.
  beforeEach(async () => {
    const park = document.createElement("div");
    park.style.cssText = "position: fixed; right: 0; bottom: 0; width: 8px; height: 8px";
    document.body.append(park);
    await userEvent.hover(park);
  });
  const parent = (m: BkMenu) => item(m, "move");
  const row = (i: BkMenuItem) => i.shadowRoot!.querySelector<HTMLElement>(".item")!;
  const submenuPanel = (i: BkMenuItem) => i.shadowRoot!.querySelector<HTMLElement>(".submenu")!;
  async function openMenu(m: BkMenu) {
    triggerButton(m).click();
    await frame(m);
  }

  it("the parent row announces a menu popup, its state and shows a chevron; nested items are not items of the menu", async () => {
    const m = await mount(sub);
    await openMenu(m);
    expect(row(parent(m)).getAttribute("aria-haspopup")).toBe("menu");
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("false");
    expect(parent(m).shadowRoot!.querySelector("[part=chevron]")).not.toBeNull();
    expect(row(item(m, "edit")).hasAttribute("aria-haspopup")).toBe(false);
    expect(m.items.map((i) => i.value)).toEqual(["edit", "move", "delete"]);
  });

  it("ArrowRight opens the submenu and focuses its first item; ArrowLeft and Escape return to the parent", async () => {
    const m = await mount(sub);
    await openMenu(m);
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("move");
    await userEvent.keyboard("{ArrowRight}");
    await frame(m);
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("true");
    expect(submenuPanel(parent(m)).matches(":popover-open")).toBe(true);
    expect(focusedItem()).toBe("inbox");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("archive");
    // the submenu sits beside the parent, once its motion ended
    await Promise.all(submenuPanel(parent(m)).getAnimations().map((a) => a.finished));
    const p = row(parent(m)).getBoundingClientRect();
    const s = submenuPanel(parent(m)).getBoundingClientRect();
    expect(s.left).toBeGreaterThanOrEqual(p.right - 1);
    await userEvent.keyboard("{ArrowLeft}");
    await frame(m);
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("false");
    expect(focusedItem()).toBe("move");
    expect(m.open).toBe(true);
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(focusedItem()).toBe("inbox");
    await userEvent.keyboard("{Escape}");
    await frame(m);
    expect(focusedItem()).toBe("move");
    expect(m.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await frame(m);
    expect(m.open).toBe(false);
  });

  it("choosing a submenu item fires select and closes everything; the parent only opens", async () => {
    const m = await mount(sub);
    const values: string[] = [];
    m.addEventListener("select", (e) => values.push((e as CustomEvent<MenuSelectDetail>).detail.value));
    await openMenu(m);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await frame(m);
    expect(values).toEqual([]);
    expect(focusedItem()).toBe("inbox");
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(values).toEqual(["inbox"]);
    expect(m.open).toBe(false);
    expect(submenuPanel(parent(m)).matches(":popover-open")).toBe(false);
  });

  it("opens on hover after a delay and closes when the pointer goes to another item", async () => {
    const m = await mount(sub);
    await openMenu(m);
    row(parent(m)).dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    await new Promise((r) => setTimeout(r, 300));
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("true");
    const r = row(item(m, "delete")).getBoundingClientRect();
    document.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + 5, clientY: r.top + 5, bubbles: true, composed: true }));
    await new Promise((res) => setTimeout(res, 300));
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("false");
  });

  it("a pointer moving towards the submenu inside the hover-intent triangle keeps it open", async () => {
    const m = await mount(sub);
    await openMenu(m);
    const p = parent(m);
    p.openSubmenu("none");
    await frame(m);
    // The submenu moves in: its place counts at the end of the motion.
    await Promise.all(submenuPanel(p).getAnimations().map((a) => a.finished));
    const pr = row(p).getBoundingClientRect();
    const sr = submenuPanel(p).getBoundingClientRect();
    const at = (x: number, y: number, el: Element) => el.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: true, composed: true }));
    // inside the row, near its top end corner
    at(pr.right - 10, pr.top + 2, row(p));
    // below the row, on the line to the submenu's lower near corner
    const x = pr.right + 2;
    const y = pr.bottom + (sr.bottom - pr.bottom) * 0.02 + 1;
    const other = row(item(m, "delete"));
    const evt = new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: true, composed: true });
    expect(BkMenuItemCtor.pointerInTransit(evt)).toBe(true);
    at(x, y, other);
    await new Promise((res) => setTimeout(res, 100));
    expect(row(p).getAttribute("aria-expanded")).toBe("true");
    // far away from the triangle it closes
    at(pr.left + 2, pr.bottom + 60, other);
    await new Promise((res) => setTimeout(res, 150));
    expect(row(p).getAttribute("aria-expanded")).toBe("false");
  });

  it("closing the menu closes the submenu; in RTL the keys flip", async () => {
    const m = await mount(`<div dir="rtl">${sub}</div>`);
    await openMenu(m);
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    await frame(m);
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("false");
    await userEvent.keyboard("{ArrowLeft}");
    await frame(m);
    expect(row(parent(m)).getAttribute("aria-expanded")).toBe("true");
    const p = row(parent(m)).getBoundingClientRect();
    expect(submenuPanel(parent(m)).getBoundingClientRect().right).toBeLessThanOrEqual(p.left + 1);
    m.hide();
    await frame(m);
    expect(submenuPanel(parent(m)).matches(":popover-open")).toBe(false);
  });
});

describe("bk-menu API", () => {
  it("has no hover or selection options of the popover", async () => {
    const m = document.createElement("bk-menu") as BkMenu;
    expect("hover" in m).toBe(false);
    expect("selectionFor" in m).toBe(false);
    expect("sheet" in m).toBe(true);
    expect((document.createElement("bk-menu-context") as BkMenu).sheet).toBe("never");
  });
});

describe("bk-menu-item text", () => {
  it("has no marker comments of a template library in its text", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-menu-item><!--?lit$1$-->Rename<!----><span slot="end">F2</span></bk-menu-item>`;
    document.body.append(host);
    const item = host.querySelector("bk-menu-item") as HTMLElement & { text: string };
    expect(item.text).toBe("Rename");
    host.remove();
  });
});
