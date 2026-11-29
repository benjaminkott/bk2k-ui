import { afterEach, describe, expect, it } from "vitest";
import "./bk-overflow.js";
import "./bk-button.js";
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
});
