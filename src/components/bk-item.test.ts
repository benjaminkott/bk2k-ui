import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-text.js";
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
      <bk-text variant="small" truncate style="flex: 1 1 12rem">${"A long prompt ".repeat(60)}</bk-text></bk-cluster>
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
    const host = await mount(`<div style="--_pad-inline: 16px; --_item-pad-inline: 16px"><bk-item>Plain</bk-item></div>`);
    expect(getComputedStyle(part(host.querySelector("bk-item")!, "base")).paddingInlineStart).toBe("0px");
  });
});

describe("bk-item-group", () => {
  it("is a named list of listitems with density and dividers", async () => {
    const host = await mount(`<bk-item-group label="Settings" divided density="compact" style="--bk-row-pad-compact: 3px">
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

  it("without selection the rows stay a list", async () => {
    const host = await mount(`<bk-item-group label="L"><bk-item>One</bk-item></bk-item-group>`);
    const it1 = host.querySelector<BkItem>("bk-item")!;
    expect(internalsOf(host.querySelector("bk-item-group")!).role).toBe("list");
    expect(internalsOf(it1).role).toBe("listitem");
    expect(it1.hasAttribute("tabindex")).toBe(false);
  });
});
