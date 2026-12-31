import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import { loadHandleMenu } from "../internal/handle-menu.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-text.js";
import "./bk-stack.js";
import "./bk-switch.js";
import "./bk-spinner.js";
import "./bk-icon.js";
import "./bk-select.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkItem } from "./bk-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`)!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-item", () => {
  it("empty regions take no space", async () => {
    const host = await mount(`<bk-item>Only a title</bk-item><bk-item icon="lock" description="On">Security<span slot="end">Edit</span></bk-item>`);
    const [plain, full] = [...host.querySelectorAll<BkItem>("bk-item")];
    expect(part(plain, "start").hidden).toBe(true);
    expect(part(plain, "description").hidden).toBe(true);
    expect(part(plain, "end").hidden).toBe(true);
    expect(part(full, "start").hidden).toBe(false);
    expect(part(full, "description").textContent).toContain("On");
    expect(part(full, "end").hidden).toBe(false);
  });

  it("href: a real link named by the title, covering the row; end controls stay clickable", async () => {
    const host = await mount(`<bk-item href="#detail" description="3 files">Project<bk-button slot="end" size="sm">Share</bk-button></bk-item>`);
    const item = host.querySelector("bk-item")!;
    const link = part(item, "title") as HTMLAnchorElement;
    expect(link.localName).toBe("a");
    expect(link.getAttribute("href")).toBe("#detail");
    await expect.element(page.getByRole("link", { name: "Project" })).toBeInTheDocument();
    // a point in the row's padding hits the link's overlay; the button keeps its own hit area
    const row = part(item, "base").getBoundingClientRect();
    const hit = item.shadowRoot!.elementFromPoint(row.left + 2, row.top + 2);
    expect(hit).toBe(link);
    const button = item.querySelector("bk-button")!.getBoundingClientRect();
    expect(document.elementFromPoint(button.left + button.width / 2, button.top + button.height / 2)?.closest("bk-button")).not.toBeNull();
  });

  it("inline padding: none on a plain row, room for the hover background on a linked row", async () => {
    const host = await mount(`<bk-item>Plain</bk-item><bk-item href="#a">Linked</bk-item><bk-item style="--bk-item-pad-inline: 5px">Set</bk-item>`);
    const [plain, linked, set] = [...host.querySelectorAll("bk-item")].map((item) => getComputedStyle(part(item, "base")));
    expect(plain.paddingInlineStart).toBe("0px");
    expect(linked.paddingInlineStart).not.toBe("0px");
    expect(linked.paddingInlineEnd).toBe(linked.paddingInlineStart);
    expect(set.paddingInlineStart).toBe("5px");
  });

  it("a description with a truncated text stays inside the row and does not run under the end", async () => {
    const host = document.createElement("div");
    host.style.width = "900px";
    host.innerHTML = `<bk-item>Title<bk-cluster slot="description"><bk-text variant="small">9 min ago</bk-text>
      <bk-text variant="small" overflow="ellipsis" style="flex: 1 1 12rem">${"A long prompt ".repeat(60)}</bk-text></bk-cluster>
      <button slot="end">Resume</button></bk-item>`;
    document.body.append(host);
    const item = host.querySelector("bk-item")!;
    for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
    const desc = part(item, "description").getBoundingClientRect();
    const end = part(item, "end").getBoundingClientRect();
    expect(Math.round(end.top)).toBeLessThan(Math.round(desc.bottom));
    expect(desc.right).toBeLessThanOrEqual(end.left);
  });

  it("a container's private padding does not reach a plain row", async () => {
    const host = await mount(`<div style="--_pad-inline: 16px; --_bk-item-pad-inline: 16px"><bk-item>Plain</bk-item></div>`);
    expect(getComputedStyle(part(host.querySelector("bk-item")!, "base")).paddingInlineStart).toBe("0px");
  });
});

describe("bk-item-group", () => {
  it("is a named list of listitems with dividers", async () => {
    const host = await mount(`<bk-item-group label="Settings" divided style="--bk-row-pad: 3px">
      <bk-item>A</bk-item><bk-item>B</bk-item></bk-item-group>`);
    const ax = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
    const group = host.querySelector("bk-item-group")!;
    expect([ax(group).role, ax(group).ariaLabel]).toEqual(["list", "Settings"]);
    const [a, b] = [...host.querySelectorAll("bk-item")];
    expect([ax(a).role, ax(b).role]).toEqual(["listitem", "listitem"]);
    expect(getComputedStyle(part(a, "base")).paddingTop).toBe("3px");
    expect(getComputedStyle(a).borderTopStyle).toBe("none");
    expect(getComputedStyle(b).borderTopStyle).toBe("solid");
  });

  it("with a heading shows it in the group label look and names the inner list by it", async () => {
    const host = await mount(`<bk-item-group heading="This project" style="--bk-group-label-color: rgb(1, 2, 3)">
      <bk-item>A</bk-item><bk-item>B</bk-item></bk-item-group>`);
    const ax = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
    const group = host.querySelector("bk-item-group")!;
    const heading = part(group, "heading"), list = part(group, "list");
    expect(ax(group).role).toBe(null);
    expect([heading.getAttribute("role"), heading.getAttribute("aria-level"), heading.textContent]).toEqual(["heading", "4", "This project"]);
    expect(getComputedStyle(heading).color).toBe("rgb(1, 2, 3)");
    expect([list.getAttribute("role"), list.getAttribute("aria-labelledby")]).toEqual(["list", heading.id]);
    expect(heading.getBoundingClientRect().bottom).toBeLessThanOrEqual(host.querySelector("bk-item")!.getBoundingClientRect().top);
    expect(heading.getBoundingClientRect().left).toBe(part(host.querySelector("bk-item")!, "base").getBoundingClientRect().left);
    await expect.element(page.getByRole("list", { name: "This project" })).toBeInTheDocument();
    await expect.element(page.getByRole("heading", { level: 4, name: "This project" })).toBeInTheDocument();
    expect([...host.querySelectorAll("bk-item")].map((i) => ax(i).role)).toEqual(["listitem", "listitem"]);
  });

  it("with too little room the end moves below the text instead of overlapping it", async () => {
    const host = document.createElement("div");
    host.style.width = "240px";
    host.innerHTML = `<bk-item icon="home" description="A description that takes some room">Title
      <div slot="end" style="width: 180px; height: 20px"></div></bk-item>`;
    document.body.append(host);
    const item = host.querySelector("bk-item")!;
    await settle();
    await item.updateComplete;
    await settle();
    await item.updateComplete;
    const box = (sel: string) => item.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    expect(box(".end").top).toBeGreaterThanOrEqual(box(".text").bottom);
    host.style.width = "800px";
    expect(box(".end").top).toBeLessThan(box(".text").bottom);
    host.remove();
  });
});

describe("bk-item: the end in a narrow row", () => {
  const box = (item: Element, sel: string) => item.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
  const row = (width: number, end: string, attrs = "") => mount(`<div style="width: ${width}px"><bk-item ${attrs} description="A description that takes some room">
    <span slot="start" style="display: block; width: 56px; height: 42px"></span>Title${end}</bk-item></div>`);
  const block = (width: number) => `<span slot="end" style="display: block; width: ${width}px; height: 24px"></span>`;
  const min = (item: Element) => {
    const probe = document.createElement("div");
    probe.style.width = "calc(var(--bk-measure-min) * 0.75)";
    item.shadowRoot!.querySelector(".text")!.append(probe);
    const px = probe.getBoundingClientRect().width;
    probe.remove();
    return px;
  };

  it("the start visual does not count as text: the text beside the end is never narrower than its minimum", async () => {
    const host = await row(340, block(160));
    const item = host.querySelector("bk-item")!;
    const least = min(item);
    const lines = new Set<boolean>();
    for (let width = 260; width <= 640; width += 10) {
      (host.firstElementChild as HTMLElement).style.width = `${width}px`;
      expect(box(item, ".text").width, `${width}px`).toBeGreaterThanOrEqual(Math.min(least, width - 68) - 1);
      lines.add(box(item, ".end").top >= box(item, ".lead").bottom);
    }
    expect(lines.size).toBe(2);
  });

  it("--bk-item-text-min sets the smallest text beside the end", async () => {
    const host = await row(440, block(160));
    const item = host.querySelector<HTMLElement>("bk-item")!;
    expect(box(item, ".end").top).toBeLessThan(box(item, ".text").bottom);
    item.style.setProperty("--bk-item-text-min", "240px");
    expect(box(item, ".end").top).toBeGreaterThanOrEqual(box(item, ".lead").bottom);
  });

  it("a short end stays beside the text on a phone, also with a visual", async () => {
    const item = (await row(340, block(80))).querySelector("bk-item")!;
    expect(box(item, ".end").top).toBeLessThan(box(item, ".text").bottom);
  });

  it("controls that are wider than the row wrap and stay inside it", async () => {
    const item = (await row(300, block(120) + block(120) + block(120))).querySelector("bk-item")!;
    const outer = item.getBoundingClientRect();
    for (const el of item.querySelectorAll("[slot=end]")) {
      expect(el.getBoundingClientRect().left).toBeGreaterThanOrEqual(outer.left - 1);
      expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(outer.right + 1);
    }
  });

  it("overflow=ellipsis keeps the end beside the text", async () => {
    const item = (await row(300, block(80) + block(80), `overflow="ellipsis"`)).querySelector("bk-item")!;
    expect(box(item, ".end").top).toBeLessThan(box(item, ".text").bottom);
    const [a, b] = [...item.querySelectorAll("[slot=end]")].map((el) => el.getBoundingClientRect());
    expect(a.top).toBe(b.top);
  });

  it("the check of a selected row stays beside the text in a very narrow list", async () => {
    const host = await mount(`<div style="width: 200px"><bk-item-group selection="single" label="Plates"><bk-item value="a"><span slot="start" style="display: block; width: 56px; height: 42px"></span>Plate A</bk-item></bk-item-group></div>`);
    const item = host.querySelector("bk-item")!;
    expect(box(item, ".check").top).toBeLessThan(box(item, ".lead").bottom);
  });
});

describe("bk-item-group: selection", () => {
  const internalsOf = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
  const markup = (sel: string) => `<bk-item-group label="Files" selection="${sel}">
    <bk-item value="a">Alpha<bk-button slot="end" size="sm">Open</bk-button><bk-button slot="end" size="sm">Share</bk-button></bk-item>
    <bk-item value="b">Bravo</bk-item>
    <bk-item value="c">Charlie</bk-item>
  </bk-item-group>`;
  const key = async (k: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
    await settle();
  };

  it("is a grid of rows with one Tab stop; arrows move, Space selects", async () => {
    const host = await mount(markup("single"));
    const group = host.querySelector("bk-item-group")!;
    const [a, b, c] = [...host.querySelectorAll<BkItem>("bk-item")];
    await group.updateComplete;
    expect(internalsOf(group).role).toBe("grid");
    expect(internalsOf(group).ariaMultiSelectable).toBe("false");
    expect(internalsOf(a).role).toBe("row");
    expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([0, -1, -1]);
    expect(a.querySelector("bk-button")!.tabIndex).toBe(-1);
    const seen: string[][] = [];
    group.addEventListener("select", (e) => seen.push((e as CustomEvent<{ values: string[] }>).detail.values));
    a.focus();
    await key("ArrowDown");
    expect(document.activeElement).toBe(b);
    expect(b.tabIndex).toBe(0);
    await key(" ");
    expect(seen).toEqual([["b"]]);
    expect(group.values).toEqual(["b"]);
    expect(internalsOf(b).ariaSelected).toBe("true");
    await key("End");
    expect(document.activeElement).toBe(c);
    await key("Enter");
    expect(group.values).toEqual(["c"]);
  });

  it("multiple: rows add and remove; a cancelled select keeps the values; → reaches the end controls", async () => {
    const host = await mount(markup("multiple"));
    const group = host.querySelector("bk-item-group")!;
    const [a, b] = [...host.querySelectorAll<BkItem>("bk-item")];
    await group.updateComplete;
    b.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    a.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settle();
    expect(group.values).toEqual(["a", "b"]);
    group.addEventListener("select", (e) => e.preventDefault(), { once: true });
    a.click();
    await settle();
    expect(group.values).toEqual(["a", "b"]);
    a.focus();
    const [open, share] = [...a.querySelectorAll("bk-button")];
    await key("ArrowRight");
    expect(document.activeElement).toBe(open);
    await key("ArrowRight");
    expect(document.activeElement).toBe(share);
    await key("ArrowLeft");
    await key("ArrowLeft");
    expect(document.activeElement).toBe(a);
    // A click on an end control does not select the row.
    open.click();
    await settle();
    expect(group.values).toEqual(["a", "b"]);
  });

  it("single: the selected row fires select again and keeps the selection; a cancelled select changes nothing", async () => {
    const host = await mount(markup("single"));
    const group = host.querySelector("bk-item-group")!;
    const [, b] = [...host.querySelectorAll<BkItem>("bk-item")];
    await group.updateComplete;
    const seen: { values: string[]; item: BkItem }[] = [];
    group.addEventListener("select", (e) => seen.push((e as CustomEvent<{ values: string[]; item: BkItem }>).detail));
    const row = b.shadowRoot!.querySelector<HTMLElement>(".row")!;
    row.click();
    await settle();
    // The clicked row takes the focus and is the Tab stop.
    expect(document.activeElement).toBe(b);
    expect(b.tabIndex).toBe(0);
    row.click();
    await settle();
    expect(seen.map((d) => d.values)).toEqual([["b"], ["b"]]);
    expect(seen[1].item).toBe(b);
    expect(group.values).toEqual(["b"]);
    expect(internalsOf(b).ariaSelected).toBe("true");
    // Enter on the selected row fires again too.
    b.focus();
    expect(document.activeElement).toBe(b);
    await key("Enter");
    expect(seen).toHaveLength(3);
    group.addEventListener("select", (e) => e.preventDefault(), { once: true });
    row.click();
    await settle();
    expect(seen).toHaveLength(4);
    expect(group.values).toEqual(["b"]);
  });

  it("hide-check gives the room of the check to the text; the selected state stays", async () => {
    const host = await mount(`<div style="width: 320px"><bk-item-group label="Records" selection="single">
      <bk-item value="a">Alpha</bk-item><bk-item value="b">Beta</bk-item></bk-item-group></div>`);
    const g = host.querySelector("bk-item-group")! as HTMLElement & { values: string[]; hideCheck: boolean; updateComplete: Promise<unknown> };
    g.values = ["a"];
    await g.updateComplete;
    const item = host.querySelector("bk-item")!;
    await item.updateComplete;
    const width = () => item.shadowRoot!.querySelector(".text")!.getBoundingClientRect().width;
    const free = () => {
      const row = part(item, "base"), cs = getComputedStyle(row);
      return row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    };
    expect(part(item, "check")).not.toBeNull();
    expect(width()).toBeLessThan(free());
    g.toggleAttribute("hide-check", true);
    await g.updateComplete;
    await item.updateComplete;
    expect(part(item, "check")).toBeNull();
    expect(width()).toBeCloseTo(free(), 0);
    expect(item.matches(":state(selected)")).toBe(true);
    expect((item as unknown as { internals: ElementInternals }).internals.ariaSelected).toBe("true");
    g.hideCheck = false;
    await g.updateComplete;
    await item.updateComplete;
    expect(part(item, "check")).not.toBeNull();
  });

  it("without selection the rows stay a list", async () => {
    const host = await mount(`<bk-item-group label="L"><bk-item>One</bk-item></bk-item-group>`);
    const it1 = host.querySelector<BkItem>("bk-item")!;
    expect(internalsOf(host.querySelector("bk-item-group")!).role).toBe("list");
    expect(internalsOf(it1).role).toBe("listitem");
    expect(it1.hasAttribute("tabindex")).toBe(false);
  });
});

describe("bk-item media in start", () => {
  const pic = (w: number, h: number) => "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#888"/></svg>`);

  it("an image of any size takes the box of the token: square by default, the ratio of --bk-item-media-ratio, covered", async () => {
    const host = await mount(`<bk-item-group label="L">
      <bk-item description="Wide"><img slot="start" src="${pic(1200, 300)}" alt="">A</bk-item>
      <bk-item description="Tall"><img slot="start" src="${pic(200, 900)}" alt="">B</bk-item>
    </bk-item-group>
    <bk-item-group label="M" style="--bk-item-media-ratio: 4 / 3; --bk-item-media-size: 48px">
      <bk-item><img slot="start" src="${pic(1200, 300)}" alt="">C</bk-item>
    </bk-item-group>`);
    await Promise.all([...host.querySelectorAll("img")].map((img) => img.decode()));
    const [wide, tall, ratio] = [...host.querySelectorAll("img")];
    const probe = document.createElement("div");
    probe.style.blockSize = "var(--bk-control-md)";
    host.append(probe);
    const size = probe.getBoundingClientRect().height;
    for (const img of [wide, tall]) {
      const r = img.getBoundingClientRect();
      expect([r.width, r.height]).toEqual([size, size]);
      expect(getComputedStyle(img).objectFit).toBe("cover");
      expect(parseFloat(getComputedStyle(img).borderTopLeftRadius)).toBeGreaterThan(0);
    }
    const r = ratio.getBoundingClientRect();
    expect([r.width, r.height]).toEqual([64, 48]);
    // The image sits in the middle of the row, like other start content.
    const row = part(wide.closest("bk-item")!, "base").getBoundingClientRect();
    const box = wide.getBoundingClientRect();
    expect(Math.abs(box.top - row.top - (row.bottom - box.bottom))).toBeLessThanOrEqual(1);
  });
});

