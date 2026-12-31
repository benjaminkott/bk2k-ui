import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-card.js";
import "./bk-tabs.js";
import type { BkTabsItem } from "./bk-tabs-item.js";
import type { BkTabsPanel } from "./bk-tabs-panel.js";
import type { BkTabs } from "./bk-tabs.js";
import { frames, settled } from "../test-utils.js";
import { deepActiveElement } from "../internal/anchor.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkTabs> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-tabs")!;
}
const all = (el: BkTabs) => ({
  tabs: [...el.querySelectorAll<BkTabsItem>(":scope > bk-tabs-item")],
  panels: [...el.querySelectorAll<BkTabsPanel>(":scope > bk-tabs-panel")],
});
/** The inner box of a tab: it has the role `tab`, the ARIA state and the roving tabindex. */
const box = (t: Element) => t.shadowRoot!.querySelector<HTMLElement>("[part=base]")!;
const panelInternals = (p: BkTabsPanel) => (p as unknown as { internals: ElementInternals }).internals;
/** Waits until the tabs and their items rendered the last change. */
const items = async (el: BkTabs) => { await el.updateComplete; await Promise.all(all(el).tabs.map((t) => t.updateComplete)); };
async function key(el: BkTabs, target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

const basic = (attrs = "") => `<bk-tabs ${attrs} label="Project">
  <bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item><bk-tabs-item value="c" disabled>C</bk-tabs-item><bk-tabs-item value="d">D</bk-tabs-item>
  <bk-tabs-panel value="a">Panel A</bk-tabs-panel><bk-tabs-panel value="b">Panel B</bk-tabs-panel>
  <bk-tabs-panel value="c">Panel C</bk-tabs-panel><bk-tabs-panel value="d">Panel D</bk-tabs-panel>
</bk-tabs>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-tabs", () => {
  it("square corners on the side of the line, in the underline variant only", async () => {
    const radii = (t: Element) => {
      const c = getComputedStyle(t.shadowRoot!.querySelector(".item")!);
      return [c.borderStartStartRadius, c.borderStartEndRadius, c.borderEndEndRadius, c.borderEndStartRadius];
    };
    const el = await mount(basic());
    const [a, b] = all(el).tabs;
    const [ss, se, ee, es] = radii(b);
    expect(parseFloat(ss)).toBeGreaterThan(0);
    expect(se).toBe(ss);
    expect(ee).toBe("0px");
    expect(es).toBe("0px");
    const bar = el.shadowRoot!.querySelector(".bar")!.getBoundingClientRect();
    const item = b.shadowRoot!.querySelector(".item")!.getBoundingClientRect();
    expect(Math.abs(item.bottom - bar.bottom)).toBeLessThanOrEqual(1);
    void a;
    const v = await mount(basic('orientation="vertical"'));
    const [vs, vse, vee, ves] = radii(all(v).tabs[1]);
    expect(parseFloat(vs)).toBeGreaterThan(0);
    expect(parseFloat(ves)).toBeGreaterThan(0);
    expect(vse).toBe("0px");
    expect(vee).toBe("0px");
    const pills = await mount(basic('variant="pills"'));
    const [, , pee] = radii(all(pills).tabs[1]);
    expect(parseFloat(pee)).toBeGreaterThan(0);
  });

  it("wires roles, ids, aria-controls and aria-labelledby across tabs and panels", async () => {
    const el = await mount(basic(`value="b"`));
    const { tabs, panels } = all(el);
    const list = el.shadowRoot!.querySelector("[role=tablist]")!;
    expect(list.getAttribute("aria-label")).toBe("Project");
    expect(list.getAttribute("aria-orientation")).toBe("horizontal");
    // the tabs are slotted into the tablist, the panels are not
    expect(list.querySelector("slot")!.assignedElements()).toEqual(tabs);
    tabs.forEach((tab, i) => {
      expect(box(tab).getAttribute("role")).toBe("tab");
      expect(box(tab).ariaControlsElements).toEqual([panels[i]]);
      expect(panelInternals(panels[i]).role).toBe("tabpanel");
      expect(panelInternals(panels[i]).ariaLabelledByElements).toEqual([tab]);
    });
    expect(tabs.map((t) => box(t).getAttribute("aria-selected"))).toEqual(["false", "true", "false", "false"]);
    expect(tabs.map((t) => box(t).tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(panels.map((p) => !!p.hidden)).toEqual([true, false, true, true]);
    expect(box(tabs[2]).getAttribute("aria-disabled")).toBe("true");
    expect(tabs.map((t) => t.matches(":state(selected)"))).toEqual([false, true, false, false]);
  });

  it("writes no attributes on the tabs and only hidden and tabindex on the panels (server HTML stays as it is)", async () => {
    const markup = `<bk-tabs value="b" label="Project"><bk-tabs-item value="a" label="First">A</bk-tabs-item><bk-tabs-item value="b" dot removable>B</bk-tabs-item>
      <bk-tabs-item value="c" disabled>C</bk-tabs-item><bk-tabs-panel value="a">PA</bk-tabs-panel><bk-tabs-panel value="b">PB</bk-tabs-panel><bk-tabs-panel value="c">PC</bk-tabs-panel></bk-tabs>`;
    const attrs = (el: Element) => [...el.attributes].map((a) => `${a.name}=${a.value}`).sort();
    const host = document.createElement("div");
    host.innerHTML = markup;
    const before = [...host.querySelectorAll("bk-tabs, bk-tabs-item")].map(attrs);
    document.body.append(host);
    const el = host.querySelector("bk-tabs")!;
    await settled(host);
    await items(el);
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); // not from a tab: nothing
    expect([...host.querySelectorAll("bk-tabs, bk-tabs-item")].map(attrs)).toEqual(before);
    expect(el.matches(":state(dots)")).toBe(true);
    const panels = all(el).panels.map(attrs);
    expect(panels).toEqual([["hidden=until-found", "tabindex=0", "value=a"], ["tabindex=0", "value=b"], ["hidden=until-found", "tabindex=0", "value=c"]]);
  });

  it("defaults to the first enabled tab", async () => {
    const el = await mount(`<bk-tabs><bk-tabs-item value="x" disabled>X</bk-tabs-item><bk-tabs-item value="y">Y</bk-tabs-item><bk-tabs-panel value="y">Y</bk-tabs-panel></bk-tabs>`);
    expect(el.value).toBe("y");
    expect(all(el).panels[0].hidden).toBe(false);
  });

  it("pairs tabs and panels by position when values are missing", async () => {
    const el = await mount(`<bk-tabs><bk-tabs-item>One</bk-tabs-item><bk-tabs-item>Two</bk-tabs-item><bk-tabs-panel>1</bk-tabs-panel><bk-tabs-panel>2</bk-tabs-panel></bk-tabs>`);
    expect(el.value).toBe("0");
    all(el).tabs[1].click();
    await el.updateComplete;
    expect(el.value).toBe("1");
    expect(all(el).panels.map((p) => !!p.hidden)).toEqual([true, false]);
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
    await items(el);
    expect(tabs.map((t) => box(t).tabIndex)).toEqual([-1, -1, -1, 0]);
  });

  it("in a right-to-left row, Left moves to the next tab and Right to the previous", async () => {
    const el = await mount(basic(`value="a" dir="rtl"`));
    const { tabs } = all(el);
    tabs[0].focus();
    await key(el, tabs[0], "ArrowLeft");
    expect(el.value).toBe("b");
    await key(el, tabs[1], "ArrowRight");
    expect(el.value).toBe("a");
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
    await items(el);
    expect(box(tabs[1]).tabIndex).toBe(0);
    expect(box(tabs[0]).tabIndex).toBe(-1);
    await key(el, tabs[1], "Enter");
    expect(el.value).toBe("b");
    expect(panels[1].hidden).toBe(false);
    await key(el, tabs[1], "ArrowRight");
    await key(el, tabs[3], " ");
    expect(el.value).toBe("d");
    expect(changes).toBe(2);
  });

  it("click selects and fires a bubbling change that does not cross shadow roots; disabled tabs ignore clicks", async () => {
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
    expect(events[0].composed).toBe(false);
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
    await items(el);
    expect(box(all(el).tabs[3]).getAttribute("aria-selected")).toBe("true");
    expect(all(el).panels[3].hidden).toBe(false);
    expect(changes).toBe(0);
  });

  it("picks up tabs added later", async () => {
    const el = await mount(basic(`value="a"`));
    const tab = Object.assign(document.createElement("bk-tabs-item"), { value: "e", textContent: "E" });
    const panel = Object.assign(document.createElement("bk-tabs-panel"), { value: "e" });
    el.append(tab, panel);
    await settle();
    await items(el);
    expect(box(tab).getAttribute("role")).toBe("tab");
    expect(box(tab).ariaControlsElements).toEqual([panel]);
    expect(!!panel.hidden).toBe(true);
  });

  it("renders link tabs in a <nav> with aria-current instead of ARIA tabs", async () => {
    const el = await mount(`<bk-tabs value="b" label="Sections"><bk-tabs-item value="a" href="#a">A</bk-tabs-item><bk-tabs-item value="b" href="#b">B</bk-tabs-item></bk-tabs>`);
    const { tabs } = all(el);
    const nav = el.shadowRoot!.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Sections");
    expect(el.shadowRoot!.querySelector("[role=tablist]")).toBeNull();
    expect(tabs[0].hasAttribute("role")).toBe(false);
    expect(tabs[0].shadowRoot!.querySelector("[role=tab]")).toBeNull();
    const links = tabs.map((t) => t.shadowRoot!.querySelector("a")!);
    expect(links[0].getAttribute("href")).toBe("#a");
    expect(links[1].getAttribute("aria-current")).toBe("page");
    expect(links[0].hasAttribute("aria-current")).toBe(false);
  });

  it("shows a count badge and names icon-only tabs", async () => {
    const el = await mount(`<bk-tabs><bk-tabs-item value="a" count="3">Inbox</bk-tabs-item><bk-tabs-item value="b" icon="edit" label="Edit"></bk-tabs-item></bk-tabs>`);
    const { tabs } = all(el);
    expect(tabs[0].shadowRoot!.querySelector("[part=count]")!.textContent).toBe("3");
    expect(tabs[1].hasAttribute("aria-label")).toBe(false);
    expect(box(tabs[1]).getAttribute("aria-label")).toBe("Edit");
  });

  it("size sets the tab height from --bk-tabs-tab-height-{size}", async () => {
    const el = await mount(`<bk-tabs size="sm" style="--bk-tabs-tab-height-sm: 20px"><bk-tabs-item value="a">A</bk-tabs-item></bk-tabs>`);
    const box = all(el).tabs[0].shadowRoot!.querySelector<HTMLElement>("[part=base]")!;
    expect(box.getBoundingClientRect().height).toBe(20);
    el.size = "lg";
    await el.updateComplete;
    expect(box.getBoundingClientRect().height).toBeGreaterThan(36);
  });

  it("restyles through --bk-tabs-* tokens", async () => {
    // A pointer left over the tab from an earlier test would show the hover background instead.
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    const el = await mount(`<bk-tabs variant="pills" style="--bk-tabs-pill-bg: rgb(1, 2, 3)"><bk-tabs-item value="a">A</bk-tabs-item></bk-tabs>`);
    const box = all(el).tabs[0].shadowRoot!.querySelector("[part=base]")!;
    // The selected background fades in: wait for its end value.
    await vi.waitFor(() => expect(getComputedStyle(box).backgroundColor).toBe("rgb(1, 2, 3)"));
  });
});

describe("bk-tabs: overflow", () => {
  const many = (width: string, attrs = "") => `<div style="width: ${width}"><bk-tabs ${attrs} label="Files">
    ${["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"].map((n) => `<bk-tabs-item value="${n}">Document ${n}</bk-tabs-item>`).join("")}
    ${["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"].map((n) => `<bk-tabs-panel value="${n}">${n} content</bk-tabs-panel>`).join("")}</bk-tabs></div>`;
  const more = (el: BkTabs) => el.shadowRoot!.querySelector<HTMLElement>(".more")!;
  const hiddenValues = (el: BkTabs) => all(el).tabs.filter((t) => t.matches(":state(overflow)")).map((t) => t.value);
  const settleLayout = async (el: BkTabs) => { await frames(3); await el.updateComplete; await frames(2); };

  it("tabs that do not fit move into a More menu at the end; the rest stay in order", async () => {
    const el = await mount(many("420px"));
    await settleLayout(el);
    const hidden = hiddenValues(el);
    expect(hidden.length).toBeGreaterThan(0);
    expect(hidden).toEqual(["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"].slice(-hidden.length));
    expect(more(el).classList.contains("off")).toBe(false);
    const trigger = more(el).querySelector("bk-button")!;
    expect(trigger.getAttribute("label")).toBe("More");
    expect(more(el).querySelectorAll("bk-menu-item").length).toBe(hidden.length);
    expect(more(el).querySelector("bk-menu-item")!.textContent!.trim()).toBe(`Document ${hidden[0]}`);
    // the visible tabs fit, and the More button lies after them
    const bar = el.shadowRoot!.querySelector(".bar")!.getBoundingClientRect();
    const last = all(el).tabs.filter((t) => !hidden.includes(t.value)).at(-1)!.getBoundingClientRect();
    expect(last.right).toBeLessThanOrEqual(more(el).getBoundingClientRect().left + 1);
    expect(more(el).getBoundingClientRect().right).toBeLessThanOrEqual(bar.right + 1);
  });

  it("everything fits: no More menu", async () => {
    const el = await mount(many("2000px"));
    await settleLayout(el);
    expect(hiddenValues(el)).toEqual([]);
    expect(more(el).classList.contains("off")).toBe(true);
    expect(getComputedStyle(more(el)).visibility).toBe("hidden");
  });

  it("choosing a hidden tab selects it and brings it into the row", async () => {
    const el = await mount(many("420px"));
    await settleLayout(el);
    const target = hiddenValues(el).at(-1)!;
    let changes = 0;
    el.addEventListener("change", () => changes++);
    more(el).querySelector<HTMLElement>(`bk-menu-item[value="${target}"]`)!.click();
    await settleLayout(el);
    expect(el.value).toBe(target);
    expect(changes).toBe(1);
    expect(hiddenValues(el)).not.toContain(target);
    expect(all(el).panels.find((p) => p.value === target)!.hidden).toBe(false);
  });

  it("in the actions of a card, the tabs come back when the room is there again", async () => {
    // The actions take the size of their content. A tab in the More menu takes no space, so without the sizer the
    // row keeps its narrow size when the room is there again.
    const host = document.createElement("div");
    // A moment of the load (fonts, a late style) can make the row narrow: max-width stands for it.
    host.innerHTML = `<div style="width: 420px"><bk-card heading="Invite people" description="They get an email with a link.">
      <bk-tabs slot="actions" size="sm" label="Scope" style="max-width: 100px"><bk-tabs-item value="team">Team</bk-tabs-item><bk-tabs-item value="guests">Guests</bk-tabs-item></bk-tabs>
      Body</bk-card></div>`;
    document.body.append(host);
    await settled(host);
    const el = host.querySelector("bk-tabs")!;
    await settleLayout(el);
    expect(hiddenValues(el)).toEqual(["guests"]);
    el.style.removeProperty("max-width");
    await settleLayout(el);
    await settleLayout(el);
    expect(hiddenValues(el)).toEqual([]);
  });

  it("widening the row brings tabs back", async () => {
    const el = await mount(many("420px"));
    await settleLayout(el);
    const before = hiddenValues(el).length;
    (el.parentElement as HTMLElement).style.width = "700px";
    await settleLayout(el);
    expect(hiddenValues(el).length).toBeLessThan(before);
  });

  it("schedules no update in updated(): the overflow comes from sizes that the resize observer reads", async () => {
    // Lit warns "scheduled an update after an update completed" for such an update.
    const late: string[] = [];
    const proto = Object.getPrototypeOf(document.createElement("bk-tabs")) as { updated(c: Map<string, unknown>): void };
    const updated = proto.updated;
    proto.updated = function (this: BkTabs, changed) {
      updated.call(this, changed);
      if (this.isUpdatePending) late.push([...changed.keys()].join(","));
    };
    try {
      const el = await mount(many("420px", `value="alpha"`));
      await settleLayout(el);
      expect(hiddenValues(el).length).toBeGreaterThan(0);
      el.value = "foxtrot";
      await settleLayout(el);
      expect(hiddenValues(el)).not.toContain("foxtrot");
      expect(late).toEqual([]);
    } finally {
      proto.updated = updated;
    }
  });

  it("another width with the same hidden tabs renders nothing", async () => {
    const el = await mount(many("420px"));
    await settleLayout(el);
    const before = hiddenValues(el);
    let renders = 0;
    const update = (el as unknown as { performUpdate(): void }).performUpdate;
    (el as unknown as { performUpdate(): void }).performUpdate = function () { renders++; update.call(this); };
    el.parentElement!.style.width = "422px";
    await settleLayout(el);
    expect(hiddenValues(el)).toEqual(before);
    expect(renders).toBe(0);
    el.parentElement!.style.width = "900px";
    await settleLayout(el);
    expect(hiddenValues(el).length).toBeLessThan(before.length);
  });

  it("arrow keys move along the tabs in the row only", async () => {
    const el = await mount(many("420px"));
    await settleLayout(el);
    const visible = all(el).tabs.filter((t) => !t.overflowed);
    visible.at(-1)!.focus();
    await key(el, visible.at(-1)!, "ArrowRight");
    expect(el.value).toBe(visible[0].value);
  });
});

describe("bk-tabs: link tabs in the More menu", () => {
  const names = ["overview", "traffic", "velocity", "sources", "keywords", "pages"];
  const linkTabs = (extra = "") => `<div style="width: 420px"><bk-tabs value="overview" label="Report">
    ${names.map((n) => `<bk-tabs-item value="${n}" href="#/${n}"${n === "pages" ? extra : ""}>Section ${n}</bk-tabs-item>`).join("")}</bk-tabs></div>`;
  const settleLayout = async (el: BkTabs) => { await frames(3); await el.updateComplete; await frames(2); };
  const entry = (el: BkTabs, value: string) => el.shadowRoot!.querySelector<HTMLElement>(`.more bk-menu-item[value="${value}"]`)!;
  const link = (el: BkTabs, value: string) => entry(el, value).shadowRoot!.querySelector<HTMLAnchorElement>("a")!;
  const openMenu = async (el: BkTabs) => {
    await userEvent.click(el.shadowRoot!.querySelector(".more bk-button")!);
    const menu = el.shadowRoot!.querySelector<HTMLElement & { open: boolean }>(".more")!;
    await vi.waitFor(() => expect(menu.open).toBe(true));
    await frames(3);
  };
  let start = "";
  beforeEach(() => { start = location.hash; });
  afterEach(() => { history.replaceState(null, "", location.pathname + location.search + start); });

  it("renders the hidden link tabs as links with the role menuitem, with target, rel and download", async () => {
    const el = await mount(linkTabs(` target="_blank" rel="external" download="pages.csv"`));
    await settleLayout(el);
    expect(entry(el, "keywords")).toBeTruthy();
    const a = link(el, "keywords");
    expect(a.getAttribute("href")).toBe("#/keywords");
    expect(a.getAttribute("role")).toBe("menuitem");
    const last = link(el, "pages");
    expect([last.getAttribute("target"), last.getAttribute("rel"), last.getAttribute("download")]).toEqual(["_blank", "external", "pages.csv"]);
  });

  it("one choice in the menu selects the chosen tab once and follows its link (no navigate listener)", async () => {
    const el = await mount(linkTabs());
    await settleLayout(el);
    const log: string[] = [];
    el.addEventListener("select", (e) => log.push(`select ${(e as CustomEvent).detail.value}`));
    el.addEventListener("navigate", (e) => log.push(`navigate ${(e.target as BkTabsItem).value} ${(e as CustomEvent).detail.href}`));
    const clicks: string[] = [];
    el.addEventListener("click", (e) => { const t = (e.target as Element).closest("bk-tabs-item"); if (t) clicks.push((t as BkTabsItem).value); });
    await openMenu(el);
    await userEvent.click(entry(el, "keywords"));
    await settleLayout(el);
    await new Promise((r) => setTimeout(r, 50));
    expect(log).toEqual(["select keywords", "navigate keywords #/keywords"]);
    expect(clicks).toEqual([]); // no click reaches a tab of the row
    expect(location.hash).toBe("#/keywords");
    expect(el.value).toBe("keywords");
  });

  it("a cancelled navigate keeps the address, a cancelled select stops the link and fires no navigate", async () => {
    const el = await mount(linkTabs());
    await settleLayout(el);
    const hash = location.hash;
    const navigations: string[] = [];
    const router = (e: Event) => { navigations.push((e as CustomEvent).detail.href); e.preventDefault(); };
    document.addEventListener("navigate", router);
    await openMenu(el);
    await userEvent.click(entry(el, "keywords"));
    await settleLayout(el);
    expect(navigations).toEqual(["#/keywords"]);
    expect(location.hash).toBe(hash);
    expect(el.value).toBe("keywords");
    el.addEventListener("select", (e) => e.preventDefault());
    await openMenu(el);
    await userEvent.click(entry(el, "pages"));
    await settleLayout(el);
    expect(navigations).toEqual(["#/keywords"]);
    expect(location.hash).toBe(hash);
    expect(el.value).toBe("keywords");
    document.removeEventListener("navigate", router);
  });

  it("a modified click on an entry selects nothing", async () => {
    const el = await mount(linkTabs());
    await settleLayout(el);
    const selects: string[] = [];
    el.addEventListener("select", (e) => selects.push((e as CustomEvent).detail.value));
    // The test stops the browser: a real Ctrl+click opens a new tab.
    const stop = (e: Event) => e.preventDefault();
    window.addEventListener("click", stop);
    link(el, "keywords").dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ctrlKey: true }));
    window.removeEventListener("click", stop);
    await settleLayout(el);
    expect(selects).toEqual([]);
    expect(el.value).toBe("overview");
  });
});

describe("bk-tabs: overflow=scroll", () => {
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const scrolling = (attrs = "", width = "300px") => `<div style="width: ${width}"><bk-tabs overflow="scroll" ${attrs} label="Days">
    ${days.map((d) => `<bk-tabs-item value="${d}">Day ${d}</bk-tabs-item>`).join("")}
    ${days.map((d) => `<bk-tabs-panel value="${d}">${d}</bk-tabs-panel>`).join("")}</bk-tabs></div>`;
  const list = (el: BkTabs) => el.shadowRoot!.querySelector<HTMLElement>(".list")!;
  const settleLayout = async (el: BkTabs) => { await frames(3); await el.updateComplete; await frames(2); };
  const inView = (el: BkTabs, value: string) => {
    const l = list(el).getBoundingClientRect();
    const r = all(el).tabs.find((t) => t.value === value)!.getBoundingClientRect();
    return r.left >= l.left - 1 && r.right <= l.right + 1;
  };

  it("moves no tab into a menu: the row scrolls sideways without a visible scroll bar", async () => {
    const el = await mount(scrolling());
    await settleLayout(el);
    expect(all(el).tabs.some((t) => t.overflowed)).toBe(false);
    expect(el.shadowRoot!.querySelectorAll(".more bk-menu-item").length).toBe(0);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".more")!).display).toBe("none");
    const l = list(el);
    expect(l.scrollWidth).toBeGreaterThan(l.clientWidth);
    expect(getComputedStyle(l).overflowX).toBe("auto");
    expect(getComputedStyle(l).scrollbarWidth).toBe("none");
  });

  it("fades the tabs on each side that hides tabs; the default overflow has no fade", async () => {
    const el = await mount(scrolling(`value="wednesday"`));
    await settleLayout(el);
    const edge = (side: string) => el.shadowRoot!.querySelector<HTMLElement>(`.track .bk-edge.i.${side}`)!;
    expect(edge("end")).toBeTruthy();
    expect(getComputedStyle(edge("end")).pointerEvents).toBe("none");
    expect(Math.round(edge("end").getBoundingClientRect().right)).toBe(Math.round(list(el).getBoundingClientRect().right));
    expect(getComputedStyle(edge("end")).backgroundImage).toBe("none");
    // The selected tab stops outside the fades: the row keeps its scroll padding free.
    expect(list(el).scrollLeft).toBeGreaterThan(0);
    const l = list(el).getBoundingClientRect();
    const r = all(el).tabs.find((t) => t.value === "wednesday")!.getBoundingClientRect();
    expect(r.left).toBeGreaterThanOrEqual(l.left + 32 - 1);
    expect(r.right).toBeLessThanOrEqual(l.right - 32 + 1);
    const fade = (name: string) => getComputedStyle(list(el)).getPropertyValue(`--_bk-scroll-edges-${name}`);
    if (CSS.supports("animation-timeline", "scroll()")) {
      expect(getComputedStyle(list(el)).maskImage).toContain("linear-gradient");
      list(el).scrollLeft = list(el).scrollWidth;
      await frames(2);
      expect(Number(getComputedStyle(edge("start")).opacity)).toBe(1);
      expect(getComputedStyle(edge("end")).opacity).toBe("0");
      expect([fade("is"), fade("ie")]).toEqual(["32px", "0px"]);
    }
    el.overflow = "menu";
    await settleLayout(el);
    expect(el.shadowRoot!.querySelector(".bk-edge")).toBeNull();
    expect(getComputedStyle(list(el)).maskImage).toBe("none");
  });

  it("shows the selected tab on the first render without motion, and scrolls to a tab that the user selects", async () => {
    const el = await mount(scrolling(`value="sunday"`));
    await settleLayout(el);
    expect(inView(el, "sunday")).toBe(true);
    expect(inView(el, "monday")).toBe(false);
    const sunday = all(el).tabs.at(-1)!;
    sunday.focus();
    await key(el, sunday, "Home");
    await settleLayout(el);
    await vi.waitFor(() => expect(inView(el, "monday")).toBe(true));
    expect(el.value).toBe("monday");
    expect(deepActiveElement()).toBe(box(all(el).tabs[0]));
  });

  it("right to left: shows the selected tab and the arrow keys follow the writing direction", async () => {
    const el = await mount(scrolling(`value="sunday" dir="rtl"`));
    await settleLayout(el);
    expect(inView(el, "sunday")).toBe(true);
    const sunday = all(el).tabs.at(-1)!;
    sunday.focus();
    await key(el, sunday, "ArrowRight");
    expect(el.value).toBe("saturday");
    await settleLayout(el);
    await vi.waitFor(() => expect(inView(el, "saturday")).toBe(true));
  });
});

describe("bk-tabs: removable tabs", () => {
  const closable = `<bk-tabs value="b" label="Files">
    <bk-tabs-item value="a" removable>A</bk-tabs-item><bk-tabs-item value="b" removable>B</bk-tabs-item><bk-tabs-item value="c">C</bk-tabs-item>
    <bk-tabs-panel value="a">PA</bk-tabs-panel><bk-tabs-panel value="b">PB</bk-tabs-panel><bk-tabs-panel value="c">PC</bk-tabs-panel></bk-tabs>`;
  const close = (t: Element) => t.shadowRoot!.querySelector<HTMLElement>("[part=close]")!;

  it("shows a close button only on removable tabs, named with the tab text", async () => {
    const el = await mount(closable);
    const { tabs } = all(el);
    expect(close(tabs[0])).not.toBeNull();
    expect(close(tabs[2])).toBeNull();
    expect(close(tabs[0]).getAttribute("title")).toBe("Close A");
    const box = close(tabs[0]).getBoundingClientRect();
    expect(box.width).toBeGreaterThanOrEqual(24);
  });

  it("a removable tab exposes the Delete shortcut and says how to close it", async () => {
    const el = await mount(closable);
    const { tabs } = all(el);
    expect(box(tabs[0]).getAttribute("aria-keyshortcuts")).toBe("Delete");
    expect(box(tabs[0]).getAttribute("aria-description")).toBe("Press Delete to close");
    expect(box(tabs[2]).hasAttribute("aria-keyshortcuts")).toBe(false);
    expect(tabs[0].hasAttribute("aria-keyshortcuts")).toBe(false);
    tabs[0].removable = false;
    await tabs[0].updateComplete;
    expect(box(tabs[0]).hasAttribute("aria-keyshortcuts")).toBe(false);
    expect(box(tabs[0]).hasAttribute("aria-description")).toBe(false);
  });

  it("the close button fires a bubbling, composed, cancelable remove; the tab and its panel go, the neighbour is selected", async () => {
    const el = await mount(closable);
    const events: Event[] = [];
    document.addEventListener("remove", (e) => events.push(e));
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    close(all(el).tabs[1]).click();
    await settle();
    await el.updateComplete;
    expect(events).toHaveLength(1);
    expect(events[0].bubbles && events[0].composed && events[0].cancelable).toBe(true);
    expect((events[0] as CustomEvent).detail).toEqual({ value: "b" });
    const { tabs, panels } = all(el);
    expect(tabs.map((t) => t.value)).toEqual(["a", "c"]);
    expect(panels.map((p) => p.value)).toEqual(["a", "c"]);
    expect(el.value).toBe("c");
    expect(changes).toEqual(["c"]);
    expect(panels[1].hidden).toBe(false);
  });

  it("preventDefault keeps the tab", async () => {
    const el = await mount(closable);
    el.addEventListener("remove", (e) => e.preventDefault());
    close(all(el).tabs[0]).click();
    await settle();
    expect(all(el).tabs).toHaveLength(3);
  });

  it("Delete on the focused tab removes it and focus moves to the selected neighbour", async () => {
    const el = await mount(closable);
    const b = all(el).tabs[1];
    b.focus();
    await key(el, b, "Delete");
    await settle();
    await el.updateComplete;
    await frames(2);
    expect(all(el).tabs.map((t) => t.value)).toEqual(["a", "c"]);
    expect((deepActiveElement() as HTMLElement)?.closest?.("bk-tabs-item")?.getAttribute("value") ?? (deepActiveElement()?.getRootNode() as ShadowRoot)?.host?.getAttribute("value")).toBe("c");
    // a tab that is not removable ignores Delete
    await key(el, all(el).tabs[1], "Delete");
    await settle();
    expect(all(el).tabs).toHaveLength(2);
  });

  it("removing a tab that is not selected keeps the selection", async () => {
    const el = await mount(closable);
    close(all(el).tabs[0]).click();
    await settle();
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(all(el).tabs.map((t) => t.value)).toEqual(["b", "c"]);
  });
});

describe("bk-tabs addable", () => {
  it("shows an add button that fires add and changes nothing else", async () => {
    const el = await mount(`<bk-tabs addable add-label="Save view as" value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item></bk-tabs>`);
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>("button.add")!;
    expect(button.getAttribute("aria-label")).toBe("Save view as");
    let fired = 0;
    el.addEventListener("add", () => fired++);
    button.click();
    expect(fired).toBe(1);
    expect(el.value).toBe("a");
    expect(all(el).tabs).toHaveLength(2);
  });

  it("is absent without addable and named by the i18n text without add-label", async () => {
    const el = await mount(`<bk-tabs><bk-tabs-item value="a">A</bk-tabs-item></bk-tabs>`);
    expect(el.shadowRoot!.querySelector("button.add")).toBeNull();
    el.addable = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("button.add")!.getAttribute("aria-label")).toBe("Add tab");
  });
});

describe("bk-tabs find in page", () => {
  it("closed panels are hidden=until-found and beforematch selects the tab", async () => {
    const el = await mount(basic());
    const { panels } = all(el);
    expect(panels[0].hasAttribute("hidden")).toBe(false);
    expect(panels[1].getAttribute("hidden")).toBe("until-found");
    expect(parseFloat(getComputedStyle(panels[1]).paddingTop)).toBe(0);
    let changed = 0;
    el.addEventListener("change", () => changed++);
    panels[1].dispatchEvent(new Event("beforematch", { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(changed).toBe(1);
    expect(panels[1].hasAttribute("hidden")).toBe(false);
    expect(panels[0].getAttribute("hidden")).toBe("until-found");
  });
});


describe("bk-tabs select event", () => {
  it("fires a cancelable select with value and previous before a click switch, then change", async () => {
    const el = await mount(basic(`value="a"`));
    const { tabs } = all(el);
    const log: string[] = [];
    let detail: unknown;
    el.addEventListener("select", (e) => {
      detail = (e as CustomEvent).detail;
      expect((e as CustomEvent).cancelable && e.bubbles && e.composed).toBe(true);
      log.push(`select:${el.value}`);
    });
    el.addEventListener("change", (e) => log.push(`change:${el.value}:${e.cancelable}`));
    tabs[1].click();
    await el.updateComplete;
    expect(detail).toEqual({ value: "b", previous: "a" });
    expect(log).toEqual(["select:a", "change:b:false"]);
    // A value from code fires neither event.
    el.value = "a";
    await el.updateComplete;
    expect(log).toHaveLength(2);
  });

  it("keeps the current tab when select is cancelled (click and keys), and fires no change", async () => {
    const el = await mount(basic(`value="a"`));
    const { tabs } = all(el);
    let changes = 0;
    el.addEventListener("select", (e) => e.preventDefault());
    el.addEventListener("change", () => changes++);
    tabs[1].click();
    await key(el, tabs[0], "ArrowRight");
    await el.updateComplete;
    expect(el.value).toBe("a");
    expect(changes).toBe(0);
    await items(el);
    expect(box(tabs[0]).getAttribute("aria-selected")).toBe("true");
  });
});

describe("bk-tabs-item dot", () => {
  it("shows a dot and says it to screen readers, in German too", async () => {
    const el = await mount(`<bk-tabs label="T"><bk-tabs-item value="a" dot>Inbox</bk-tabs-item><bk-tabs-item value="b">Sent</bk-tabs-item></bk-tabs>`);
    const [a, b] = all(el).tabs;
    expect(a.shadowRoot!.querySelector(".dot")).not.toBeNull();
    expect(a.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("New activity");
    expect(b.shadowRoot!.querySelector(".dot")).toBeNull();
    a.dotLabel = "Unread";
    await a.updateComplete;
    expect(a.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("Unread");
    a.dot = false;
    await a.updateComplete;
    expect(a.shadowRoot!.querySelector(".dot")).toBeNull();
  });
});

describe("bk-tabs-item marks", () => {
  const list = (attrs: string) => `<div ${attrs}><bk-tabs label="L" value="a">
    <bk-tabs-item value="a" count="1" dot>Short</bk-tabs-item>
    <bk-tabs-item value="b" count="22">A much longer label</bk-tabs-item>
    <bk-tabs-item value="c" count="333">Medium one</bk-tabs-item>
  </bk-tabs></div>`;
  const box = (item: BkTabsItem, sel: string) => item.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
  async function marks(orientation: string, dir: string) {
    const el = await mount(list(`dir="${dir}"`).replace("<bk-tabs ", `<bk-tabs orientation="${orientation}" `));
    await settle();
    return all(el).tabs;
  }

  it("vertical: the counts line up at the end, the dot stands before the label (LTR)", async () => {
    const tabs = await marks("vertical", "ltr");
    const rights = tabs.map((t) => box(t, ".count").right);
    expect(Math.abs(rights[0] - rights[1])).toBeLessThanOrEqual(0.5);
    expect(Math.abs(rights[1] - rights[2])).toBeLessThanOrEqual(0.5);
    expect(box(tabs[0], ".dot").left).toBeLessThan(box(tabs[0], ".label").left);
  });

  it("vertical: mirrors in right to left", async () => {
    const tabs = await marks("vertical", "rtl");
    const lefts = tabs.map((t) => box(t, ".count").left);
    expect(Math.abs(lefts[0] - lefts[1])).toBeLessThanOrEqual(0.5);
    expect(Math.abs(lefts[1] - lefts[2])).toBeLessThanOrEqual(0.5);
    expect(box(tabs[0], ".dot").left).toBeGreaterThan(box(tabs[0], ".label").left);
  });

  it("horizontal: the dot and the count follow the label", async () => {
    const tabs = await marks("horizontal", "ltr");
    const label = box(tabs[0], ".label");
    expect(box(tabs[0], ".dot").left).toBeGreaterThanOrEqual(label.right - 0.5);
    expect(box(tabs[0], ".count").left).toBeGreaterThanOrEqual(box(tabs[0], ".dot").right - 0.5);
  });

  it("an icon keeps the tab gap to its label, horizontal and vertical", async () => {
    for (const orientation of ["horizontal", "vertical"]) {
      const el = await mount(`<bk-tabs orientation="${orientation}" label="L"><bk-tabs-item value="a" icon="folder" count="3">Files</bk-tabs-item></bk-tabs>`);
      await settle();
      const [a] = all(el).tabs;
      const icon = a.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
      const label = box(a, ".label");
      const gap = (x: number) => expect(x, orientation).toBeCloseTo(8, 0);
      gap(label.left - icon.right);
      if (orientation === "horizontal") gap(box(a, ".count").left - label.right);
    }
  });

  it("vertical: labels of a dotted and an undotted tab start at one x; without dots the label keeps its place", async () => {
    const tabs = await marks("vertical", "ltr");
    expect(Math.abs(box(tabs[0], ".label").left - box(tabs[1], ".label").left)).toBeLessThanOrEqual(0.5);
    const el = await mount(`<bk-tabs orientation="vertical" label="L"><bk-tabs-item value="a">One</bk-tabs-item><bk-tabs-item value="b">Two</bk-tabs-item></bk-tabs>`);
    const [a] = all(el).tabs;
    expect(box(a, ".label").left - a.getBoundingClientRect().left).toBeCloseTo(12, 0);
    el.querySelector("bk-tabs-item")!.toggleAttribute("dot", true);
    await settle(); await el.updateComplete; await settle();
    expect(box(a, ".label").left - a.getBoundingClientRect().left).toBeGreaterThan(12);
  });
});

describe("bk-tabs in a panel of other tabs", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("the inner tabs keep their own look: the variables of a vertical or pills outer list do not reach them", async () => {
    for (const outer of [`orientation="vertical"`, `variant="pills"`]) {
      const host = document.createElement("div");
      host.innerHTML = `<bk-tabs ${outer} label="Outer"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-panel value="a">
        <bk-tabs size="sm" value="w" label="Inner"><bk-tabs-item value="w">Write</bk-tabs-item><bk-tabs-item value="p">Preview</bk-tabs-item>
        <bk-tabs-panel value="w">W</bk-tabs-panel><bk-tabs-panel value="p">P</bk-tabs-panel></bk-tabs></bk-tabs-panel></bk-tabs>`;
      document.body.append(host);
      await settle();
      const inner = host.querySelector<BkTabs>("bk-tabs bk-tabs")!;
      await items(inner);
      const write = all(inner).tabs[0];
      const item = write.shadowRoot!.querySelector(".item")!;
      const line = getComputedStyle(item, "::after");
      expect(parseFloat(line.height), outer).toBeGreaterThan(0);
      expect(parseFloat(line.height), outer).toBeLessThan(item.getBoundingClientRect().height);
      expect(line.display, outer).not.toBe("none");
      expect(getComputedStyle(item).display, outer).not.toBe("grid");
      host.remove();
    }
  });
});

describe("bk-tabs as a tab bar", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("without panels is as tall as its tabs in a flex column; with panels it fills the column", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<div class="col" style="display:flex;flex-direction:column;height:400px"><bk-tabs id="bar"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item></bk-tabs><div id="view" style="flex:1"></div></div>
      <div style="display:flex;flex-direction:column;height:400px"><bk-tabs id="full"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-panel value="a">Panel</bk-tabs-panel></bk-tabs></div>`;
    document.body.append(host);
    await settled(host);
    const bar = host.querySelector<HTMLElement>("#bar")!;
    expect(bar.matches(":state(bar)")).toBe(true);
    expect(bar.getBoundingClientRect().height).toBeLessThan(100);
    expect(host.querySelector("#view")!.getBoundingClientRect().height).toBeGreaterThan(300);
    const full = host.querySelector<HTMLElement>("#full")!;
    expect(full.matches(":state(bar)")).toBe(false);
    expect(full.getBoundingClientRect().height).toBe(400);
  });
});



