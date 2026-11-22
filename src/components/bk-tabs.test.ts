import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-tabs.js";
import type { BkTab } from "./bk-tab.js";
import type { BkTabPanel } from "./bk-tab-panel.js";
import type { BkTabs } from "./bk-tabs.js";
import { settled } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkTabs> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-tabs")!;
}
const all = (el: BkTabs) => ({
  tabs: [...el.querySelectorAll<BkTab>(":scope > bk-tab")],
  panels: [...el.querySelectorAll<BkTabPanel>(":scope > bk-tab-panel")],
});
async function key(el: BkTabs, target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

const basic = (attrs = "") => `<bk-tabs ${attrs} label="Project">
  <bk-tab value="a">A</bk-tab><bk-tab value="b">B</bk-tab><bk-tab value="c" disabled>C</bk-tab><bk-tab value="d">D</bk-tab>
  <bk-tab-panel value="a">Panel A</bk-tab-panel><bk-tab-panel value="b">Panel B</bk-tab-panel>
  <bk-tab-panel value="c">Panel C</bk-tab-panel><bk-tab-panel value="d">Panel D</bk-tab-panel>
</bk-tabs>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-tabs", () => {
  it("wires roles, ids, aria-controls and aria-labelledby across tabs and panels", async () => {
    const el = await mount(basic(`value="b"`));
    const { tabs, panels } = all(el);
    const list = el.shadowRoot!.querySelector("[role=tablist]")!;
    expect(list.getAttribute("aria-label")).toBe("Project");
    expect(list.getAttribute("aria-orientation")).toBe("horizontal");
    // the tabs are slotted into the tablist, the panels are not
    expect(list.querySelector("slot")!.assignedElements()).toEqual(tabs);
    tabs.forEach((tab, i) => {
      expect(tab.getAttribute("role")).toBe("tab");
      expect(tab.id).not.toBe("");
      expect(tab.getAttribute("aria-controls")).toBe(panels[i].id);
      expect(panels[i].getAttribute("role")).toBe("tabpanel");
      expect(panels[i].getAttribute("aria-labelledby")).toBe(tab.id);
    });
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["false", "true", "false", "false"]);
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(panels.map((p) => p.hidden)).toEqual([true, false, true, true]);
    expect(tabs[2].getAttribute("aria-disabled")).toBe("true");
  });

  it("keeps ids that are already set", async () => {
    const el = await mount(`<bk-tabs><bk-tab id="t1" value="x">X</bk-tab><bk-tab-panel id="p1" value="x">X</bk-tab-panel></bk-tabs>`);
    const { tabs, panels } = all(el);
    expect(tabs[0].getAttribute("aria-controls")).toBe("p1");
    expect(panels[0].getAttribute("aria-labelledby")).toBe("t1");
  });

  it("defaults to the first enabled tab", async () => {
    const el = await mount(`<bk-tabs><bk-tab value="x" disabled>X</bk-tab><bk-tab value="y">Y</bk-tab><bk-tab-panel value="y">Y</bk-tab-panel></bk-tabs>`);
    expect(el.value).toBe("y");
    expect(all(el).panels[0].hidden).toBe(false);
  });

  it("pairs tabs and panels by position when values are missing", async () => {
    const el = await mount(`<bk-tabs><bk-tab>One</bk-tab><bk-tab>Two</bk-tab><bk-tab-panel>1</bk-tab-panel><bk-tab-panel>2</bk-tab-panel></bk-tabs>`);
    expect(el.value).toBe("0");
    all(el).tabs[1].click();
    await el.updateComplete;
    expect(el.value).toBe("1");
    expect(all(el).panels.map((p) => p.hidden)).toEqual([true, false]);
  });

  it("arrow keys move and select (automatic), skip disabled tabs, wrap, Home/End", async () => {
    const el = await mount(basic(`value="a"`));
    const { tabs } = all(el);
    const changes: string[] = [];
    el.addEventListener("change", (e) => changes.push((e.target as BkTabs).value));
    tabs[0].focus();
    await key(el, tabs[0], "ArrowRight");
    expect(el.value).toBe("b");
    expect(document.activeElement).toBe(tabs[1]);
    await key(el, tabs[1], "ArrowRight"); // skips disabled C
    expect(el.value).toBe("d");
    await key(el, tabs[3], "ArrowRight"); // wraps
    expect(el.value).toBe("a");
    await key(el, tabs[0], "ArrowLeft"); // wraps backwards
    expect(el.value).toBe("d");
    await key(el, tabs[3], "Home");
    expect(el.value).toBe("a");
    await key(el, tabs[0], "End");
    expect(el.value).toBe("d");
    expect(changes).toEqual(["b", "d", "a", "d", "a", "d"]);
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, -1, -1, 0]);
  });

  it("vertical orientation uses Up/Down and ignores Left/Right", async () => {
    const el = await mount(basic(`value="a" orientation="vertical"`));
    const { tabs } = all(el);
    expect(el.shadowRoot!.querySelector("[role=tablist]")!.getAttribute("aria-orientation")).toBe("vertical");
    await key(el, tabs[0], "ArrowRight");
    expect(el.value).toBe("a");
    await key(el, tabs[0], "ArrowDown");
    expect(el.value).toBe("b");
    await key(el, tabs[1], "ArrowUp");
    expect(el.value).toBe("a");
  });

  it("manual activation moves focus only; Enter/Space select", async () => {
    const el = await mount(basic(`value="a" activation="manual"`));
    const { tabs, panels } = all(el);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    tabs[0].focus();
    await key(el, tabs[0], "ArrowRight");
    expect(document.activeElement).toBe(tabs[1]);
    expect(el.value).toBe("a");
    expect(tabs[1].tabIndex).toBe(0);
    await key(el, tabs[1], "Enter");
    expect(el.value).toBe("b");
    expect(panels[1].hidden).toBe(false);
    await key(el, tabs[1], "ArrowRight");
    await key(el, tabs[3], " ");
    expect(el.value).toBe("d");
    expect(changes).toBe(2);
  });

  it("click selects and fires a bubbling, composed change; disabled tabs ignore clicks", async () => {
    const el = await mount(basic(`value="a"`));
    const { tabs } = all(el);
    const events: Event[] = [];
    document.body.addEventListener("change", (e) => events.push(e));
    tabs[2].click();
    await el.updateComplete;
    expect(el.value).toBe("a");
    tabs[1].click();
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(events).toHaveLength(1);
    expect(events[0].composed).toBe(true);
    expect(events[0].target).toBe(el);
    tabs[1].click(); // same tab: no change
    expect(events).toHaveLength(1);
  });

  it("persist-key restores the tab the user chose", async () => {
    localStorage.removeItem("bk:tabs:t1");
    const el = await mount(basic(`persist-key="t1"`));
    expect(el.value).toBe("a");
    all(el).tabs[3].click();
    await el.updateComplete;
    expect(localStorage.getItem("bk:tabs:t1")).toBe('"d"');
    document.body.innerHTML = "";
    const again = await mount(basic(`persist-key="t1"`));
    expect(again.value).toBe("d");
    expect(all(again).panels[3].hidden).toBe(false);
    localStorage.removeItem("bk:tabs:t1");
  });

  it("setting value programmatically updates selection without firing change", async () => {
    const el = await mount(basic(`value="a"`));
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.value = "d";
    await el.updateComplete;
    expect(all(el).tabs[3].getAttribute("aria-selected")).toBe("true");
    expect(all(el).panels[3].hidden).toBe(false);
    expect(changes).toBe(0);
  });

  it("picks up tabs added later", async () => {
    const el = await mount(basic(`value="a"`));
    const tab = Object.assign(document.createElement("bk-tab"), { value: "e", textContent: "E" });
    const panel = Object.assign(document.createElement("bk-tab-panel"), { value: "e" });
    el.append(tab, panel);
    await settle();
    await el.updateComplete;
    expect(tab.getAttribute("role")).toBe("tab");
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.hidden).toBe(true);
  });

  it("renders link tabs in a <nav> with aria-current instead of ARIA tabs", async () => {
    const el = await mount(`<bk-tabs value="b" label="Sections"><bk-tab value="a" href="#a">A</bk-tab><bk-tab value="b" href="#b">B</bk-tab></bk-tabs>`);
    const { tabs } = all(el);
    const nav = el.shadowRoot!.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Sections");
    expect(el.shadowRoot!.querySelector("[role=tablist]")).toBeNull();
    expect(tabs[0].hasAttribute("role")).toBe(false);
    const links = tabs.map((t) => t.shadowRoot!.querySelector("a")!);
    expect(links[0].getAttribute("href")).toBe("#a");
    expect(links[1].getAttribute("aria-current")).toBe("page");
    expect(links[0].hasAttribute("aria-current")).toBe(false);
  });

  it("shows a count badge and names icon-only tabs", async () => {
    const el = await mount(`<bk-tabs><bk-tab value="a" count="3">Inbox</bk-tab><bk-tab value="b" icon="edit" label="Edit"></bk-tab></bk-tabs>`);
    const { tabs } = all(el);
    expect(tabs[0].shadowRoot!.querySelector("[part=count]")!.textContent).toBe("3");
    expect(tabs[1].getAttribute("aria-label")).toBe("Edit");
  });

  it("size sets the tab height from --bk-tabs-tab-height-{size}", async () => {
    const el = await mount(`<bk-tabs size="sm" style="--bk-tabs-tab-height-sm: 20px"><bk-tab value="a">A</bk-tab></bk-tabs>`);
    const box = all(el).tabs[0].shadowRoot!.querySelector<HTMLElement>("[part=base]")!;
    expect(box.getBoundingClientRect().height).toBe(20);
    el.size = "lg";
    await el.updateComplete;
    expect(box.getBoundingClientRect().height).toBeGreaterThan(36);
  });

  it("restyles through --bk-tabs-* tokens", async () => {
    // A pointer left over the tab from an earlier test would show the hover background instead.
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    const el = await mount(`<bk-tabs variant="pills" style="--bk-tabs-pill-bg: rgb(1, 2, 3)"><bk-tab value="a">A</bk-tab></bk-tabs>`);
    const box = all(el).tabs[0].shadowRoot!.querySelector("[part=base]")!;
    // The selected background fades in: wait for its end value.
    await vi.waitFor(() => expect(getComputedStyle(box).backgroundColor).toBe("rgb(1, 2, 3)"));
  });
});