describe("bk-item unread", () => {
  it("adds the dot, the tint and the hidden text, and removing it removes them", async () => {
    const host = await mount(`<bk-item unread>Alex Rivera commented</bk-item>`);
    const item = host.querySelector<BkItem>("bk-item")!;
    expect(item.shadowRoot!.querySelector(".dot")).not.toBeNull();
    expect(part(item, "title").textContent).toContain("Unread");
    expect(getComputedStyle(part(item, "base")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    item.unread = false;
    await item.updateComplete;
    expect(item.shadowRoot!.querySelector(".dot")).toBeNull();
    expect(part(item, "title").textContent).not.toContain("Unread");
  });
});

describe("bk-item swipe actions", () => {
  const markup = `<bk-item>Report.pdf<bk-button slot="swipe-end" label="Delete Report.pdf">Delete</bk-button></bk-item>`;

  it("keeps closed actions inert and opens them from code", async () => {
    const host = await mount(markup);
    const item = host.querySelector<BkItem>("bk-item")!;
    await settle();
    await item.updateComplete;
    const panel = part(item, "swipe-end");
    expect(panel.inert).toBe(true);
    item.openSwipe("end");
    await new Promise((r) => setTimeout(r, 100));
    await item.updateComplete;
    expect(panel.inert).toBe(false);
    item.closeSwipe();
    await new Promise((r) => setTimeout(r, 100));
    await item.updateComplete;
    expect(panel.inert).toBe(true);
  });

  it("has no swipe wrapper behaviour without swipe slots", async () => {
    const host = await mount(`<bk-item>Plain</bk-item>`);
    const item = host.querySelector<BkItem>("bk-item")!;
    expect(item.shadowRoot!.querySelector(".swipe.on")).toBeNull();
  });
});

describe("bk-item-group editing", () => {
  const markup = `<button id="edit">Edit</button><bk-item-group label="Favourites" selection="multiple"><bk-item value="a" href="#x">Backoffice<bk-button slot="handle" label="Move">m</bk-button></bk-item><bk-item value="b">Billing</bk-item></bk-item-group>`;

  it("shows checkboxes and handles while editing and hides them after", async () => {
    const host = await mount(markup);
    const group = host.querySelector<HTMLElement & { editing: boolean; updateComplete: Promise<unknown> }>("bk-item-group")!;
    const [a] = [...host.querySelectorAll<BkItem>("bk-item")];
    expect(a.shadowRoot!.querySelector(".box")).toBeNull();
    group.editing = true;
    await group.updateComplete; await a.updateComplete;
    expect(a.shadowRoot!.querySelector(".box")).not.toBeNull();
    expect(a.shadowRoot!.querySelector("[part=handle]")).not.toBeNull();
    group.editing = false;
    await group.updateComplete; await a.updateComplete;
    expect(a.shadowRoot!.querySelector(".box")).toBeNull();
    expect(a.shadowRoot!.querySelector("[part=handle]")).toBeNull();
  });

  it("moves focus into the list and back to the Edit button, and blocks links", async () => {
    const host = await mount(markup);
    const group = host.querySelector<HTMLElement & { editing: boolean; updateComplete: Promise<unknown> }>("bk-item-group")!;
    const btn = host.querySelector<HTMLButtonElement>("#edit")!;
    const a = host.querySelector<BkItem>("bk-item")!;
    btn.focus();
    group.editing = true;
    await group.updateComplete;
    expect(document.activeElement).toBe(group.querySelector("bk-item"));
    const link = a.shadowRoot!.querySelector<HTMLAnchorElement>("a")!;
    const click = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    group.editing = false;
    await group.updateComplete;
    expect(document.activeElement).toBe(btn);
  });
});

describe("bk-item-group reordering", () => {
  const rows = `<bk-item-group label="Favourites" editing uncontrolled>${["Inbox", "Billing", "Reports"].map((t) =>
    `<bk-item>${t}<bk-button slot="handle" variant="ghost" icon="drag-indicator" label="Move ${t}"></bk-button></bk-item>`).join("")}</bk-item-group>`;
  type Group = HTMLElement & { editing: boolean; items: BkItem[]; updateComplete: Promise<unknown> };
  const names = (g: Group) => g.items.map((i) => i.textContent!.trim().replace(/\s+/g, " "));
  const key = async (target: Element, k: string) => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
    await settle();
  };

  for (const dir of ["ltr", "rtl"]) it(`the handle stays at the end of the row beside the end content, at each width (${dir})`, async () => {
    const root = await mount(`<div dir="${dir}"><bk-item-group editing><bk-item>Backoffice<button slot="end" style="inline-size: 150px">Show</button>
      <bk-button slot="handle" variant="ghost" icon="drag-indicator" label="Move Backoffice"></bk-button></bk-item></bk-item-group></div>`);
    const box = root.firstElementChild as HTMLElement, item = root.querySelector("bk-item")!;
    const lines = new Set<boolean>();
    for (let width = 240; width <= 640; width += 10) {
      box.style.width = `${width}px`;
      const [row, lead, end, handle] = [part(item, "base"), item.shadowRoot!.querySelector(".lead")!, part(item, "end"), part(item, "handle")].map((el) => el.getBoundingClientRect());
      const pad = parseFloat(getComputedStyle(part(item, "base")).paddingInlineEnd);
      const gap = dir === "ltr" ? row.right - pad - handle.right : handle.left - row.left - pad;
      expect(Math.abs(gap), `${width}px`).toBeLessThan(1);
      expect(Math.abs((end.top + end.bottom) - (handle.top + handle.bottom)), `${width}px`).toBeLessThan(2);
      lines.add(end.top >= lead.bottom);
    }
    // The widths cover both layouts: on the line of the title, and below it.
    expect(lines.size).toBe(2);
  });

  it("a handle without room beside wide end content goes below it, at the end of the row", async () => {
    const root = await mount(`<div style="width: 260px"><bk-item-group editing><bk-item>Backoffice<button slot="end" style="inline-size: 240px">Show</button>
      <bk-button slot="handle" variant="ghost" icon="drag-indicator" label="Move Backoffice"></bk-button></bk-item></bk-item-group></div>`);
    const item = root.querySelector("bk-item")!;
    const row = part(item, "base").getBoundingClientRect(), handle = part(item, "handle").getBoundingClientRect();
    expect(handle.right).toBeLessThanOrEqual(row.right);
    expect(handle.left).toBeGreaterThan(row.left + row.width / 2);
  });

  it("a row moves with the keyboard from its handle and fires a cancelable reorder", async () => {
    const host = await mount(rows);
    const group = host.querySelector<Group>("bk-item-group")!;
    const events: CustomEvent[] = [];
    group.addEventListener("reorder", (e) => events.push(e as CustomEvent));
    await Promise.all(group.items.map((i) => i.updateComplete));
    const handle = group.items[0].querySelector<HTMLElement>("[slot=handle]")!;
    expect(handle.getAttribute("data-sortable-grip")).toBe("handle");
    handle.focus();
    await key(handle, " ");
    await key(handle, "ArrowDown");
    await key(handle, " ");
    expect(events).toHaveLength(1);
    expect(events[0].cancelable).toBe(true);
    expect(events[0].detail).toMatchObject({ from: 0, to: 1 });
    expect(names(group)).toEqual(["Billing", "Inbox", "Reports"]);
  });

  it("during a move the row first on screen has no gap above it, and the placeholder keeps the gap of the rows", async () => {
    const host = await mount(rows);
    const group = host.querySelector<Group>("bk-item-group")!;
    await Promise.all(group.items.map((i) => i.updateComplete));
    const [inbox, billing] = group.items;
    const ph = group.shadowRoot!.querySelector<HTMLElement>("[part=placeholder]")!;
    const top = inbox.getBoundingClientRect().top;
    const gap = billing.getBoundingClientRect().top - inbox.getBoundingClientRect().bottom;
    expect(gap).toBeGreaterThan(0);
    // The first row moves down: Billing is first on screen.
    const handle = inbox.querySelector<HTMLElement>("[slot=handle]")!;
    handle.focus();
    await key(handle, " ");
    await key(handle, "ArrowDown");
    expect(billing.getBoundingClientRect().top).toBeCloseTo(top, 0);
    expect(ph.getBoundingClientRect().top - billing.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
    // Focus that leaves the row cancels the move (a synthetic Escape goes to the tooltip of the handle first).
    handle.blur();
    await settle();
    // The second row moves to the top: the placeholder is first, Inbox follows with the gap.
    const second = billing.querySelector<HTMLElement>("[slot=handle]")!;
    second.focus();
    await key(second, " ");
    await key(second, "Home");
    expect(ph.getBoundingClientRect().top).toBeCloseTo(top, 0);
    expect(inbox.getBoundingClientRect().top - ph.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
    second.blur();
    await settle();
    expect(group.hasAttribute("data-sortable-at-start")).toBe(false);
  });

  it("offers Move down in the handle menu (no drag) and rows without editing have no grip", async () => {
    const host = await mount(rows);
    const group = host.querySelector<Group>("bk-item-group")!;
    const handle = group.items[0].querySelector<HTMLElement>("[slot=handle]")!;
    const events: CustomEvent[] = [];
    group.addEventListener("reorder", (e) => events.push(e as CustomEvent));
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ContextMenu", bubbles: true, composed: true, cancelable: true }));
    await loadHandleMenu();
    await settle();
    const menu = group.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<unknown>; items: (HTMLElement & { value: string })[] }>("bk-menu-context")!;
    await menu.updateComplete;
    expect(menu.items.map((i) => i.value)).toEqual(["up", "down", "top", "bottom"]);
    menu.items.find((i) => i.value === "down")!.click();
    await settle();
    expect(events[0].detail).toMatchObject({ from: 0, to: 1 });
    group.editing = false;
    await group.updateComplete;
    expect(handle.hasAttribute("data-sortable-grip")).toBe(false);
  });
});

describe("bk-item overflow", () => {
  it("overflow=ellipsis keeps title and description on one line", async () => {
    const host = await mount(`<div style="width:200px"><bk-item overflow="ellipsis" description="A long description that does not fit in this narrow row">A long title that does not fit in this narrow row</bk-item></div>`);
    const item = host.querySelector<BkItem>("bk-item")!;
    const title = part(item, "title");
    expect(getComputedStyle(title).whiteSpace).toBe("nowrap");
    expect(getComputedStyle(title).textOverflow).toBe("ellipsis");
  });
});

describe("bk-item-group: lines and surfaces", () => {
  it("divided draws lines between plain rows and link rows, but a gap between rows with a tint at rest", async () => {
    const host = await mount(`<bk-item-group id="plain" divided><bk-item>One</bk-item><bk-item>Two</bk-item></bk-item-group>
      <bk-item-group id="links" divided><bk-item href="#">One</bk-item><bk-item href="#">Two</bk-item></bk-item-group>
      <bk-item-group id="unread" divided><bk-item href="#" unread>One</bk-item><bk-item href="#">Two</bk-item></bk-item-group>`);
    await settle();
    const second = (id: string) => getComputedStyle(host.querySelector(`#${id} bk-item:nth-child(2)`)!);
    expect(second("plain").borderTopWidth).not.toBe("0px");
    expect(second("plain").marginTop).toBe("0px");
    expect(second("links").borderTopWidth).not.toBe("0px");
    expect(second("links").marginTop).toBe("0px");
    expect(second("unread").borderTopWidth).toBe("0px");
    expect(parseFloat(second("unread").marginTop)).toBeGreaterThan(0);
  });

  it("link rows between lines line up with the edge of the group, like plain rows", async () => {
    const host = await mount(`<bk-item-group divided><bk-item>Plain</bk-item><bk-item href="#">Link</bk-item></bk-item-group>
      <bk-item-group><bk-item href="#">Link</bk-item></bk-item-group>`);
    await settle();
    const [plain, link, apart] = [...host.querySelectorAll("bk-item")].map((it) => getComputedStyle(part(it, "base")));
    expect(link.paddingInlineStart).toBe(plain.paddingInlineStart);
    expect(link.paddingInlineEnd).toBe(plain.paddingInlineEnd);
    expect(link.borderTopLeftRadius).toBe("0px");
    // Without lines a link row keeps the room for its hover tint.
    expect(parseFloat(apart.paddingInlineStart)).toBeGreaterThan(0);
  });

  it("warns once about rows in a stack, and not about rows in a group or a single row in a stack", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const ours = () => warn.mock.calls.filter((c) => String(c[0]).startsWith("<bk-item>"));
    await mount(`<bk-item-group><bk-item>A</bk-item><bk-item>B</bk-item></bk-item-group>
      <bk-stack><bk-text>Picture</bk-text><bk-item>A</bk-item></bk-stack>`);
    await frame();
    expect(ours()).toEqual([]);
    await mount(`<bk-stack><bk-item>A</bk-item><bk-item>B</bk-item></bk-stack><bk-lines><bk-item>C</bk-item><bk-item>D</bk-item></bk-lines>`);
    await frame();
    expect(ours().length).toBe(1);
    expect(String(ours()[0][0])).toContain("<bk-item-group>");
    warn.mockRestore();
  });
});

/** The value of a token, resolved on a probe in the element. */
function tokenValue(el: Element, prop: "backgroundColor" | "borderTopColor" | "marginTop", value: string) {
  const probe = document.createElement("div");
  probe.style.setProperty(prop === "backgroundColor" ? "background-color" : prop === "borderTopColor" ? "border-top-color" : "margin-top", value);
  if (prop === "borderTopColor") probe.style.borderTopStyle = "solid";
  el.append(probe);
  const v = getComputedStyle(probe)[prop];
  probe.remove();
  return v;
}
const lightness = (color: string) => Number(/oklch\(([\d.]+)/.exec(color)?.[1]);

describe("bk-item-group surface", () => {
  const rows = `<bk-item href="#" icon="folder" description="One">Alpha</bk-item><bk-item href="#" icon="folder" description="Two">Beta</bk-item>`;

  it("draws the raised layer: background, border, radius; tokens override it", async () => {
    const host = await mount(`<bk-item-group surface divided>${rows}</bk-item-group><bk-item-group>${rows}</bk-item-group>`);
    const [surface, plain] = [...host.querySelectorAll("bk-item-group")];
    const cs = getComputedStyle(surface);
    expect(surface.getAttributeNames()).toEqual(["surface", "divided"]);
    expect(cs.backgroundColor).toBe(tokenValue(host, "backgroundColor", "var(--bk-layer-raised-bg)"));
    expect(cs.borderTopColor).toBe(tokenValue(host, "borderTopColor", "var(--bk-layer-raised-border)"));
    expect(cs.borderTopWidth).toBe("1px");
    expect(cs.borderTopLeftRadius).toBe(tokenValue(host, "marginTop", "var(--bk-radius-lg)"));
    expect(getComputedStyle(plain).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(plain).borderTopWidth).toBe("0px");
    surface.setAttribute("style", "--bk-item-group-bg: rgb(1, 2, 3); --bk-item-group-radius: 3px");
    expect(getComputedStyle(surface).backgroundColor).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(surface).borderTopLeftRadius).toBe("3px");
  });

  it("starts the text of every row at --bk-space-3 from the border; rows with a tint keep a gap to the border", async () => {
    const host = await mount(`<div>
      <bk-item-group id="divided" surface divided>${rows}</bk-item-group>
      <bk-item-group id="plain" surface divided><bk-item icon="folder">Alpha</bk-item><bk-item icon="folder">Beta</bk-item></bk-item-group>
      <bk-item-group id="gapped" surface>${rows}</bk-item-group>
      <bk-item-group id="select" surface divided selection="single"><bk-item value="a" icon="folder">Alpha</bk-item><bk-item value="b" icon="folder">Beta</bk-item></bk-item-group>
    </div>`);
    const space = (step: string) => parseFloat(tokenValue(host, "marginTop", `var(--bk-space-${step})`));
    for (const id of ["divided", "plain", "gapped", "select"]) {
      const group = host.querySelector(`#${id}`)!;
      const box = group.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(group).borderTopWidth);
      for (const item of group.querySelectorAll("bk-item")) {
        const start = item.shadowRoot!.querySelector(".start")!.getBoundingClientRect();
        const row = item.shadowRoot!.querySelector(".row")!.getBoundingClientRect();
        // The text (here the icon at the start) is --bk-space-3 from the inner edge of the border, at least --bk-space-1-5.
        expect(start.left - box.left - border, id).toBe(space("3"));
        expect(box.right - border - row.right, id).toBeGreaterThanOrEqual(0);
        expect(start.top - box.top - border, id).toBeGreaterThanOrEqual(space("1-5"));
        const tinted = id === "gapped" || id === "select";
        // A rounded tint stays --bk-space-1 from the border; between the lines a row fills the width.
        if (tinted) expect(row.left - box.left - border, id).toBe(space("1"));
        else expect(row.left - box.left - border, id).toBe(0);
      }
    }
  });

  it("is one step above an overlay (dark)", async () => {
    const host = await mount(`<div data-theme="dark"><bk-dialog heading="Sessions"><bk-item-group surface divided>${rows}</bk-item-group></bk-dialog></div>`);
    const dialog = host.querySelector<BkDialog>("bk-dialog")!;
    dialog.show();
    await dialog.updateComplete;
    const panel = lightness(getComputedStyle(dialog.shadowRoot!.querySelector("dialog")!).backgroundColor);
    expect(lightness(getComputedStyle(host.querySelector("bk-item-group")!).backgroundColor)).toBeGreaterThan(panel);
  });
});