describe("bk-tabs automatic orientation", () => {
  for (const dir of ["ltr", "rtl"]) {
    it(`follows its container width, ARIA and arrow keys without losing the selection (${dir})`, async () => {
      const el = await mount(basic(`orientation="auto" dir="${dir}" style="width:700px;--bk-tabs-vertical-min:calc(300px + 200px)"`));
      const list = () => el.shadowRoot!.querySelector('[role="tablist"]')!;
      const { tabs } = all(el);
      await expect.poll(() => list().getAttribute("aria-orientation")).toBe("vertical");
      tabs[0].focus();
      await key(el, tabs[0], "ArrowDown");
      expect(el.value).toBe("b");
      el.style.width = "400px";
      await settled();
      await expect.poll(() => list().getAttribute("aria-orientation")).toBe("horizontal");
      expect(el.value).toBe("b");
      expect(deepActiveElement()).toBe(tabs[1].shadowRoot!.querySelector('[role="tab"]'));
      await key(el, tabs[1], dir === "rtl" ? "ArrowLeft" : "ArrowRight");
      expect(el.value).toBe("d");
      const panel = all(el).panels[3].getBoundingClientRect();
      expect(panel.left).toBeCloseTo(el.getBoundingClientRect().left, 0);
      expect(panel.width).toBeCloseTo(el.getBoundingClientRect().width, 0);
      el.style.width = "700px";
      await settled();
      await expect.poll(() => list().getAttribute("aria-orientation")).toBe("vertical");
      expect(el.value).toBe("d");
      await key(el, tabs[3], "ArrowUp");
      expect(el.value).toBe("b");
      el.orientation = "horizontal";
      await settled();
      await expect.poll(() => list().getAttribute("aria-orientation")).toBe("horizontal");
    });
  }
});


it("auto orientation scrolls the selected tab into view when its vertical list becomes a narrow row", async () => {
  const el = await mount(`<bk-tabs orientation="auto" overflow="scroll" value="5" style="width:900px">
    ${Array.from({ length: 6 }, (_, i) => `<bk-tabs-item value="${i}">Project settings ${i}</bk-tabs-item><bk-tabs-panel value="${i}">Panel ${i}</bk-tabs-panel>`).join("")}
  </bk-tabs>`);
  await expect.poll(() => el.shadowRoot!.querySelector('[role="tablist"]')!.getAttribute("aria-orientation")).toBe("vertical");
  const last = all(el).tabs[5];
  el.style.width = "300px";
  await expect.poll(() => el.shadowRoot!.querySelector('[role="tablist"]')!.getAttribute("aria-orientation")).toBe("horizontal");
  await expect.poll(() => {
    const list = el.shadowRoot!.querySelector('[role="tablist"]')!.getBoundingClientRect();
    const tab = last.getBoundingClientRect();
    return tab.left >= list.left - 1 && tab.right <= list.right + 1;
  }).toBe(true);
  expect(el.value).toBe("5");
});
