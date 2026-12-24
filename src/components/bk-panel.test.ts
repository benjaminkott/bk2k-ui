import { afterEach, describe, expect, it } from "vitest";
import "../icons/core.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-input-text.js";
import "./bk-button.js";
import "./bk-button-group.js";
import "./bk-menu.js";
import type { BkPanel } from "./bk-panel.js";
import type { BkSplit } from "./bk-split.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount<T extends Element>(markup: string, selector: string, style = "width:900px;height:400px"): Promise<T> {
  const host = document.createElement("div");
  // The test sets the steps of the scales to round numbers.
  host.style.cssText = `${style};--bk-width-sm:200px;--bk-width-md:220px;--bk-width-lg:320px;--bk-width-xl:340px;--bk-breakpoint-lg:800px`;
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector(selector)!;
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  await frame();
  return el as T;
}
const states = (el: Element) => (el as unknown as { internals: ElementInternals }).internals.states;
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
const tall = `<div style="height:2000px">tall</div>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-panel", () => {
  it("tints the header with tone", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Session" tone="attention">x</bk-panel>`, "bk-panel");
    expect(getComputedStyle(part(el, "header")).backgroundImage).toContain("gradient");
    el.tone = undefined;
    await el.updateComplete;
    expect(getComputedStyle(part(el, "header")).backgroundImage).toBe("none");
  });

  it("lets a split fill the body edge to edge, without padding or a scrollbar gutter", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Session"><bk-split><div>a</div><div>b</div></bk-split></bk-panel>`, "bk-panel");
    const body = part(el, "body"), split = el.querySelector("bk-split")!;
    expect(states(el).has("fills")).toBe(true);
    expect(getComputedStyle(body).paddingTop).toBe("0px");
    expect(getComputedStyle(body).scrollbarGutter).toBe("auto");
    expect(Math.round(split.getBoundingClientRect().height)).toBe(Math.round(body.getBoundingClientRect().height));
    expect(Math.round(split.getBoundingClientRect().width)).toBe(Math.round(body.getBoundingClientRect().width));
  });

  it("keeps padding for content that scrolls, and reserves no gutter", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Files">${tall}</bk-panel>`, "bk-panel");
    expect(states(el).has("fills")).toBe(false);
    expect(getComputedStyle(part(el, "body")).scrollbarGutter).toBe("auto");
  });

  it("renders heading, description and hides empty slots", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Files" description="12 items">x</bk-panel>`, "bk-panel");
    const h = part(el, "heading");
    expect(h.getAttribute("role")).toBe("heading");
    expect(h.getAttribute("aria-level")).toBe("2");
    expect(h.textContent).toBe("Files");
    expect(part(el, "description").textContent).toBe("12 items");
    expect(part(el, "toolbar").hidden).toBe(true);
    expect(part(el, "footer").hidden).toBe(true);
    expect(part(el, "actions").hidden).toBe(true);
  });

  it("removes an empty header but retains descriptions, actions and collapse controls", async () => {
    const el = await mount<BkPanel>(`<bk-panel>Content</bk-panel>`, "bk-panel");
    expect(part(el, "header").getBoundingClientRect().height).toBe(0);
    el.description = "Supporting text";
    await el.updateComplete;
    expect(part(el, "header").hidden).toBe(false);
    el.description = "";
    el.collapsible = true;
    await el.updateComplete;
    expect(part(el, "header").hidden).toBe(false);
    el.collapsible = false;
    el.innerHTML = '<button slot="actions">Refresh</button>Content';
    await settle();
    await el.updateComplete;
    expect(part(el, "header").hidden).toBe(false);
    el.querySelector("button")!.remove();
    await settle();
    await el.updateComplete;
    expect(part(el, "header").getBoundingClientRect().height).toBe(0);
  });

  it("shows filled toolbar, actions and footer", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="A"><button slot="actions">+</button><span slot="toolbar">t</span>b<span slot="footer">f</span></bk-panel>`, "bk-panel");
    await el.updateComplete;
    expect(part(el, "toolbar").hidden).toBe(false);
    expect(part(el, "footer").hidden).toBe(false);
    expect(part(el, "actions").hidden).toBe(false);
  });

  it("a field in the toolbar fills the free width of the row; a button keeps its size", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="A"><bk-input-text slot="toolbar" type="search" aria-label="Search"></bk-input-text>
      <bk-button slot="toolbar">Filter</bk-button>b</bk-panel>`, "bk-panel");
    await el.updateComplete;
    const row = part(el, "toolbar");
    const field = el.querySelector("bk-input-text")!.getBoundingClientRect();
    const button = el.querySelector("bk-button")!.getBoundingClientRect();
    const inner = row.getBoundingClientRect();
    const style = getComputedStyle(row);
    const gap = parseFloat(style.columnGap);
    const room = inner.width - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
    expect(Math.round(field.width + gap + button.width)).toBe(Math.round(room));
    expect(button.top).toBeLessThan(field.bottom); // one row
    expect(button.width).toBeLessThan(100);
  });

  it("makes a scrolling body a focusable named region", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Log">${tall}</bk-panel>`, "bk-panel");
    await frame();
    await el.updateComplete;
    const body = part(el, "body");
    expect(body.getAttribute("role")).toBe("region");
    expect(body.getAttribute("aria-label")).toBe("Log");
    expect(body.tabIndex).toBe(0);
    expect(getComputedStyle(body).overscrollBehaviorY).toBe("contain");
    const short = await mount<BkPanel>(`<bk-panel heading="Short">x</bk-panel>`, "bk-panel");
    expect(part(short, "body").hasAttribute("role")).toBe(false);
    expect(part(short, "body").hasAttribute("tabindex")).toBe(false);
  });

  it("toggles collapsed with the button, fires toggle and sets aria-expanded", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="Side" collapsible>x</bk-panel>`, "bk-panel");
    const events: string[] = [];
    el.addEventListener("toggle", (e) => events.push((e as ToggleEvent).newState));
    const toggle = part(el, "toggle");
    const inner = () => toggle.shadowRoot!.querySelector("button")!;
    await (toggle as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(inner().getAttribute("aria-expanded")).toBe("true");
    expect(inner().getAttribute("aria-label") ?? toggle.getAttribute("label")).toBe("Collapse panel");
    inner().click();
    await el.updateComplete;
    expect(el.collapsed).toBe(true);
    expect(events).toEqual(["closed"]);
    await (toggle as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(inner().getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("label")).toBe("Expand panel");
    expect(getComputedStyle(part(el, "body")).display).toBe("none");
    // As a side column outside a split it shrinks to the strip.
    expect(Math.round(el.getBoundingClientRect().width)).toBe(44);
    // A click on the strip expands.
    part(el, "header").click();
    await el.updateComplete;
    expect(el.collapsed).toBe(false);
    expect(events).toEqual(["closed", "open"]);
  });

  it("toggle does not bubble; persist-key keeps the collapsed state", async () => {
    localStorage.removeItem("bk:panel:p1");
    const el = await mount<BkPanel>(`<bk-panel heading="Side" collapsible persist-key="p1">x</bk-panel>`, "bk-panel");
    let bubbled = 0;
    document.body.addEventListener("toggle", () => bubbled++);
    el.toggle(true);
    await el.updateComplete;
    expect(bubbled).toBe(0);
    expect(localStorage.getItem("bk:panel:p1")).toBe("true");
    document.body.innerHTML = "";
    const again = await mount<BkPanel>(`<bk-panel heading="Side" collapsible persist-key="p1">x</bk-panel>`, "bk-panel");
    expect(again.collapsed).toBe(true);
    localStorage.removeItem("bk:panel:p1");
  });

  it("the header ends in line with the content: a filled button on the edge, a ghost button closer to the border", async () => {
    const solid = `<bk-button slot="actions" variant="solid">Release</bk-button>`;
    const menu = `<bk-menu slot="actions"><bk-button slot="trigger" variant="ghost" icon="more-vert" label="More"></bk-button></bk-menu>`;
    const end = (panel: Element) => parseFloat(getComputedStyle(part(panel, "header")).paddingRight);
    const panelWith = (attrs: string, actions: string) => mount<BkPanel>(`<bk-panel heading="Record" ${attrs}>${actions}<div id="content">Text</div></bk-panel>`, "bk-panel");
    const filled = await panelWith("", solid);
    const right = (sel: string) => filled.querySelector(sel)!.getBoundingClientRect().right;
    expect(right("bk-button")).toBeCloseTo(right("#content"), 0);
    expect(end(await panelWith("", `<strong slot="header">Record</strong>`))).toBe(16);
    expect(end(await panelWith("", `<bk-button-group slot="actions">${solid}</bk-button-group>`))).toBe(16);
    expect(end(await panelWith("collapsible", solid))).toBe(8);
    // The last visible control decides, also after a change.
    const panel = await panelWith("", solid + menu);
    expect(end(panel)).toBe(8);
    panel.querySelector("bk-menu")!.setAttribute("hidden", "");
    await frame();
    expect(end(panel)).toBe(16);
    panel.querySelector("bk-button")!.setAttribute("variant", "ghost");
    await frame();
    expect(end(panel)).toBe(8);
  });

  it("takes the vertical padding of its header from --bk-row-pad", async () => {
    const el = await mount<BkPanel>(`<bk-panel heading="A" style="--bk-row-pad: 6px">x</bk-panel>`, "bk-panel");
    expect(getComputedStyle(part(el, "header")).paddingTop).toBe("6px");
  });

  it("translates the toggle label (German fallback) and honours label overrides", async () => {
    const el = await mount<BkPanel>(`<div lang="de"><bk-panel heading="Seite" collapsible>x</bk-panel></div>`, "bk-panel");
    expect(part(el, "toggle").getAttribute("label")).toBe("Bereich einklappen");
    el.collapseLabel = "Zu";
    await el.updateComplete;
    expect(part(el, "toggle").getAttribute("label")).toBe("Zu");
  });

  it("shrinks its track in a horizontal bk-split and restores it", async () => {
    const split = await mount<BkSplit>(`<bk-split sizes="30 70">
        <bk-panel heading="Side" collapsible data-min="sm">x</bk-panel><div>main</div></bk-split>`, "bk-split");
    await frame();
    const panel = split.querySelector("bk-panel")!;
    const before = panel.getBoundingClientRect().width;
    expect(before).toBeGreaterThan(200);
    panel.toggle(true);
    await panel.updateComplete;
    await split.updateComplete;
    await frame();
    expect(Math.round(panel.getBoundingClientRect().width)).toBeLessThanOrEqual(46);
    expect(panel.splitMin).toBe(44);
    expect(panel.getAttribute("data-min")).toBe("sm");
    panel.toggle(false);
    await panel.updateComplete;
    await split.updateComplete;
    await frame();
    expect(Math.abs(panel.getBoundingClientRect().width - before)).toBeLessThan(3);
    expect(panel.splitMin).toBeUndefined();
  });

  const three = `<bk-split sizes="22 44 34">
      <bk-panel heading="Tree" collapsible persist-key="gw-tree" data-min="md">x</bk-panel>
      <bk-panel heading="Content" data-min="xl">x</bk-panel>
      <bk-panel heading="Inspector" collapsible side="end" data-min="lg">x</bk-panel></bk-split>`;
  const calm = async () => { for (let i = 0; i < 4; i++) { await frame(); await settle(); } };
  const resize = async (split: BkSplit, width: number) => { split.parentElement!.style.width = `${width}px`; await calm(); };
  const width = (el: Element) => Math.round(el.getBoundingClientRect().width);

  it("gives way while the minimums do not fit the split, the first collapsible panel first, and comes back", async () => {
    localStorage.removeItem("bk:panel:gw-tree");
    const split = await mount<BkSplit>(three, "bk-split", "width:760px;height:400px");
    const [tree, content, inspector] = [...split.querySelectorAll<BkPanel>("bk-panel")];
    const toggled: string[] = [];
    split.addEventListener("toggle", (e) => toggled.push(`${(e.target as BkPanel).heading}:${(e as ToggleEvent).newState}`), true);
    await calm();
    expect([tree.collapsed, inspector.collapsed]).toEqual([true, false]);
    expect(width(content)).toBeGreaterThanOrEqual(340);
    expect(width(inspector)).toBeGreaterThanOrEqual(320);
    // Not the user's choice: nothing is kept.
    expect(localStorage.getItem("bk:panel:gw-tree")).toBeNull();
    await resize(split, 600);
    expect([tree.collapsed, inspector.collapsed]).toEqual([true, true]);
    await resize(split, 1000);
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, false]);
    expect(width(tree)).toBeGreaterThanOrEqual(220);
    expect(width(inspector)).toBeGreaterThanOrEqual(320);
    expect(tree.splitMin).toBeUndefined();
    expect(toggled).toEqual(["Inspector:closed", "Inspector:open", "Tree:open"]);
  });

  it("a panel the user opened stays open and the next one gives way to it; a panel the user collapsed stays so", async () => {
    const split = await mount<BkSplit>(three, "bk-split", "width:760px;height:400px");
    const [tree, , inspector] = [...split.querySelectorAll<BkPanel>("bk-panel")];
    await calm();
    expect(tree.collapsed).toBe(true);
    // The user opens the tree: it stays open, and the next panel gives way to it.
    tree.toggle(false);
    await calm();
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, true]);
    await resize(split, 750);
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, true]);
    await resize(split, 1000);
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, false]);
    inspector.toggle(true);
    await calm();
    await resize(split, 760);
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, true]);
    await resize(split, 500);
    expect(tree.collapsed).toBe(true);
    await resize(split, 1200);
    expect([tree.collapsed, inspector.collapsed]).toEqual([false, true]);
    // The user opens the inspector in a split that is too narrow for all three: now the tree gives way.
    await resize(split, 760);
    inspector.toggle(false);
    await calm();
    expect([tree.collapsed, inspector.collapsed]).toEqual([true, false]);
    localStorage.removeItem("bk:panel:gw-tree");
  });

  it("does not give way in a stacked split or in one that floats its panes", async () => {
    const stacked = await mount<BkSplit>(three.replace("<bk-split ", `<bk-split stack-below="lg" `), "bk-split", "width:760px;height:400px");
    await calm();
    expect([...stacked.querySelectorAll<BkPanel>("bk-panel")].map((p) => p.collapsed)).toEqual([false, false, false]);
    document.body.innerHTML = "";
    const floating = await mount<BkSplit>(three.replace("<bk-split ", `<bk-split float-below="lg" `), "bk-split", "width:760px;height:400px");
    await calm();
    expect([...floating.querySelectorAll<BkPanel>("bk-panel")].map((p) => p.collapsed)).toEqual([false, false, false]);
  });

  it("collapses to the header only in a vertical split", async () => {
    const split = await mount<BkSplit>(`<bk-split orientation="vertical"><bk-panel heading="Top" collapsible collapsed>x</bk-panel><div>b</div></bk-split>`, "bk-split");
    await frame();
    const panel = split.querySelector("bk-panel")!;
    await panel.updateComplete;
    expect(part(panel, "base").classList.contains("strip")).toBe(false);
    expect(part(panel, "toggle").getAttribute("icon")).toBe("chevron-down");
    expect(panel.getBoundingClientRect().height).toBeLessThan(80);
  });

  it("contains absolutely positioned content of the scrolled body, so it can't scroll the page", async () => {
    const before = document.documentElement.scrollHeight;
    await mount<BkPanel>(`<bk-panel heading="Values" style="height:200px">${tall}
      <span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">sr-only</span></bk-panel>`, "bk-panel");
    expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(Math.max(before, innerHeight));
  });
});