describe("bk-item long descriptions beside controls", () => {
  for (const dir of ["ltr", "rtl"]) {
    it(`wraps a full email instead of painting it under a role field (${dir})`, async () => {
      const host = await mount(`<div dir="${dir}" style="width:340px"><bk-item description="margaret.hale@example.com">Margaret Hale
        <bk-select slot="end" aria-label="Role" style="--bk-field-width:140px" value="viewer">
          <option value="viewer">Viewer</option></bk-select>
      </bk-item></div>`);
      const item = host.querySelector("bk-item")!;
      const desc = part(item, "description");
      const box = desc.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(desc);
      const rects = [...range.getClientRects()];
      expect(rects.length).toBeGreaterThan(1);
      expect(desc.scrollWidth).toBeLessThanOrEqual(desc.clientWidth + 1);
      for (const rect of rects) {
        expect(rect.left).toBeGreaterThanOrEqual(box.left - 1);
        expect(rect.right).toBeLessThanOrEqual(box.right + 1);
      }
    });
  }
});

describe("bk-item in a cell of a grid", () => {
  const middle = (el: Element) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
  const pair = (attrs = "") => mount(`<div style="display: grid; grid-template-columns: 1fr 1fr; width: 640px">
    <bk-item description="A long description that needs several lines in a cell of this width, so the cell beside it is higher than its own row">First</bk-item>
    <bk-item ${attrs} description="Short">Second<span slot="end">End</span></bk-item></div>`);

  it("the row is in the middle of the cell beside a taller neighbour", async () => {
    const [first, second] = (await pair()).querySelectorAll("bk-item");
    expect(second.getBoundingClientRect().height).toBeGreaterThan(part(second, "base").getBoundingClientRect().height + 10);
    expect(middle(part(second, "base"))).toBeCloseTo(middle(part(first, "base")), 0);
  });

  it("align=start keeps the row at the top of the cell", async () => {
    const second = (await pair('align="start"')).querySelectorAll("bk-item")[1];
    expect(part(second, "base").getBoundingClientRect().top).toBeCloseTo(second.getBoundingClientRect().top, 0);
  });

  it("align=start: a text at the end is on the line of the title", async () => {
    const host = await mount(`<bk-item align="start" description="Two lines of text">Title<span slot="end">2 h</span></bk-item>`);
    const title = part(host.querySelector("bk-item")!, "title").getBoundingClientRect();
    const end = host.querySelector("span")!.getBoundingClientRect();
    expect(Math.abs(middle(host.querySelector("span")!) - (title.top + title.height / 2))).toBeLessThanOrEqual(0.5);
    expect(end.height).toBeLessThanOrEqual(title.height);
  });

  for (const [name, end] of [
    ["a text and a small button", `<span slot="end"><span id="x">5 min</span> <bk-button size="sm" variant="ghost" icon="chevron-down" label="Show"></bk-button></span>`],
    ["a small button", `<bk-button slot="end" id="x" size="sm">Open</bk-button>`],
    ["a switch", `<bk-switch slot="end" id="x" label="On"></bk-switch>`],
    ["an icon", `<bk-icon slot="end" id="x" name="check"></bk-icon>`],
    ["a medium button", `<bk-button slot="end" id="x">Open</bk-button>`],
  ]) it(`align=start: the middle of the end is on the first line of the title: ${name}`, async () => {
    const host = await mount(`<div style="width: 420px"><bk-item align="start" icon="search" description="Text">Title${end}</bk-item><bk-item align="start" icon="search" description="Text">Title</bk-item></div>`);
    const [item, plain] = [...host.querySelectorAll("bk-item")];
    expect(Math.abs(middle(host.querySelector("#x")!) - middle(part(item, "title")))).toBeLessThanOrEqual(1);
    // A small control does not move the title or the visual: the rows with and without it look the same.
    const top = (el: Element, name: string) => part(el, name).getBoundingClientRect().top - el.getBoundingClientRect().top;
    if (name !== "a medium button") expect(top(item, "title")).toBeCloseTo(top(plain, "title"), 0);
    expect(top(item, "start") - top(item, "title")).toBeCloseTo(top(plain, "start") - top(plain, "title"), 0);
  });

  describe("end-description", () => {
    /** The baseline of the first line of `el`: the bottom of an empty inline block at its start. */
    const baseline = (el: Element) => {
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;inline-size:0;block-size:0";
      el.prepend(probe);
      const y = probe.getBoundingClientRect().bottom;
      probe.remove();
      return y;
    };
    const long = "A description that needs many lines in a row of this width, because it says a lot about the thing that the row shows and does not stop early";
    const row = (attrs: string, title: string, desc: string) => `<div style="width: 420px"><bk-item ${attrs}><span id="t">${title}</span><span slot="description" id="d">${desc}</span>
      <bk-text slot="end" variant="small" id="a" style="--bk-line-height-body: 2">Waits for you</bk-text><bk-text slot="end-description" variant="small" muted id="b">Model 5</bk-text></bk-item></div>`;

    for (const [name, attrs, title, desc] of [
      ["short", `align="start"`, "Title", "Short"], ["centred", "", "Title", "Short"], ["a link", `align="start" href="#"`, "Title", "Short"],
      ["a long description", `align="start"`, "Title", long],
    ]) it(`the two lines are on the baselines of the title and the description: ${name}`, async () => {
      const host = await mount(row(attrs, title, desc));
      const at = (id: string) => host.querySelector(`#${id}`)!;
      expect(Math.abs(baseline(at("a")) - baseline(at("t")))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(baseline(at("b")) - baseline(at("d")))).toBeLessThanOrEqual(0.5);
      const [a, b, text] = [at("a"), at("b"), at("d")].map((el) => el.getBoundingClientRect());
      expect(a.right).toBeCloseTo(b.right, 0);
      expect(text.right).toBeLessThanOrEqual(Math.min(a.left, b.left));
      expect(a.height).toBeLessThan(30);
    });

    it("stays at the top beside a title on two lines", async () => {
      const host = await mount(row(`align="start"`, long.slice(0, 70), long));
      const at = (id: string) => host.querySelector(`#${id}`)!;
      expect(part(host.querySelector("bk-item")!, "title").getClientRects().length + at("t").getClientRects().length).toBeGreaterThan(2);
      expect(Math.abs(baseline(at("a")) - baseline(at("t")))).toBeLessThanOrEqual(0.5);
      expect(at("b").getBoundingClientRect().top - at("a").getBoundingClientRect().top).toBeLessThan(30);
    });

    it("takes no space without content, and shows also without end", async () => {
      const host = await mount(`<bk-item>One<span slot="end">End</span></bk-item><bk-item description="Text">Two<span slot="end-description">Second</span></bk-item>`);
      const [one, two] = [...host.querySelectorAll("bk-item")];
      expect(part(one, "end-description").hidden).toBe(true);
      expect(part(two, "end").hidden).toBe(false);
      expect(host.querySelector("[slot=end-description]")!.getBoundingClientRect().height).toBeGreaterThan(0);
    });
  });

  it("a spinner in start is as large as an icon, so the titles start at the same position", async () => {
    const host = await mount(`<bk-item><bk-icon slot="start" name="check-circle"></bk-icon>Done</bk-item><bk-item><bk-spinner slot="start"></bk-spinner>Running</bk-item>`);
    const [icon, spinner] = [host.querySelector("bk-icon")!, host.querySelector("bk-spinner")!].map((e) => e.getBoundingClientRect());
    expect(spinner.width).toBeCloseTo(icon.width, 1);
    const [a, b] = [...host.querySelectorAll("bk-item")].map((i) => part(i, "title").getBoundingClientRect().left);
    expect(b).toBeCloseTo(a, 1);
  });

  it("a description on two lines has no single word on its last line", async () => {
    const host = await mount(`<div style="width: 340px"><bk-item description="0 of 15 pictures are photos"></bk-item></div>`);
    const desc = part(host.querySelector("bk-item")!, "description");
    const text = document.createTreeWalker(desc, NodeFilter.SHOW_TEXT);
    let node = text.nextNode() as Text;
    while (!node.data.includes("photos")) node = text.nextNode() as Text;
    const top = (word: string) => { const r = document.createRange(); const at = node.data.indexOf(word); r.setStart(node, at); r.setEnd(node, at + word.length); return r.getBoundingClientRect().top; };
    // Each width at which "photos" is on the second line: "are" is there too.
    let wrapped = 0;
    for (let width = 150; width <= 200; width += 2) {
      (host.firstElementChild as HTMLElement).style.width = `${width}px`;
      if (top("photos") <= top("0 of") + 4) continue;
      wrapped++;
      expect(top("are"), `${width}px`).toBeCloseTo(top("photos"), 0);
    }
    expect(wrapped).toBeGreaterThan(3);
  });
});

