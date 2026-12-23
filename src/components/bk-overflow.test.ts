import { afterEach, describe, expect, it } from "vitest";
import "./bk-overflow.js";
import "./bk-button.js";
import "./bk-menu-item.js";
import "./bk-menu-divider.js";
import type { BkOverflow } from "./bk-overflow.js";
import { settled } from "../test-utils.js";

const frames = async (n = 4) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); };
async function mount(width: number): Promise<{ host: HTMLElement; el: BkOverflow }> {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = `<bk-overflow>
    <bk-button id="a">Bold</bk-button><bk-button id="b">Italic</bk-button><bk-button id="c">Underline</bk-button>
    <bk-button id="d" data-overflow-priority="2">Link</bk-button><bk-button id="e">Quote</bk-button>
  </bk-overflow>`;
  document.body.append(host);
  await settled(host);
  await frames();
  return { host, el: host.firstElementChild as BkOverflow };
}
const hidden = (el: BkOverflow) => [...el.children].filter((c) => (c as HTMLElement).hidden).map((c) => c.id);
const more = (el: BkOverflow) => el.shadowRoot!.querySelector("bk-menu")!;

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-overflow", () => {
  it("shows everything when it fits", async () => {
    const { el } = await mount(900);
    expect(hidden(el)).toEqual([]);
    expect(more(el).classList.contains("off")).toBe(true);
  });

  it("moves the items that do not fit into the menu, in order, and keeps the priority item", async () => {
    const { el } = await mount(260);
    const gone = hidden(el);
    expect(gone.length).toBeGreaterThan(0);
    expect(gone).not.toContain("d");
    expect(more(el).classList.contains("off")).toBe(false);
    const entries = [...more(el).querySelectorAll("bk-menu-item")].map((i) => i.textContent!.trim());
    expect(entries).toEqual(gone.map((id) => document.getElementById(id)!.textContent!.trim()));
  });

  it("brings the items back when the row grows", async () => {
    const { host, el } = await mount(260);
    expect(hidden(el).length).toBeGreaterThan(0);
    host.style.width = "900px";
    await frames(6);
    expect(hidden(el)).toEqual([]);
  });

  it("choosing a menu entry clicks the original item", async () => {
    const { el } = await mount(260);
    const first = document.getElementById(hidden(el)[0])!;
    let clicks = 0;
    first.addEventListener("click", () => clicks++);
    more(el).dispatchEvent(new CustomEvent("select", { detail: { value: "0" }, bubbles: true, composed: true, cancelable: true }));
    expect(clicks).toBe(1);
  });

  it("menu entries stay in the menu after the hidden items; a choice fires select with the entry", async () => {
    const { el } = await mount(260);
    el.insertAdjacentHTML("beforeend", `<bk-menu-item slot="menu" value="copy">Copy link</bk-menu-item>
      <bk-menu-divider slot="menu"></bk-menu-divider><bk-menu-item slot="menu" value="hide">Hide</bk-menu-item>`);
    await settled(el);
    await frames();
    const gone = hidden(el);
    expect(gone.length).toBeGreaterThan(0);
    expect(gone).not.toContain("d");
    const menu = more(el);
    const entries = [...menu.querySelectorAll("bk-menu-item, bk-menu-divider")].map((i) => i.localName === "bk-menu-divider" ? "—" : i.textContent!.trim());
    expect(entries.slice(-4)).toEqual(["—", "Copy link", "—", "Hide"]);
    expect(entries.length).toBe(gone.length + 4);
    let detail: { value: string; item: Element } | undefined;
    el.addEventListener("select", (e) => { detail = (e as CustomEvent).detail; });
    menu.dispatchEvent(new CustomEvent("select", { detail: { value: `m0` }, bubbles: true, composed: true, cancelable: true }));
    expect(detail?.value).toBe("copy");
    expect(detail?.item).toBe(el.querySelector('[value="copy"]'));
    // The entries of the app are not in a slot: a menu item outside of a menu has no place in the accessibility tree.
    expect(el.querySelector('[value="copy"]')!.assignedSlot).toBeNull();
    // A change of an entry renders the menu again.
    el.querySelector('[value="copy"]')!.textContent = "Copy address";
    await settled(el);
    expect([...menu.querySelectorAll("bk-menu-item")].map((i) => i.textContent!.trim())).toContain("Copy address");
  });

  it("a button that is off with a reason has the reason in the menu too", async () => {
    const { el } = await mount(900);
    el.querySelector("#e")!.setAttribute("disabled-reason", "Select a text first.");
    el.insertAdjacentHTML("beforeend", `<bk-menu-item slot="menu" value="copy" disabled-reason="Nothing to copy.">Copy</bk-menu-item>`);
    el.parentElement!.style.width = "200px";
    await settled(el);
    await frames(6);
    expect(hidden(el)).toContain("e");
    const reasons = [...more(el).querySelectorAll("bk-menu-item")].map((i) => i.getAttribute("disabled-reason")).filter(Boolean);
    expect(reasons).toEqual(["Select a text first.", "Nothing to copy."]);
  });

  it("with menu entries the button shows and the items keep its room", async () => {
    const { el } = await mount(900);
    el.insertAdjacentHTML("beforeend", `<bk-menu-item slot="menu" value="copy">Copy link</bk-menu-item>`);
    await settled(el);
    await frames();
    expect(more(el).classList.contains("off")).toBe(false);
    const last = [...el.children].filter((c) => !(c as HTMLElement).hidden && !c.slot).at(-1)!;
    expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(more(el).getBoundingClientRect().left);
  });

  it("measures again when a visible item gets wider", async () => {
    const { el } = await mount(520);
    expect(hidden(el)).toEqual([]);
    (document.getElementById("a") as HTMLElement).textContent = "Bold text with a long label";
    await frames(6);
    expect(hidden(el).length).toBeGreaterThan(0);
  });
});
