import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../testing.js";
import "../components/bk-card.js";
import "../components/bk-panel.js";
import "../components/bk-pane.js";
import type { BkCard } from "../components/bk-card.js";
import type { BkPanel } from "../components/bk-panel.js";
import type { BkPane } from "../components/bk-pane.js";

type Region = BkCard | BkPanel | BkPane;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function mount(tag: string): Promise<Region> {
  const host = document.createElement("div");
  host.style.cssText = "width: 400px; height: 240px";
  host.innerHTML = `<${tag} heading="Orders"><button id="inside">Row action</button><button slot="footer">Footer</button></${tag}>`;
  document.body.append(host);
  const el = host.firstElementChild as Region;
  await el.updateComplete;
  return el;
}
const busy = (el: Region) => (el as unknown as { internals: ElementInternals }).internals.ariaBusy;
const inerts = (el: Region) => [...el.shadowRoot!.querySelectorAll("[inert]")];
const veil = (el: Region) => el.shadowRoot!.querySelector(".busy");

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.style.removeProperty("--bk-loading-delay");
  document.documentElement.style.removeProperty("--bk-loading-min");
});

describe.each(["bk-card", "bk-panel", "bk-pane"])("%s busy", (tag) => {
  it("sets aria-busy at once; the veil and the inert content follow after the delay and stay the minimum time", async () => {
    const el = await mount(tag);
    el.busy = true;
    await el.updateComplete;
    expect(busy(el)).toBe("true");
    expect(el.hasAttribute("aria-busy")).toBe(false);
    expect(veil(el)).toBeNull(); // before the delay
    expect(inerts(el)).toHaveLength(0);
    await wait(260);
    await el.updateComplete;
    expect(veil(el)).not.toBeNull();
    expect(inerts(el).length).toBeGreaterThan(0);
    el.busy = false;
    await el.updateComplete;
    expect(busy(el)).toBeNull();
    expect(veil(el)).not.toBeNull(); // the minimum time
    await wait(500);
    await el.updateComplete;
    expect(veil(el)).toBeNull();
    expect(inerts(el)).toHaveLength(0);
  });

  it("a load that ends before the delay shows no veil", async () => {
    const el = await mount(tag);
    el.busy = true;
    await el.updateComplete;
    el.busy = false;
    await wait(300);
    await el.updateComplete;
    expect(veil(el)).toBeNull();
  });

  it("with the delay at 0 the content is inert at once, and focus inside moves to the region", async () => {
    document.documentElement.style.setProperty("--bk-loading-delay", "0ms");
    const el = await mount(tag);
    const inside = el.querySelector<HTMLButtonElement>("#inside")!;
    inside.focus();
    expect(document.activeElement).toBe(inside);
    el.busy = true;
    await settled(el);
    expect(veil(el)).not.toBeNull();
    expect(document.activeElement).toBe(el);
    expect(el.shadowRoot!.querySelector(".busy")!.getAttribute("aria-hidden")).toBe("true");
  });
});