describe("bk-item focus()", () => {
  it("goes to the link of the row", async () => {
    const host = await mount(`<button>Before</button><bk-item href="#a">Release 1</bk-item>`);
    const item = host.querySelector("bk-item") as BkItem;
    item.focus();
    expect(document.activeElement).toBe(item);
    expect(item.shadowRoot!.activeElement).toBe(part(item, "title"));
  });

  it("a plain row takes no focus", async () => {
    const host = await mount(`<bk-item>Release 1</bk-item>`);
    (host.querySelector("bk-item") as BkItem).focus();
    expect(document.activeElement).toBe(document.body);
  });

  it("goes to the row itself in a selectable group", async () => {
    const host = await mount(`<bk-item-group selection="single" label="Releases"><bk-item value="1">Release 1</bk-item><bk-item value="2">Release 2</bk-item></bk-item-group>`);
    const item = host.querySelector("bk-item") as BkItem;
    item.focus();
    expect(document.activeElement).toBe(item);
    expect(item.shadowRoot!.activeElement).toBeNull();
  });
});

describe("bk-item with an inline chip in the title", () => {
  it("is as high as a row without one", async () => {
    await import("./bk-chip.js");
    const host = await mount(`<bk-item description="Text">Name</bk-item><bk-item description="Text">Name <bk-chip inline size="sm">New</bk-chip></bk-item>`);
    const [plain, chip] = [...host.querySelectorAll("bk-item")].map((el) => el.getBoundingClientRect().height);
    expect(chip).toBeCloseTo(plain, 1);
  });
});
