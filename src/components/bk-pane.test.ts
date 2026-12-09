import { afterEach, describe, expect, it } from "vitest";
import "./bk-shell-app.js";
import "./bk-pane.js";
import "./bk-split.js";
import "./bk-stack.js";
import "./bk-tabs.js";
import "./bk-tabs-item.js";
import "./bk-tabs-panel.js";
import type { BkPane } from "./bk-pane.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string, style = "height:300px;width:400px"): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.style.cssText = style;
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as Partial<BkPane>).updateComplete));
  await frame();
  return host;
}
const states = (el: Element) => (el as unknown as { internals: ElementInternals }).internals.states;
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
const height = (el: Element) => Math.round(el.getBoundingClientRect().height);
const tall = `<div style="height:2000px">tall</div>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-pane", () => {
  it("fills its container; header and footer stay, the content scrolls between them", async () => {
    const host = await mount(`<bk-pane><div slot="header" style="height:40px">h</div>${tall}<div slot="footer" style="height:30px">f</div></bk-pane>`);
    const pane = host.querySelector("bk-pane")!;
    expect(height(pane)).toBe(300);
    const body = part(pane, "body");
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    expect(part(pane, "header").getBoundingClientRect().top).toBe(pane.getBoundingClientRect().top);
    expect(Math.round(part(pane, "footer").getBoundingClientRect().bottom)).toBe(Math.round(pane.getBoundingClientRect().bottom));
  });

  it("header and footer are in the scroll area and stay at its edges; beside content that fills they are outside", async () => {
    const host = await mount(`<bk-pane><div slot="header" style="height:40px">h</div>${tall}<div slot="footer" style="height:30px">f</div></bk-pane>`);
    const pane = host.querySelector("bk-pane")!;
    const body = part(pane, "body");
    const header = part(pane, "header");
    // The header is inside the scroll area: a swipe on it scrolls the pane.
    expect(body.contains(header)).toBe(true);
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = 500;
    await frame();
    expect(Math.round(header.getBoundingClientRect().top)).toBe(Math.round(pane.getBoundingClientRect().top));
    expect(Math.round(part(pane, "footer").getBoundingClientRect().bottom)).toBe(Math.round(pane.getBoundingClientRect().bottom));
    // The background is a layer behind the header that reaches over the gap: content goes out of view a gap below the text.
    const layer = getComputedStyle(header, "::before");
    expect(layer.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const gap = parseFloat(getComputedStyle(body).rowGap);
    expect(gap).toBeGreaterThan(0);
    expect(parseFloat(layer.bottom)).toBe(-gap);
    const split = await mount(`<bk-pane><div slot="header">h</div><bk-split><div>a</div><div>b</div></bk-split></bk-pane>`);
    const filled = split.querySelector("bk-pane")!;
    expect(part(filled, "body").contains(part(filled, "header"))).toBe(false);
  });

  it("an overflowing content area is a focusable, named region; content that fits is not", async () => {
    const host = await mount(`<bk-pane label="Steps">${tall}</bk-pane><bk-pane id="short"><p>short</p></bk-pane>`, "height:300px;width:400px;display:grid;grid-template-rows:1fr 1fr");
    const [long, short] = host.querySelectorAll("bk-pane");
    expect(part(long, "body").getAttribute("tabindex")).toBe("0");
    expect(part(long, "body").getAttribute("aria-label")).toBe("Steps");
    expect(part(short, "body").hasAttribute("tabindex")).toBe(false);
    expect(part(short, "body").hasAttribute("aria-label")).toBe(false);
  });

  it("notices content that starts to overflow later", async () => {
    const host = await mount(`<bk-pane><div id="grow" style="height:10px"></div></bk-pane>`);
    const pane = host.querySelector("bk-pane")!;
    expect(part(pane, "body").hasAttribute("tabindex")).toBe(false);
    host.querySelector<HTMLElement>("#grow")!.style.height = "2000px";
    await frame();
    await pane.updateComplete;
    expect(part(pane, "body").getAttribute("tabindex")).toBe("0");
    expect(part(pane, "body").getAttribute("aria-label")).toBe("Content");
  });

  it("a footer whose only child has the hidden attribute takes no space", async () => {
    const host = await mount(`<bk-pane><div slot="footer" hidden>f</div>${tall}</bk-pane>`);
    const pane = host.querySelector("bk-pane") as BkPane;
    const footer = host.querySelector<HTMLElement>("[slot=footer]")!;
    expect(part(pane, "footer").hidden).toBe(true);
    footer.hidden = false;
    await settle();
    await pane.updateComplete;
    expect(part(pane, "footer").hidden).toBe(false);
    footer.hidden = true;
    await settle();
    await pane.updateComplete;
    expect(part(pane, "footer").hidden).toBe(true);
  });

  it("a footer divider runs edge to edge over the footer; the footer padding lies inside it", async () => {
    const host = await mount(`<bk-pane style="--bk-pane-footer-divider: 1px solid rgb(255, 0, 0); --bk-pane-footer-padding: 12px 24px; --bk-pane-content-width: 200px">
      <p>Log</p><div slot="footer">Composer</div></bk-pane>`);
    const pane = host.querySelector("bk-pane")!;
    const region = part(pane, "footer");
    expect(getComputedStyle(region).borderTopStyle).toBe("solid");
    expect(getComputedStyle(region).borderTopColor).toBe("rgb(255, 0, 0)");
    expect(Math.round(region.getBoundingClientRect().width)).toBe(400);
    const footer = region.querySelector<HTMLElement>(".footer")!;
    expect(getComputedStyle(footer).paddingInlineStart).toBe("24px");
    expect(getComputedStyle(part(pane, "header")).borderBottomStyle).toBe("none");
  });

  it("empty header and footer take no space", async () => {
    const host = await mount(`<bk-pane><p>x</p></bk-pane>`);
    const pane = host.querySelector("bk-pane")!;
    expect(part(pane, "header").hidden).toBe(true);
    expect(part(pane, "footer").hidden).toBe(true);
    expect(part(pane, "body").getBoundingClientRect().top).toBe(pane.getBoundingClientRect().top);
  });

  it("tabs in a pane fill it and give the selected panel the height for a pane of its own", async () => {
    const host = await mount(`<bk-pane><div slot="header" style="height:40px">h</div>
      <bk-tabs value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item>
        <bk-tabs-panel value="a"><bk-pane id="inner"><div slot="header" style="height:20px">bar</div>${tall}</bk-pane></bk-tabs-panel>
        <bk-tabs-panel value="b">b</bk-tabs-panel>
      </bk-tabs></bk-pane>`);
    const outer = host.querySelector("bk-pane")!;
    const inner = host.querySelector<BkPane>("#inner")!;
    // The inner pane scrolls; the outer one doesn't, so nothing outside the preview moves.
    expect(part(inner, "body").scrollHeight).toBeGreaterThan(part(inner, "body").clientHeight);
    expect(part(outer, "body").scrollHeight).toBeLessThanOrEqual(part(outer, "body").clientHeight + 1);
    expect(Math.round(inner.getBoundingClientRect().bottom)).toBeLessThanOrEqual(Math.round(outer.getBoundingClientRect().bottom));
    // The selected panel has all the room under the tabs: the closed panel takes none of it.
    const panels = host.querySelectorAll("bk-tabs-panel");
    expect(height(panels[1])).toBe(0);
    expect(Math.round(panels[0].getBoundingClientRect().bottom)).toBe(Math.round(part(outer, "body").getBoundingClientRect().bottom));
  });

  it("tabs without a height around them are as tall as their content", async () => {
    const host = await mount(`<bk-tabs value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-panel value="a"><div style="height:50px"></div></bk-tabs-panel></bk-tabs>`, "width:400px");
    expect(height(host.querySelector("bk-tabs")!)).toBeLessThan(150);
  });

  it("is the page of a workspace shell: fills <main>, nothing scrolls the document", async () => {
    const host = await mount(`<bk-shell-app style="height:500px;min-height:0">
      <span slot="header">Brand</span>
      <bk-pane><div slot="header" style="height:60px">page header</div>${tall}</bk-pane>
    </bk-shell-app>`, "width:1000px");
    const shell = host.querySelector("bk-shell-app")!;
    const pane = host.querySelector("bk-pane")!;
    const main = part(shell, "main");
    expect(Math.round(pane.getBoundingClientRect().bottom)).toBe(Math.round(main.getBoundingClientRect().bottom));
    expect(main.scrollHeight).toBeLessThanOrEqual(main.clientHeight + 1);
    // The page padding lies inside: the header keeps its distance, the content scrolls to the pane's edges.
    expect(getComputedStyle(part(pane, "header")).paddingTop).not.toBe("0px");
    const body = part(pane, "body").getBoundingClientRect();
    const box = pane.getBoundingClientRect();
    expect(Math.round(body.right)).toBe(Math.round(box.right));
    expect(Math.round(body.bottom)).toBe(Math.round(box.bottom));
  });
});

describe("bk-pane: content width", () => {
  it("holds header and content in --bk-pane-content-width in the middle; a split fills", async () => {
    const host = await mount(`<bk-pane style="--bk-pane-content-width: 200px">
      <div slot="header" id="h">Head</div><div id="c">Content</div></bk-pane>`, "height:300px;width:600px");
    const pane = host.querySelector<BkPane>("bk-pane")!;
    await settle();
    const c = host.querySelector("#c")!.getBoundingClientRect();
    const head = host.querySelector("#h")!.getBoundingClientRect();
    expect(Math.round(c.width)).toBe(200);
    expect(Math.round(c.left - pane.getBoundingClientRect().left)).toBe(200);
    expect(Math.round(head.width)).toBe(200);
    const fill = await mount(`<bk-pane style="--bk-pane-content-width: 200px"><div slot="header">Head</div><bk-split></bk-split></bk-pane>`, "height:300px;width:600px");
    const p2 = fill.querySelector<BkPane>("bk-pane")!;
    await settle();
    expect(states(p2).has("fills")).toBe(true);
    expect(Math.round(part(p2, "header").getBoundingClientRect().width)).toBe(600);
  });

  it("beside content that fills, --bk-pane-region-width keeps header and footer content in the middle, padding on top", async () => {
    const host = await mount(`<bk-pane style="--bk-pane-region-width: 200px; --bk-pane-footer-padding: 0 20px">
      <div slot="header" id="h">Head</div><div style="flex: 1">Log</div><div slot="footer" id="f">Composer</div></bk-pane>`, "height:300px;width:600px");
    const pane = host.querySelector<BkPane>("bk-pane")!;
    await settle();
    expect(states(pane).has("fills")).toBe(true);
    const left = pane.getBoundingClientRect().left;
    const head = host.querySelector("#h")!.getBoundingClientRect();
    const foot = host.querySelector("#f")!.closest("bk-pane")!.shadowRoot!.querySelector(".footer")!.getBoundingClientRect();
    expect(Math.round(head.width)).toBe(200);
    expect(Math.round(head.left - left)).toBe(200);
    expect(Math.round(foot.width)).toBe(240);
    expect(Math.round(foot.left - left)).toBe(180);
  });

  it("the page pane of a workspace shell gives a stack in it the page gap", async () => {
    const host = await mount(`<bk-shell-app><bk-pane><bk-stack><div>a</div><div>b</div></bk-stack></bk-pane></bk-shell-app>`, "height:600px;width:1600px");
    await settle();
    const stack = host.querySelector("bk-stack")!;
    expect(getComputedStyle(stack).rowGap).toBe("24px"); // --bk-app-page-gap, not the stack's 16px
    const inner = host.querySelector("bk-pane")!;
    expect(getComputedStyle(inner).getPropertyValue("--bk-pane-content-width").trim()).not.toBe("");
  });
});

describe("bk-pane: a pane in a pane", () => {
  it("starts from the defaults, not from the outer pane's tokens", async () => {
    const host = await mount(`<bk-shell-app workspace><bk-pane id="page"><bk-pane id="tool"><div slot="header">Head</div><div id="view" style="flex: 1">View</div></bk-pane></bk-pane></bk-shell-app>`, "height:600px;width:1600px");
    await settle();
    const page = host.querySelector<HTMLElement>("#page")!;
    const tool = host.querySelector<HTMLElement>("#tool")!;
    expect(getComputedStyle(page).getPropertyValue("--bk-pane-padding").trim()).not.toBe("");
    const pane = tool.getBoundingClientRect();
    const head = host.querySelector("[slot=header]")!.getBoundingClientRect();
    const view = host.querySelector("#view")!.getBoundingClientRect();
    expect(Math.round(head.left - pane.left)).toBe(0);
    expect(Math.round(head.top - pane.top)).toBe(0);
    expect(Math.round(view.width)).toBe(Math.round(pane.width));
    expect(Math.round(pane.bottom - view.bottom)).toBe(0);
  });

  it("keeps the tokens set on it", async () => {
    const host = await mount(`<bk-pane style="--bk-pane-padding: 40px"><bk-pane id="tool" style="--bk-pane-padding: 8px"><div id="view" style="flex: 1">View</div></bk-pane></bk-pane>`, "height:300px;width:600px");
    await settle();
    const pane = host.querySelector("#tool")!.getBoundingClientRect();
    const view = host.querySelector("#view")!.getBoundingClientRect();
    expect(Math.round(view.left - pane.left)).toBe(8);
  });
});

describe("bk-pane: a flex: 1 child fills", () => {
  it("has no content width", async () => {
    const host = await mount(`<bk-pane style="--bk-pane-content-width: 200px"><div id="tool" style="flex: 1">Preview</div></bk-pane>`, "height:300px;width:600px");
    const pane = host.querySelector<BkPane>("bk-pane")!;
    await settle();
    expect(states(pane).has("fills")).toBe(true);
    expect(Math.round(host.querySelector("#tool")!.getBoundingClientRect().width)).toBe(600);
  });

  it("a custom element that is defined after the pane renders fills it with the flex: 1 of its own styles", async () => {
    const host = await mount(`<bk-pane><div slot="header">Head</div><demo-late-view id="view"></demo-late-view></bk-pane>`, "height:300px;width:600px");
    const pane = host.querySelector<BkPane>("bk-pane")!;
    const view = host.querySelector("#view")!;
    // Not defined: no styles of its own, so the pane takes it for content that scrolls.
    expect(states(pane).has("fills")).toBe(false);
    customElements.define("demo-late-view", class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = `<style>:host { display: block; flex: 1; min-height: 0; overflow: hidden; }</style><div style="height:512px">View</div>`;
      }
    });
    await customElements.whenDefined("demo-late-view");
    await settle();
    await pane.updateComplete;
    await frame();
    expect(states(pane).has("fills")).toBe(true);
    expect(part(pane, "header").parentElement).toBeNull();
    expect(height(view)).toBe(height(part(pane, "body")));
    expect(height(view)).toBeLessThan(300);
  });

  it("checks again when it connects after its content is defined", async () => {
    const host = await mount(`<bk-pane><demo-late-panel id="view"></demo-late-panel></bk-pane>`, "height:300px;width:600px");
    const pane = host.querySelector<BkPane>("bk-pane")!;
    expect(states(pane).has("fills")).toBe(false);
    pane.remove();
    customElements.define("demo-late-panel", class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = `<style>:host { display: block; flex: 1; min-height: 0; overflow: hidden; }</style><div style="height:512px">View</div>`;
      }
    });
    await customElements.whenDefined("demo-late-panel");
    await settle();
    host.append(pane);
    await settle();
    await pane.updateComplete;
    await frame();
    expect(states(pane).has("fills")).toBe(true);
    expect(height(host.querySelector("#view")!)).toBe(300);
  });
});
