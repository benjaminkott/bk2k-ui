import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-shell-app.js";
import "./bk-brand.js";
import type { BkShellApp } from "./bk-shell-app.js";
import type { BkBrand } from "./bk-brand.js";

async function mount<T extends HTMLElement>(markup: string, selector: string) {
  document.body.insertAdjacentHTML("beforeend", markup);
  const el = document.body.querySelector<T & { updateComplete: Promise<boolean> }>(selector)!;
  await el.updateComplete;
  return el;
}

describe("bk-brand", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("is a link with href and passes target, rel and download", async () => {
    const b = await mount<BkBrand>(`<bk-brand href="/x" target="_blank" download="a.txt">Name</bk-brand>`, "bk-brand");
    const a = b.shadowRoot!.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.target).toBe("_blank");
    expect(a.rel).toBe("noopener noreferrer");
    expect(a.getAttribute("download")).toBe("a.txt");
  });

  it("a long name ends with an ellipsis, and the name does not clip the top and the bottom of its glyphs", async () => {
    const b = await mount<BkBrand>(`<bk-brand style="width: 60px">A very long name of a brand</bk-brand>`, "bk-brand");
    const name = b.shadowRoot!.querySelector<HTMLElement>(".name")!;
    const cs = getComputedStyle(name);
    expect(cs.textOverflow).toBe("ellipsis");
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    // a tall display font draws above and below the line box: only the inline axis clips
    expect(cs.overflowY).toBe("visible");
  });

  it("is plain text without href", async () => {
    const b = await mount<BkBrand>(`<bk-brand>Name</bk-brand>`, "bk-brand");
    expect(b.shadowRoot!.querySelector("a")).toBeNull();
  });

  it("collapsed hides the name visually only", async () => {
    const b = await mount<BkBrand>(`<bk-brand href="/x" collapsed>Name</bk-brand>`, "bk-brand");
    const name = b.shadowRoot!.querySelector<HTMLElement>(".name")!;
    expect(getComputedStyle(name).position).toBe("absolute");
    expect(getComputedStyle(name).display).not.toBe("none");
  });

  it("the shell collapses a brand in the sidebar, nested too, but not one in the header", async () => {
    const s = await mount<BkShellApp>(`<bk-shell-app style="width: 1400px" sidebar-collapsed>
      <bk-brand id="head" slot="header">Head</bk-brand>
      <bk-brand id="side" slot="sidebar-header">Side</bk-brand>
      <div slot="sidebar-footer"><bk-brand id="foot">Foot</bk-brand></div>
      <p>x</p></bk-shell-app>`, "bk-shell-app");
    await new Promise((r) => requestAnimationFrame(r));
    await s.updateComplete;
    const brand = (id: string) => s.querySelector<BkBrand>(`#${id}`)!;
    expect(brand("side").collapsed).toBe(true);
    expect(brand("foot").collapsed).toBe(true);
    expect(brand("head").collapsed).toBe(false);
    s.toggleSidebar(false);
    await s.updateComplete;
    expect(brand("side").collapsed).toBe(false);
  });

  it("the mark does not move between sidebar and rail, and sits over the nav icons", async () => {
    const s = await mount<BkShellApp>(`<bk-shell-app style="width: 1400px">
      <bk-brand slot="sidebar-header"><span id="mark" slot="start" style="display: block; width: 30px; height: 30px"></span>Name</bk-brand>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`, "bk-shell-app");
    const centre = (el: Element) => { const b = el.getBoundingClientRect(); return b.left + b.width / 2; };
    const mark = s.querySelector("#mark")!;
    const icon = () => s.querySelector("bk-nav-item")!.shadowRoot!.querySelector("bk-icon")!;
    await new Promise((r) => requestAnimationFrame(r));
    const expanded = centre(mark);
    expect(centre(icon())).toBeCloseTo(expanded, 0);
    s.toggleSidebar(true);
    await s.updateComplete;
    await s.querySelector("bk-nav")!.updateComplete;
    await s.querySelector("bk-nav-item")!.updateComplete;
    expect(centre(mark)).toBeCloseTo(expanded, 0); // right away: the column is still animating
    expect(centre(icon())).toBeCloseTo(expanded, 0);
  });
});

describe("bk-brand translation", () => {
  it("is not translated by a page translator; the app marks the slotted name", async () => {
    document.body.innerHTML = `<bk-brand>Backoffice</bk-brand><bk-brand translate="no">Backoffice</bk-brand>`;
    const [el, marked] = document.body.querySelectorAll<BkBrand>("bk-brand");
    await el.updateComplete;
    // The brand writes no attribute on its host: the server HTML and a hydration see only the attributes of the app.
    expect(el.hasAttribute("translate")).toBe(false);
    expect(el.shadowRoot!.querySelector(".brand")!.getAttribute("translate")).toBe("no");
    expect(marked.translate).toBe(false);
  });
});
