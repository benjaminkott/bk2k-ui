import { afterEach, describe, expect, it, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-nav.js";
import "./bk-menu.js";
import "./bk-button.js";
import "./bk-status-dot.js";
import "./bk-logo.js";
import "./bk-avatar.js";
import type { BkNav } from "./bk-nav.js";
import type { BkNavGroup } from "./bk-nav-group.js";
import type { BkNavItem } from "./bk-nav-item.js";
import { settled } from "../test-utils.js";

const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkNav> {
  const host = document.createElement("div");
  host.style.width = "260px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const nav = host.querySelector("bk-nav")!;
  await nav.updateComplete;
  await settled(host);
  return nav;
}
const link = (item: Element) => item.shadowRoot!.querySelector("a")!;
const sample = `<bk-nav>
  <bk-nav-item href="#home" icon="home">Home</bk-nav-item>
  <bk-nav-item href="#inbox" icon="inbox" count="12" current>Inbox</bk-nav-item>
  <bk-nav-group label="Workspace"><bk-nav-item href="#members" icon="person">Members</bk-nav-item></bk-nav-group>
  <bk-nav-group label="Projects" icon="folder" collapsible>
    <bk-nav-item href="#alpha">Alpha</bk-nav-item><bk-nav-item href="#beta">Beta</bk-nav-item>
  </bk-nav-group>
</bk-nav>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-nav", () => {
  it("a label that does not fit shows its whole name in a tooltip; a label that fits has none", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a">Home</bk-nav-item><bk-nav-item href="#b">Keep the value or raise the salary above inflation</bk-nav-item></bk-nav>`);
    const [short, long] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    await vi.waitFor(() => expect(long.shadowRoot!.querySelector("bk-tooltip")).not.toBeNull());
    expect(long.shadowRoot!.querySelector("bk-tooltip")!.textContent!.trim()).toBe("Keep the value or raise the salary above inflation");
    // The tooltip repeats the name: it is no description.
    expect(link(long).ariaDescription).toBeNull();
    expect(link(long).getAttribute("aria-label")).toBe("Keep the value or raise the salary above inflation");
    expect(short.shadowRoot!.querySelector("bk-tooltip")).toBeNull();
    // Wider: the name fits, the tooltip leaves.
    nav.parentElement!.style.width = "900px";
    await vi.waitFor(() => expect(long.shadowRoot!.querySelector("bk-tooltip")).toBeNull());
  });

  it("a lead visual wider than an icon (an avatar) has the centre of the icons, expanded and in the rail", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" icon="home">Home</bk-nav-item>
      <bk-nav-item href="#b"><bk-avatar slot="start" size="sm" name="Alex Rivera" decorative></bk-avatar>Alex Rivera</bk-nav-item></bk-nav>`);
    const [iconItem, avatarItem] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    const centre = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
    const icon = () => iconItem.shadowRoot!.querySelector("bk-icon")!;
    const avatar = avatarItem.querySelector("bk-avatar")!;
    await vi.waitFor(() => expect(Math.abs(centre(avatar) - centre(icon()))).toBeLessThan(1));
    expect(avatar.getBoundingClientRect().width).toBeGreaterThan(icon().getBoundingClientRect().width);
    nav.collapsed = true;
    await settled(nav);
    await vi.waitFor(() => expect(Math.abs(centre(avatar) - centre(icon()))).toBeLessThan(1));
  });

  it("hint: a tooltip on keyboard focus and the accessible description; in the rail it follows the label", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" icon="home" hint="Text to image">Create</bk-nav-item><bk-nav-item href="#b" icon="inbox">Inbox</bk-nav-item></bk-nav>`);
    const [item] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    const tip = item.shadowRoot!.querySelector("bk-tooltip")!;
    expect(tip.getAttribute("content")).toBe("Text to image");
    await vi.waitFor(() => expect(link(item).ariaDescription).toBe("Text to image"));
    expect(link(item).hasAttribute("aria-label")).toBe(false);
    link(item).focus();
    await vi.waitFor(() => expect(tip.open).toBe(true));
    link(item).blur();
    // The rail: the tooltip shows the label and the hint; the name is the label, the description the hint.
    nav.collapsed = true;
    await nav.updateComplete;
    await item.updateComplete;
    const railTip = item.shadowRoot!.querySelector("bk-tooltip")!;
    await railTip.updateComplete;
    expect(railTip.querySelector("[slot=content]")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Create Text to image");
    expect(railTip.querySelector("[part=hint]")!.textContent).toBe("Text to image");
    expect(link(item).getAttribute("aria-label")).toBe("Create");
    await vi.waitFor(() => expect(link(item).ariaDescription).toBe("Text to image"));
  });

  it("the label in the rail is the text of the item, not the marker comments of a template library", async () => {
    // Lit renders `<bk-nav-item>${label}</bk-nav-item>` with comments around the text: `<!--?lit$123$-->`.
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" icon="home"><!--?lit$126388358$-->MCP<!----></bk-nav-item><bk-nav-item href="#b" icon="inbox">Inbox</bk-nav-item></bk-nav>`);
    const [item] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    nav.collapsed = true;
    await nav.updateComplete;
    await item.updateComplete;
    const railTip = item.shadowRoot!.querySelector("bk-tooltip")!;
    await railTip.updateComplete;
    expect(railTip.querySelector("[slot=content]")!.textContent!.trim()).toBe("MCP");
    expect(link(item).getAttribute("aria-label")).toBe("MCP");
  });

  it("a link with target=_blank shows the external icon and says that it opens a new tab, also in the rail", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="https://example.com" target="_blank" icon="home">Docs</bk-nav-item><bk-nav-item href="#b" icon="inbox">Inbox</bk-nav-item></bk-nav>`);
    const [ext, plain] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    const icon = ext.shadowRoot!.querySelector<HTMLElement>("[part=new-tab]")!;
    expect(icon.getAttribute("name")).toBe("external");
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(link(ext).textContent!.replace(/\s+/g, " ").trim()).toBe("(opens in a new tab)");
    expect(link(ext).rel).toBe("noopener noreferrer");
    expect(plain.shadowRoot!.querySelector("[part=new-tab]")).toBeNull();
    nav.collapsed = true;
    await nav.updateComplete;
    await ext.updateComplete;
    expect(link(ext).getAttribute("aria-label")).toBe("Docs (opens in a new tab)");
    expect(ext.shadowRoot!.querySelector<HTMLElement>("[part=new-tab]")!.hidden).toBe(true);
  });

  it("a divider is decoration: hidden from the list, a line across or upright", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a">A</bk-nav-item><bk-nav-divider></bk-nav-divider><bk-nav-item href="#b">B</bk-nav-item></bk-nav>`);
    const divider = nav.querySelector("bk-nav-divider")! as HTMLElement & { horizontal: boolean; updateComplete: Promise<unknown> };
    expect([internals(divider).role, internals(divider).ariaHidden]).toEqual(["none", "true"]);
    // The host keeps only the attributes of the app: the nav sets a state, not an attribute.
    expect(divider.getAttributeNames()).toEqual([]);
    let box = divider.getBoundingClientRect();
    expect(box.width).toBeGreaterThan(box.height);
    expect(box.height).toBeGreaterThan(0);
    nav.orientation = "horizontal";
    await nav.updateComplete;
    await divider.updateComplete;
    expect(divider.horizontal).toBe(true);
    expect(divider.matches(":state(horizontal)")).toBe(true);
    expect(divider.getAttributeNames()).toEqual([]);
    box = divider.getBoundingClientRect();
    expect(box.height).toBeGreaterThan(box.width);
    expect(box.width).toBeGreaterThan(0);
  });

  it("renders a named nav landmark with a list of real links", async () => {
    const nav = await mount(sample);
    const el = nav.shadowRoot!.querySelector("nav")!;
    expect(el.getAttribute("aria-label")).toBe("Main navigation");
    expect(el.querySelector("[role=list]")).not.toBeNull();
    const items = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    expect(items.every((i) => i.shadowRoot!.querySelector('[role="listitem"]')?.contains(link(i)))).toBe(true);
    expect(items.every((i) => internals(i).role === null)).toBe(true);
    const groups = [...nav.querySelectorAll<BkNavGroup>("bk-nav-group")];
    expect(groups.every((g) => internals(g).role === "listitem")).toBe(true);
    // The host keeps only the attributes of the app.
    expect(items.every((i) => !i.hasAttribute("role"))).toBe(true);
    expect(link(items[0]).getAttribute("href")).toBe("#home");
    nav.label = "Docs";
    await nav.updateComplete;
    expect(el.getAttribute("aria-label")).toBe("Docs");
  });

  it("marks the current item with aria-current=page", async () => {
    const nav = await mount(sample);
    const [home, inbox] = nav.querySelectorAll<BkNavItem>("bk-nav-item");
    expect(link(inbox).getAttribute("aria-current")).toBe("page");
    expect(link(home).hasAttribute("aria-current")).toBe(false);
    home.current = true;
    inbox.current = false;
    await home.updateComplete;
    await inbox.updateComplete;
    expect(link(home).getAttribute("aria-current")).toBe("page");
    expect(link(inbox).hasAttribute("aria-current")).toBe(false);
  });

  it("disabled items are not links in the tab order", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#x" disabled>X</bk-nav-item></bk-nav>`);
    const a = link(nav.querySelector("bk-nav-item")!);
    expect(a.hasAttribute("href")).toBe(false);
    expect(a.getAttribute("aria-disabled")).toBe("true");
    expect(a.getAttribute("role")).toBe("link");
  });

  it("collapsible groups are disclosures, closed unless open is set", async () => {
    const nav = await mount(sample);
    const group = nav.querySelector<BkNavGroup>("bk-nav-group[collapsible]")!;
    const button = group.shadowRoot!.querySelector("button")!;
    const items = group.shadowRoot!.querySelector<HTMLElement>(".items")!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(items.hidden).toBe(true);
    let toggles = 0;
    let event: ToggleEvent | undefined;
    group.addEventListener("toggle", (e) => { toggles++; event = e as ToggleEvent; });
    let bubbled = 0;
    nav.addEventListener("toggle", () => bubbled++);
    button.click();
    await group.updateComplete;
    expect(group.open).toBe(true);
    expect(event).toBeInstanceOf(ToggleEvent);
    expect([event!.oldState, event!.newState]).toEqual(["closed", "open"]);
    expect(bubbled).toBe(0);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(items.hidden).toBe(false);
    expect(items.getAttribute("aria-labelledby")).toBeTruthy();
    expect(toggles).toBe(1);
    const plain = nav.querySelector<BkNavGroup>("bk-nav-group:not([collapsible])")!;
    expect(plain.shadowRoot!.querySelector("button")).toBeNull();
    expect(plain.shadowRoot!.querySelector<HTMLElement>(".items")!.hidden).toBe(false);
  });

  it("persist-key keeps a group's open state", async () => {
    localStorage.removeItem("bk:nav-group:g1");
    const markup = () => `<bk-nav><bk-nav-item href="#a" icon="home">A</bk-nav-item>
      <bk-nav-group label="G" collapsible persist-key="g1"><bk-nav-item href="#b">B</bk-nav-item></bk-nav-group></bk-nav>`;
    const nav = await mount(markup());
    const group = nav.querySelector<BkNavGroup>("bk-nav-group")!;
    expect(Math.round(link(nav.querySelector("bk-nav-item")!).getBoundingClientRect().height)).toBe(32);
    group.shadowRoot!.querySelector("button")!.click();
    await group.updateComplete;
    expect(localStorage.getItem("bk:nav-group:g1")).toBe("true");
    document.body.innerHTML = "";
    const again = await mount(markup());
    expect(again.querySelector<BkNavGroup>("bk-nav-group")!.open).toBe(true);
    localStorage.removeItem("bk:nav-group:g1");
  });

  it("total is a quiet number in the locale format; the rail shows no dot for it, and the name keeps it", async () => {
    const nav = await mount(`<bk-nav label="Library"><bk-nav-item href="#all" icon="home" total="1284">All entries</bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    await item.updateComplete;
    const total = item.shadowRoot!.querySelector<HTMLElement>("[part=total]")!;
    expect(total.textContent).toBe("1,284");
    expect(getComputedStyle(total).fontVariantNumeric).toBe("tabular-nums");
    expect(item.shadowRoot!.querySelector("[part=count]")).toBeNull();
    nav.collapsed = true;
    await nav.updateComplete;
    await item.updateComplete;
    expect(item.shadowRoot!.querySelector(".dot")).toBeNull();
    expect(link(item).getAttribute("aria-label")).toBe("All entries 1,284");
  });

  it("rail-count: the rail shows the number, not a dot", async () => {
    const nav = await mount(sample);
    const inbox = nav.querySelectorAll<BkNavItem>("bk-nav-item")[1];
    inbox.railCount = true;
    nav.collapsed = true;
    await nav.updateComplete;
    await inbox.updateComplete;
    expect(inbox.shadowRoot!.querySelector(".dot")).toBeNull();
    const count = inbox.shadowRoot!.querySelector(".rail-count")!;
    expect(count.textContent).toBe("12");
    expect(count.getAttribute("aria-hidden")).toBe("true");
    expect(link(inbox).getAttribute("aria-label")).toBe("Inbox 12");
    const colour = getComputedStyle(count).backgroundColor;
    inbox.current = true;
    await inbox.updateComplete;
    expect(getComputedStyle(inbox.shadowRoot!.querySelector(".rail-count")!).backgroundColor).toBe(colour);
  });

  it("--bk-nav-rail-item-width sets the width of an item in the rail", async () => {
    const nav = await mount(sample);
    nav.collapsed = true;
    await nav.updateComplete;
    const inbox = nav.querySelectorAll<BkNavItem>("bk-nav-item")[1];
    await inbox.updateComplete;
    expect(link(inbox).getBoundingClientRect().width).toBeCloseTo(link(inbox).getBoundingClientRect().height, 0);
    nav.style.setProperty("--bk-nav-rail-item-width", "44px");
    expect(link(inbox).getBoundingClientRect().width).toBeCloseTo(44, 0);
  });

  it("collapsed rail: icons only, label as tooltip, count as dot, accessible name kept", async () => {
    const nav = await mount(sample);
    nav.collapsed = true;
    await nav.updateComplete;
    const inbox = nav.querySelectorAll<BkNavItem>("bk-nav-item")[1];
    await inbox.updateComplete;
    expect(inbox.collapsed).toBe(true);
    // The look is a custom state, not an attribute: the server HTML and a hydration see only the attributes of the app.
    expect([inbox.matches(":state(collapsed)"), inbox.hasAttribute("collapsed")]).toEqual([true, false]);
    expect([nav.matches(":state(collapsed)"), nav.hasAttribute("collapsed")]).toEqual([true, false]);
    const tooltip = inbox.shadowRoot!.querySelector("bk-tooltip")!;
    expect(tooltip).not.toBeNull();
    expect(tooltip.querySelector("[slot=content]")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Inbox 12");
    // The label in the tooltip repeats the name: it is no description.
    expect(link(inbox).ariaDescription).toBeNull();
    expect(link(inbox).getAttribute("aria-label")).toBe("Inbox 12");
    expect(inbox.shadowRoot!.querySelector(".dot")).not.toBeNull();
    // section group: heading hidden, divider instead
    const section = nav.querySelector<BkNavGroup>("bk-nav-group:not([icon])")!;
    await section.updateComplete;
    expect(getComputedStyle(section.shadowRoot!.querySelector(".heading")!).display).toBe("none");
    // keyboard focus shows the tooltip
    link(nav.querySelector("bk-nav-item")!).focus();
    await userEvent.keyboard("{Tab}");
    await tooltip.updateComplete;
    expect(tooltip.open).toBe(true);
    nav.collapsed = false;
    await nav.updateComplete;
    await inbox.updateComplete;
    expect(inbox.shadowRoot!.querySelector("bk-tooltip")).toBeNull();
    expect(link(inbox).hasAttribute("aria-label")).toBe(false);
  });

  it("an icon group in the rail opens a flyout on keyboard focus; Esc closes it and returns focus", async () => {
    const nav = await mount(`<button id="before">before</button>${sample}`);
    nav.collapsed = true;
    await nav.updateComplete;
    const group = nav.querySelector<BkNavGroup>("bk-nav-group[icon]")!;
    await group.updateComplete;
    const items = [...group.querySelectorAll<BkNavItem>("bk-nav-item")];
    expect(items.every((i) => !i.collapsed)).toBe(true); // full labels in the flyout
    const button = group.shadowRoot!.querySelector<HTMLButtonElement>(".rail-button")!;
    const flyout = group.shadowRoot!.querySelector<HTMLElement>(".flyout")!;
    expect(button.getAttribute("aria-label")).toBe("Projects");
    expect(flyout.matches(":popover-open")).toBe(false);
    // Tab into the rail button from the last item before it
    link(nav.querySelector<BkNavItem>("bk-nav-group:not([icon]) bk-nav-item")!).focus();
    await userEvent.keyboard("{Tab}");
    await group.updateComplete;
    expect(deepActiveElement()).toBe(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(flyout.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Tab}");
    await group.updateComplete;
    expect(deepActiveElement()).toBe(link(items[0]));
    expect(flyout.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await group.updateComplete;
    expect(flyout.matches(":popover-open")).toBe(false);
    expect(deepActiveElement()).toBe(button);
  });

  it("the flyout opens after hover intent and closes after the pointer leaves", async () => {
    const nav = await mount(sample);
    nav.collapsed = true;
    await nav.updateComplete;
    const group = nav.querySelector<BkNavGroup>("bk-nav-group[icon]")!;
    await group.updateComplete;
    const button = group.shadowRoot!.querySelector<HTMLButtonElement>(".rail-button")!;
    const flyout = group.shadowRoot!.querySelector<HTMLElement>(".flyout")!;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      // The fake clock also moves while a userEvent command runs: check before the delay at once.
      await userEvent.hover(button);
      expect(flyout.matches(":popover-open")).toBe(false);
      await vi.advanceTimersByTimeAsync(250);
      await group.updateComplete;
      expect(flyout.matches(":popover-open")).toBe(true);
      await userEvent.hover(link(nav.querySelector("bk-nav-item")!));
      await vi.advanceTimersByTimeAsync(200);
      await group.updateComplete;
      expect(flyout.matches(":popover-open")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("variant sets the mark of the current item in a horizontal nav: a bar, a fill or only the colour", async () => {
    // The pointer of an earlier test can rest where the first item now lies. Chromium updates the hover after a layout
    // change on a timer of its own, so a read can see the hover colour (or a dropdown that hover opened). Move the
    // pointer off the nav first. Colour transitions run for 0s from the start, and each read waits for all of them.
    const away = document.createElement("div");
    away.style.cssText = "position:fixed;inset-block-end:0;inset-inline-end:0;width:8px;height:8px";
    document.body.append(away);
    await userEvent.hover(away);
    const nav = await mount(`<bk-nav orientation="horizontal" label="Project" style="--bk-duration-fast:0s;--bk-duration:0s">
      <bk-nav-item href="#o" current>Overview</bk-nav-item>
      <bk-nav-group label="Insights"><bk-nav-item href="#a" current>Activity</bk-nav-item></bk-nav-group>
    </bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    const group = nav.querySelector<BkNavGroup>("bk-nav-group")!;
    const clear = (c: string) => c === "rgba(0, 0, 0, 0)" || /\/ 0\)$/.test(c);
    const mark = async () => {
      await settled(nav.parentElement!);
      await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
      const a = getComputedStyle(link(item)), bar = getComputedStyle(link(item), "::before");
      const button = group.shadowRoot!.querySelector(".drop-button")!;
      return { bg: a.backgroundColor, fg: a.color, bar: bar.display, groupBg: getComputedStyle(button).backgroundColor, groupBar: getComputedStyle(button, "::after").display };
    };
    expect(nav.variant).toBe("underline");
    const underline = await mark();
    expect(underline).toMatchObject({ bar: "block", groupBar: "block" });
    expect(clear(underline.bg) && clear(underline.groupBg)).toBe(true);
    for (const variant of ["pills", "solid"] as const) {
      nav.variant = variant;
      await nav.updateComplete;
      const m = await mark();
      expect(m.bar).toBe("none");
      expect(m.groupBar).toBe("none");
      expect(clear(m.bg)).toBe(false);
      expect(m.groupBg).toBe(m.bg);
    }
    nav.variant = "text";
    await nav.updateComplete;
    const text = await mark();
    expect(text).toMatchObject({ bar: "none", groupBar: "none" });
    expect(clear(text.bg)).toBe(true);
    expect(text.fg).not.toBe(underline.fg);
  });

  it("horizontal: tab-row items, groups are disclosure dropdowns (click, Esc, outside press, link click)", async () => {
    const nav = await mount(`<bk-nav orientation="horizontal" label="Project">
      <bk-nav-item href="#o" current>Overview</bk-nav-item>
      <bk-nav-group label="Insights"><bk-nav-item href="#a">Activity</bk-nav-item><bk-nav-item href="#c">Contributors</bk-nav-item></bk-nav-group>
    </bk-nav>`);
    const [overview, activity] = nav.querySelectorAll<BkNavItem>("bk-nav-item");
    expect(overview.horizontal).toBe(true);
    expect(activity.horizontal).toBe(false); // full item look inside the dropdown
    expect([overview.matches(":state(horizontal)"), overview.hasAttribute("horizontal"), activity.matches(":state(horizontal)")]).toEqual([true, false, false]);
    const group = nav.querySelector<BkNavGroup>("bk-nav-group")!;
    await group.updateComplete;
    expect([group.matches(":state(horizontal)"), group.hasAttribute("horizontal")]).toEqual([true, false]);
    const button = group.shadowRoot!.querySelector<HTMLButtonElement>(".drop-button")!;
    const panel = group.shadowRoot!.querySelector<HTMLElement>(".flyout")!;
    expect(button.textContent!.trim()).toBe("Insights");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(panel.getAttribute("aria-labelledby")).toBe(button.id);
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await group.updateComplete;
    expect(panel.matches(":popover-open")).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    await group.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    expect(deepActiveElement()).toBe(button);
    button.click();
    await group.updateComplete;
    expect(panel.matches(":popover-open")).toBe(true);
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await group.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    button.click();
    await group.updateComplete;
    link(activity).click();
    await group.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    // the button shows the current state of its items
    activity.current = true;
    await settle();
    await group.updateComplete;
    expect(button.classList.contains("current")).toBe(true);
  });

  it("drawer forces the vertical look", async () => {
    const nav = await mount(`<bk-nav orientation="horizontal"><bk-nav-item href="#o">O</bk-nav-item><bk-nav-group label="G"><bk-nav-item href="#a">A</bk-nav-item></bk-nav-group></bk-nav>`);
    nav.drawer = true;
    await nav.updateComplete;
    await nav.querySelector<BkNavGroup>("bk-nav-group")!.updateComplete;
    expect(nav.horizontal).toBe(false);
    expect(nav.querySelector<BkNavItem>("bk-nav-item")!.horizontal).toBe(false);
    expect(nav.querySelector<BkNavGroup>("bk-nav-group")!.shadowRoot!.querySelector(".drop-button")).toBeNull();
  });
});

describe("bk-nav items without an icon", () => {
  const bare = `<bk-nav label="Bare">
    <bk-nav-item href="#home" icon="home">Home</bk-nav-item>
    <bk-nav-item href="#design" count="3">design system</bk-nav-item>
    <bk-nav-item href="#istanbul" lang="tr">istanbul</bk-nav-item>
    <bk-nav-group label="Projects" icon="folder"><bk-nav-item href="#alpha">Alpha</bk-nav-item></bk-nav-group>
  </bk-nav>`;

  it("the rail shows the first letter of the label; the expanded nav does not; the name stays the whole label", async () => {
    const nav = await mount(bare);
    const [home, design, istanbul] = nav.querySelectorAll<BkNavItem>("bk-nav-item");
    const initial = (item: BkNavItem) => item.shadowRoot!.querySelector<HTMLElement>(".initial");
    expect(initial(design)).toBeNull();
    nav.collapsed = true;
    await nav.updateComplete;
    await settled(nav);
    expect(initial(home)).toBeNull();
    expect(initial(design)!.textContent).toBe("D");
    expect(initial(design)!.getAttribute("aria-hidden")).toBe("true");
    // Upper case in the locale of the element: a Turkish "i" has a dot as a capital.
    expect(initial(istanbul)!.textContent).toBe("İ");
    // The letter takes the box and the colour of an icon, on whole pixels.
    const box = initial(design)!.getBoundingClientRect();
    expect(box.width).toBe(16);
    expect(box.height).toBe(16);
    expect(Number.isInteger(box.left) && Number.isInteger(box.top)).toBe(true);
    const icon = design.shadowRoot!.querySelector(".icon")!;
    expect(getComputedStyle(initial(design)!).color).toBe(getComputedStyle(icon).color);
    // The rail button keeps its size, the tooltip and the accessible name keep the whole label.
    expect(link(design).getBoundingClientRect().width).toBe(link(home).getBoundingClientRect().width);
    expect(design.shadowRoot!.querySelector("bk-tooltip [slot=content]")!.textContent!.replace(/\s+/g, " ").trim()).toBe("design system 3");
    expect(link(design).getAttribute("aria-label")).toBe("design system 3");
    expect(design.shadowRoot!.querySelector(".dot")).not.toBeNull();
    // An item in the flyout of a group with an icon keeps its label.
    expect(initial(nav.querySelector<BkNavItem>('bk-nav-item[href="#alpha"]')!)).toBeNull();
    nav.collapsed = false;
    await nav.updateComplete;
    await settled(nav);
    expect(initial(design)).toBeNull();
    expect(link(design).hasAttribute("aria-label")).toBe(false);
  });

  it("a nav that can collapse warns once about items without an icon; a nav that cannot collapse does not", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const nav = await mount(bare);
      await new Promise((r) => setTimeout(r, 150));
      expect(warn).not.toHaveBeenCalled();
      nav.collapsed = true;
      await new Promise((r) => setTimeout(r, 150));
      nav.collapsed = false;
      await new Promise((r) => setTimeout(r, 50));
      nav.collapsed = true;
      nav.append(document.createElement("bk-nav-item"));
      await new Promise((r) => setTimeout(r, 150));
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toBe("<bk-nav>: 2 items have no icon; in the rail they show the first letter of their label. Give each item an icon.");
    } finally {
      warn.mockRestore();
    }
  });
});

describe("bk-nav landmark names", () => {
  it("warns when two navs have the same name, not when the names differ", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await mount(`<bk-nav label="Docs"></bk-nav><bk-nav label="Account"></bk-nav>`);
      await new Promise((r) => setTimeout(r, 150));
      expect(warn).not.toHaveBeenCalled();
      await mount(`<bk-nav label="Shop"></bk-nav><bk-nav label="Shop"></bk-nav>`);
      await new Promise((r) => setTimeout(r, 150));
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain(`"Shop"`);
    } finally {
      warn.mockRestore();
    }
  });
});

describe("bk-nav: a menu in the actions of a row", () => {
  const menu = `<bk-menu slot="actions"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More"></bk-button>
    <bk-menu-item>Rename</bk-menu-item><bk-menu-item>Remove</bk-menu-item></bk-menu>`;
  for (const [name, markup] of [
    ["an item", `<bk-nav><bk-nav-item class="row" href="#a">A${menu}</bk-nav-item></bk-nav>`],
    ["a group", `<bk-nav><bk-nav-group class="row" label="A" collapsible>${menu}<bk-nav-item href="#b">B</bk-nav-item></bk-nav-group></bk-nav>`],
  ]) {
    it(`stays open when the pointer leaves ${name}, and the actions go away after it closes`, async () => {
      const nav = await mount(markup);
      const el = nav.querySelector("bk-menu")!, item = nav.querySelector("bk-menu-item")!, trigger = nav.querySelector("bk-button")!;
      await userEvent.hover(nav.querySelector(".row")!, { timeout: 2000 });
      await userEvent.click(trigger, { timeout: 2000 });
      await vi.waitFor(() => expect(item.checkVisibility()).toBe(true));
      await commands.parkPointer();
      (deepActiveElement() as HTMLElement | null)?.blur();
      await new Promise((r) => setTimeout(r, 100));
      expect(el.open).toBe(true);
      expect(item.checkVisibility()).toBe(true);
      el.hide();
      await vi.waitFor(() => expect(el.open).toBe(false));
      (deepActiveElement() as HTMLElement | null)?.blur();
      await vi.waitFor(() => expect(trigger.checkVisibility()).toBe(false));
    });
  }
});

describe("bk-nav nested groups", () => {
  const tree = `<bk-nav>
    <bk-nav-group label="Sessions" icon="home" href="#sessions" collapsible open count="2">
      <bk-nav-group label="Work" icon="folder" href="#work" collapsible>
        <span slot="end" class="mark">!</span>
        <button slot="actions" class="rename">Rename</button>
        <bk-nav-item href="#s1">Session one</bk-nav-item>
      </bk-nav-group>
      <bk-nav-item href="#s2">Loose session<button slot="actions" class="pin">Pin</button></bk-nav-item>
    </bk-nav-group>
  </bk-nav>`;
  const heading = (g: Element) => g.shadowRoot!.querySelector<HTMLElement>("[part=heading]")!;

  it("a group with href has a link heading and a separate chevron that opens and closes it", async () => {
    const nav = await mount(tree);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const a = heading(work);
    expect(a.localName).toBe("a");
    expect(a.getAttribute("href")).toBe("#work");
    expect(a.hasAttribute("aria-expanded")).toBe(false);
    const toggle = work.shadowRoot!.querySelector<HTMLButtonElement>("[part=toggle]")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Work items");
    const toggled = vi.fn();
    work.addEventListener("toggle", toggled);
    toggle.click();
    await work.updateComplete;
    expect(work.open).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggled).toHaveBeenCalledOnce();
    work.current = true;
    await work.updateComplete;
    expect(heading(work).getAttribute("aria-current")).toBe("page");
  });

  it("a nested group is indented one level deeper than its parent's items", async () => {
    const nav = await mount(tree);
    const sessions = nav.querySelector<BkNavGroup>('bk-nav-group[label="Sessions"]')!;
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    work.open = true;
    await work.updateComplete;
    expect(work.nested).toBe(true);
    expect(sessions.nested).toBe(false);
    // Where a row's content starts: a group card's padding comes off its indent, so compare positions.
    const start = (el: Element) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingInlineStart);
    const loose = nav.querySelector('bk-nav-item[href="#s2"]')!.shadowRoot!.querySelector(".link")!;
    const inner = nav.querySelector('bk-nav-item[href="#s1"]')!.shadowRoot!.querySelector(".link")!;
    expect(Math.abs(start(heading(work)) - start(loose))).toBeLessThan(1);
    expect(start(inner)).toBeGreaterThan(start(loose));
    expect(start(loose)).toBeGreaterThan(start(heading(sessions)));
    // A nested group adds no section gap.
    expect(getComputedStyle(work).marginBlockStart).toBe("0px");
  });

  it("a nested collapsible group without href lines up with a linked sibling group", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Sessions" icon="monitor-heart">
      <bk-nav-group label="Work" href="#work" collapsible open><bk-nav-item href="#s1">One</bk-nav-item></bk-nav-group>
      <bk-nav-group label="Not in a group" collapsible open><bk-nav-item href="#s2">Two</bk-nav-item></bk-nav-group>
    </bk-nav-group></bk-nav>`);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const loose = nav.querySelector<BkNavGroup>('bk-nav-group[label="Not in a group"]')!;
    const x = (g: BkNavGroup, sel: string) => g.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    // The chevron leads, in the same column; the names start at the same place.
    expect(Math.abs(x(loose, ".heading .chevron").left - x(work, ".toggle .chevron").left)).toBeLessThan(1);
    expect(Math.abs(x(loose, ".text").left - x(work, ".text").left)).toBeLessThan(1);
    // The heading is a disclosure button with the look of a nav item, and the items sit equally deep.
    const button = loose.shadowRoot!.querySelector("[part=heading]")!;
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(getComputedStyle(button).fontSize).toBe(getComputedStyle(work.shadowRoot!.querySelector("[part=heading]")!).fontSize);
    const item = (href: string) => nav.querySelector(`bk-nav-item[href="${href}"]`)!.shadowRoot!.querySelector(".link")!.getBoundingClientRect().left;
    expect(item("#s2")).toBe(item("#s1"));
    expect(getComputedStyle(loose).marginBlockStart).toBe("0px");
  });

  it("items of a group whose chevron leads stand under its name; a sub-group is a row of them", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Sessions" icon="monitor-heart">
      <bk-nav-group label="Work" collapsible open>
        <bk-nav-item href="#s1" icon="home">One</bk-nav-item>
        <bk-nav-item href="#s2"><bk-status-dot slot="start" label="Done"></bk-status-dot>Two</bk-nav-item>
        <bk-nav-group label="Sub" collapsible open><bk-nav-item href="#s3">Three</bk-nav-item></bk-nav-group>
      </bk-nav-group>
    </bk-nav-group></bk-nav>`);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const sub = nav.querySelector<BkNavGroup>('bk-nav-group[label="Sub"]')!;
    await sub.updateComplete;
    const box = (root: Element, sel: string) => root.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    const one = nav.querySelector('bk-nav-item[href="#s1"]')!;
    // An item's icon stands under the group's name, its name one column further in.
    expect(Math.abs(box(one, ".icon").left - box(work, ".text").left)).toBeLessThan(1);
    expect(box(one, ".label").left).toBeGreaterThan(box(work, ".text").left);
    // A small mark takes the whole icon column: names line up whatever the mark.
    const two = nav.querySelector('bk-nav-item[href="#s2"]')!;
    expect(Math.abs(box(two, ".label").left - box(one, ".label").left)).toBeLessThan(1);
    expect(getComputedStyle(work.shadowRoot!.querySelector(".tree")!, "::before").content).toBe("none");
    // The sub-group is a row among the items: its chevron in their icon column.
    expect(Math.abs(box(sub, ".heading .chevron").left - box(one, ".icon").left)).toBeLessThan(1);
  });

  it("a group of a tree is a plain menu group: no surface, its items under the first letter of its name", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Sessions" icon="monitor-heart">
      <bk-nav-group label="Work" collapsible open>
        <bk-nav-item href="#s1">One</bk-nav-item>
      </bk-nav-group>
    </bk-nav-group></bk-nav>`);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    await work.updateComplete;
    const group = getComputedStyle(work);
    expect(group.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(group.boxShadow).toBe("none");
    expect(group.paddingInlineStart).toBe("0px");
    expect(group.marginInlineStart).toBe("0px");
    const row = nav.querySelector('bk-nav-item[href="#s1"]')!;
    // Its name is stronger than its items, and the text of an item starts under the first letter of the name.
    expect(Number(getComputedStyle(heading(work)).fontWeight)).toBeGreaterThan(Number(getComputedStyle(row.shadowRoot!.querySelector(".link")!).fontWeight));
    const nameStart = work.shadowRoot!.querySelector(".heading .text")!.getBoundingClientRect().left;
    const itemStart = row.shadowRoot!.querySelector(".label")!.getBoundingClientRect().left;
    expect(Math.abs(itemStart - nameStart)).toBeLessThan(1);
  });

  it("the tokens give a group of a tree the card back; a group inside it stays a plain row", async () => {
    const nav = await mount(`<bk-nav style="--bk-nav-group-bg: var(--bk-surface); --bk-nav-group-shadow: var(--bk-layer-raised-shadow); --bk-nav-group-padding: var(--bk-row-spacing); --bk-nav-group-spacing: var(--bk-space-2)"><bk-nav-group label="Sessions" icon="monitor-heart">
      <bk-nav-group label="Work" collapsible open>
        <bk-nav-item href="#s1">One</bk-nav-item>
        <bk-nav-group label="Sub" collapsible open><bk-nav-item href="#s2">Two</bk-nav-item></bk-nav-group>
      </bk-nav-group>
    </bk-nav-group></bk-nav>`);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const sub = nav.querySelector<BkNavGroup>('bk-nav-group[label="Sub"]')!;
    await sub.updateComplete;
    const card = getComputedStyle(work);
    expect(card.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(parseFloat(card.paddingInlineStart)).toBeGreaterThan(0);
    expect(parseFloat(card.marginBlockEnd)).toBeGreaterThan(0);
    // The padding comes off the indent: the text of an item still starts under the first letter of the name.
    const nameStart = work.shadowRoot!.querySelector(".heading .text")!.getBoundingClientRect().left;
    const itemStart = nav.querySelector('bk-nav-item[href="#s1"]')!.shadowRoot!.querySelector(".label")!.getBoundingClientRect().left;
    expect(Math.abs(itemStart - nameStart)).toBeLessThan(1);
    const plain = getComputedStyle(sub);
    expect(plain.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(plain.paddingInlineStart).toBe("0px");
  });

  it("shows end content and a count on the heading", async () => {
    const nav = await mount(tree);
    const sessions = nav.querySelector<BkNavGroup>('bk-nav-group[label="Sessions"]')!;
    expect(sessions.shadowRoot!.querySelector("[part=count]")!.textContent).toBe("2");
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const end = work.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="end"]')!;
    expect(end.assignedElements()[0].className).toBe("mark");
  });

  it("actions show on focus in the row and take the place of the end content", async () => {
    const nav = await mount(tree);
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    const actions = work.shadowRoot!.querySelector<HTMLElement>(".actions")!;
    const end = work.shadowRoot!.querySelector<HTMLElement>(".end")!;
    expect(getComputedStyle(actions).display).toBe("none");
    heading(work).focus();
    expect(getComputedStyle(actions).display).toBe("flex");
    expect(getComputedStyle(end).display).toBe("none");
    // Tab from the heading reaches the action button.
    await userEvent.tab();
    expect(deepActiveElement()).toBe(work.querySelector(".rename"));

    const item = nav.querySelector<BkNavItem>('bk-nav-item[href="#s2"]')!;
    const itemActions = item.shadowRoot!.querySelector<HTMLElement>(".actions")!;
    expect(getComputedStyle(itemActions).display).toBe("none");
    link(item).focus();
    expect(getComputedStyle(itemActions).display).toBe("flex");
  });

  it("in the rail the outer group is one button with a dot for its count; its flyout holds the whole tree", async () => {
    const nav = await mount(tree);
    nav.collapsed = true;
    await nav.updateComplete;
    const sessions = nav.querySelector<BkNavGroup>('bk-nav-group[label="Sessions"]')!;
    const work = nav.querySelector<BkNavGroup>('bk-nav-group[label="Work"]')!;
    await sessions.updateComplete;
    await work.updateComplete;
    expect(sessions.collapsed).toBe(true);
    expect(work.collapsed).toBe(false);
    expect(nav.querySelector<BkNavItem>('bk-nav-item[href="#s1"]')!.collapsed).toBe(false);
    const button = sessions.shadowRoot!.querySelector<HTMLButtonElement>(".rail-button")!;
    expect(button.getAttribute("aria-label")).toBe("Sessions 2");
    expect(button.querySelector(".dot")).not.toBeNull();
    button.click();
    await sessions.updateComplete;
    const flyout = sessions.shadowRoot!.querySelector<HTMLElement>(".flyout")!;
    expect(flyout.matches(":popover-open")).toBe(true);
    expect(flyout.querySelector(".flyout-title a")!.getAttribute("href")).toBe("#sessions");
    expect(heading(work).localName).toBe("a");
    expect(work.getBoundingClientRect().width).toBeGreaterThan(0);
  });
});

describe("bk-nav-item description", () => {
  it("shows a second line; the label alone names the item", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" icon="home" description="Fix the flaky page tree tests">Lena</bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    const second = item.shadowRoot!.querySelector(".description")!;
    expect(second.textContent!.trim()).toBe("Fix the flaky page tree tests");
    const label = item.shadowRoot!.querySelector(".label")!.getBoundingClientRect();
    expect(second.getBoundingClientRect().top).toBeGreaterThanOrEqual(label.bottom - 1);
    nav.collapsed = true;
    await nav.updateComplete;
    await item.updateComplete;
    expect(link(item).getAttribute("aria-label")).toBe("Lena");
    expect(item.shadowRoot!.querySelector(".description")).toBeNull();
  });
});

describe("bk-nav-item lead on two lines", () => {
  it("centres an icon and a small dot on the label's line, not on the top edge", async () => {
    const nav = await mount(`<bk-nav>
      <bk-nav-item href="#a" icon="home" description="Working">Data migration</bk-nav-item>
      <bk-nav-item href="#b" description="Done"><span slot="start" id="dot" style="display:block;width:8px;height:8px;border-radius:50%;background:green"></span>Sorting options</bk-nav-item>
    </bk-nav>`);
    const [a, b] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    const mid = (r: DOMRect) => r.top + r.height / 2;
    const line = (it: BkNavItem) => mid(it.shadowRoot!.querySelector(".label")!.getBoundingClientRect());
    expect(Math.abs(mid(a.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect()) - line(a))).toBeLessThan(1.5);
    expect(Math.abs(mid(document.getElementById("dot")!.getBoundingClientRect()) - line(b))).toBeLessThan(1.5);
  });
});

describe("bk-nav-item: a visual in start on two lines", () => {
  it("in the rail a picture stays inside the square of the item", async () => {
    const nav = await mount(`<bk-nav collapsed><bk-nav-item href="#a" description="Today" current><img slot="start" alt="" style="display:block;width:36px;height:36px">Alpha</bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    await settled(item);
    const row = link(item).getBoundingClientRect(), box = item.querySelector("img")!.getBoundingClientRect();
    for (const gap of [box.left - row.left, row.right - box.right, box.top - row.top, row.bottom - box.bottom]) expect(gap).toBeGreaterThanOrEqual(3.5);
  });

  it("the current item keeps its mark under the pointer", async () => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" current>Alpha</bk-nav-item><bk-nav-item href="#b">Beta</bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    await settled(item);
    await userEvent.unhover(link(item));
    const mark = getComputedStyle(link(item)).backgroundColor;
    await userEvent.hover(link(item));
    await vi.waitFor(() => expect(getComputedStyle(link(item)).backgroundImage).toContain("gradient"));
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(link(item)).backgroundColor).toBe(mark);
  });

  it.each([[24, "Today"], [36, "Today"], [56, "Today"], [36, ""], [56, ""]])("a picture of %i px (description: '%s') keeps off all edges of the tint of the row", async (size, description) => {
    const nav = await mount(`<bk-nav><bk-nav-item href="#a" ${description && `description="${description}"`} current><img slot="start" alt="" style="display:block;width:${size}px;height:${size}px">Alpha</bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!, pic = item.querySelector("img")!;
    await settled(item);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const row = link(item).getBoundingClientRect(), box = pic.getBoundingClientRect();
    for (const gap of [box.left - row.left, box.top - row.top, row.bottom - box.bottom]) expect(gap).toBeGreaterThanOrEqual(4);
  });

  it("centres a logo over the text block; an icon stays on the first line", async () => {
    const nav = await mount(`<bk-nav>
      <bk-nav-item href="#a" description="Working on the release"><bk-logo slot="start" size="md" id="logo">Alpha</bk-logo>Alpha project</bk-nav-item>
      <bk-nav-item href="#b" icon="home" description="Working on the release">Beta project</bk-nav-item>
    </bk-nav>`);
    const [a, b] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    await a.updateComplete;
    expect(internals(a).states.has("media-start")).toBe(true);
    expect(internals(b).states.has("media-start")).toBe(false);
    const mid = (r: DOMRect) => r.top + r.height / 2;
    const text = a.shadowRoot!.querySelector(".text")!.getBoundingClientRect();
    expect(Math.abs(mid(document.getElementById("logo")!.getBoundingClientRect()) - mid(text))).toBeLessThanOrEqual(1);
    const icon = b.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
    const label = b.shadowRoot!.querySelector(".label")!.getBoundingClientRect();
    expect(Math.abs(mid(icon) - mid(label))).toBeLessThan(1.5);
  });
});

describe("bk-nav-item: two lines, end and actions", () => {
  it("puts an end mark and the actions on the label's line", async () => {
    const nav = await mount(`<bk-nav>
      <bk-nav-item href="#a" description="Done"><span slot="end" id="mark" style="display:block;width:8px;height:8px;border-radius:50%;background:blue"></span>Sorting options</bk-nav-item>
      <bk-nav-item href="#b" description="Working">Data migration<button slot="actions" id="act" style="width:24px;height:24px">x</button></bk-nav-item>
    </bk-nav>`);
    const [a, b] = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
    const mid = (r: DOMRect) => r.top + r.height / 2;
    const line = (it: BkNavItem) => mid(it.shadowRoot!.querySelector(".label")!.getBoundingClientRect());
    expect(Math.abs(mid(document.getElementById("mark")!.getBoundingClientRect()) - line(a))).toBeLessThan(1.5);
    b.shadowRoot!.querySelector<HTMLElement>(".actions")!.style.display = "flex"; // shown as on hover
    expect(Math.abs(mid(document.getElementById("act")!.getBoundingClientRect()) - line(b))).toBeLessThan(2);
  });
});

describe("bk-nav: rename in place and drop targets", () => {
  it("an editing group is no link while its label slot holds a field; the chevron still works", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Work" href="#work" collapsible open editing>
      <input slot="label" aria-label="Rename group" value="Work">
      <bk-nav-item href="#a">A</bk-nav-item>
    </bk-nav-group></bk-nav>`);
    const g = nav.querySelector<BkNavGroup>("bk-nav-group")!;
    expect(g.shadowRoot!.querySelector("a.heading")).toBeNull();
    expect(g.shadowRoot!.querySelector(".heading.editing")).not.toBeNull();
    g.shadowRoot!.querySelector<HTMLButtonElement>("[part=toggle]")!.click();
    await g.updateComplete;
    expect(g.open).toBe(false);
    g.editing = false;
    await g.updateComplete;
    expect(g.shadowRoot!.querySelector("a.heading")!.getAttribute("href")).toBe("#work");
  });

  describe("a group with a visual and a second line", () => {
    const teams = (rail = false) => `<bk-nav${rail ? " collapsed" : ""}><bk-nav-group label="Teams">
      <bk-nav-group label="Website" description="2 working" href="#web" collapsible open count="3" rail-count>
        <bk-logo slot="start" size="md">W</bk-logo>
        <bk-nav-item href="#s1"><bk-status-dot slot="start"></bk-status-dot>One</bk-nav-item></bk-nav-group>
      <bk-nav-group label="Docs" description="Done" href="#docs"><bk-logo slot="start" size="md">D</bk-logo></bk-nav-group>
      <bk-nav-item href="#x" description="Done"><bk-logo slot="start" size="md">X</bk-logo>Extra</bk-nav-item>
    </bk-nav-group></bk-nav>`;
    const parts = (nav: BkNav) => ({ web: nav.querySelector<BkNavGroup>('bk-nav-group[label="Website"]')!, docs: nav.querySelector<BkNavGroup>('bk-nav-group[label="Docs"]')!,
      one: nav.querySelector<BkNavItem>('bk-nav-item[href="#s1"]')!, extra: nav.querySelector<BkNavItem>('bk-nav-item[href="#x"]')! });
    const box = (host: Element, selector: string) => host.shadowRoot!.querySelector(selector)!.getBoundingClientRect();
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    it("looks like a two-line item: same height, visual and name in line, the chevron at the end", async () => {
      const nav = await mount(teams());
      await frames();
      const { web, docs, one, extra } = parts(nav);
      expect(box(web, ".head").height).toBeCloseTo(box(extra, ".link").height, 0);
      const logo = (el: Element) => el.querySelector("bk-logo")!.getBoundingClientRect().left;
      expect(logo(web)).toBeCloseTo(logo(extra), 0);
      expect(box(web, ".lines .text").left).toBeCloseTo(box(extra, ".label").left, 0);
      expect(box(web, ".toggle").left).toBeGreaterThan(box(web, ".lines").right);
      // The mark of an item stands under the first letter of the name of its group.
      const column = box(one, ".link > .icon");
      expect(column.left).toBeCloseTo(box(web, ".lines .text").left, 0);
      expect(docs.shadowRoot!.querySelector(".toggle")).toBeNull();
      expect(web.shadowRoot!.querySelector("a.heading")!.getAttribute("href")).toBe("#web");
      const toggle = web.shadowRoot!.querySelector<HTMLButtonElement>(".toggle")!;
      toggle.click();
      await web.updateComplete;
      expect(web.open).toBe(false);
      expect(toggle.getAttribute("aria-expanded")).toBe("false");
    });

    it("focus() moves the focus to the heading, also in the rail", async () => {
      for (const rail of [false, true]) {
        const { web } = parts(await mount(teams(rail)));
        web.focus();
        expect(deepActiveElement()).toBe(web.shadowRoot!.querySelector(rail ? "a.rail-button" : "a.heading"));
      }
    });

    it("is one link in the rail, with its visual and count; the flyout has the name, the second line and the items", async () => {
      const nav = await mount(teams(true));
      const { web, one } = parts(nav);
      const button = web.shadowRoot!.querySelector<HTMLAnchorElement>("a.rail-button")!;
      expect(button.getAttribute("href")).toBe("#web");
      expect(button.getAttribute("aria-label")).toBe("Website 3");
      const count = button.querySelector(".rail-count")!;
      expect(count.textContent).toBe("3");
      // The section that comes first has no divider above it, and the count is in the same place as on an item.
      expect(getComputedStyle(nav.querySelector("bk-nav-group")!.shadowRoot!.querySelector(".divider")!).display).toBe("none");
      const extra = parts(nav).extra;
      extra.count = 3;
      extra.railCount = true;
      await extra.updateComplete;
      await frames();
      const place = (mark: Element, link: Element) => { const m = mark.getBoundingClientRect(), l = link.getBoundingClientRect(); return [m.right - l.right, m.top - l.top].map(Math.round); };
      expect(place(count, button)).toEqual(place(extra.shadowRoot!.querySelector(".rail-count")!, extra.shadowRoot!.querySelector(".link")!));
      // The current group keeps the solid count of the rail.
      const solid = getComputedStyle(count).backgroundColor;
      web.current = true;
      await web.updateComplete;
      expect(getComputedStyle(count).backgroundColor).toBe(solid);
      expect(web.querySelector("bk-logo")!.getBoundingClientRect().width).toBeGreaterThan(0);
      expect(one.collapsed).toBe(false);
      await userEvent.tab();
      for (let i = 0; i < 3 && deepActiveElement() !== button; i++) await userEvent.tab();
      await web.updateComplete;
      const flyout = web.shadowRoot!.querySelector(".flyout")!;
      expect(flyout.matches(":popover-open")).toBe(true);
      expect(flyout.querySelector(".description")!.textContent).toContain("2 working");
      await userEvent.keyboard("{Escape}");
      await web.updateComplete;
      expect(flyout.matches(":popover-open")).toBe(false);
    });

    it("a visual that comes later makes it a rail button too, and its items rows of the flyout", async () => {
      const nav = await mount(`<bk-nav collapsed><bk-nav-group label="Web" href="#w" collapsible><bk-nav-item href="#a">A</bk-nav-item></bk-nav-group></bk-nav>`);
      const group = nav.querySelector<BkNavGroup>("bk-nav-group")!, item = nav.querySelector<BkNavItem>("bk-nav-item")!;
      expect(item.collapsed).toBe(true);
      const logo = document.createElement("bk-logo");
      logo.slot = "start";
      group.append(logo);
      await settle();
      await group.updateComplete;
      expect(group.shadowRoot!.querySelector("a.rail-button")).not.toBeNull();
      expect(item.collapsed).toBe(false);
    });
  });

  it("drop shows an outline into a row and a line before or after it", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Work" href="#work" collapsible open>
      <bk-nav-item href="#a">A</bk-nav-item></bk-nav-group></bk-nav>`);
    const g = nav.querySelector<BkNavGroup>("bk-nav-group")!, item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    expect(getComputedStyle(item).outlineStyle).toBe("none");
    item.drop = "into";
    g.drop = "after";
    await item.updateComplete; await g.updateComplete;
    expect(item.getAttribute("drop")).toBe("into");
    expect(getComputedStyle(item).outlineStyle).toBe("dashed");
    expect(getComputedStyle(g, "::after").content).not.toBe("none");
    expect(getComputedStyle(g, "::before").content).toBe("none");
    item.drop = undefined;
    await item.updateComplete;
    expect(item.hasAttribute("drop")).toBe(false);
  });
});

describe("bk-nav-group panel (mega menu)", () => {
  const mega = `<bk-nav orientation="horizontal" label="Site">
    <bk-nav-group label="Products"><div slot="panel"><a id="p1" href="#p1">Forms</a><a id="p2" href="#p2">Charts</a></div></bk-nav-group>
    <bk-nav-group label="Resources"><div slot="panel"><a id="r1" href="#r1">Docs</a></div></bk-nav-group>
  </bk-nav>`;
  const buttonOf = (g: BkNavGroup) => g.shadowRoot!.querySelector<HTMLButtonElement>(".popup-button")!;
  const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));

  it("a click opens the panel; Escape closes it and returns focus to the button", async () => {
    const nav = await mount(mega);
    const [products] = [...nav.querySelectorAll<BkNavGroup>("bk-nav-group")];
    buttonOf(products).click();
    await wait();
    const flyout = products.shadowRoot!.querySelector<HTMLElement>(".flyout")!;
    expect(flyout.matches(":popover-open")).toBe(true);
    expect(flyout.classList.contains("has-panel")).toBe(true);
    expect(buttonOf(products).getAttribute("aria-expanded")).toBe("true");
    buttonOf(products).focus();
    buttonOf(products).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true, cancelable: true }));
    await wait();
    expect(flyout.matches(":popover-open")).toBe(false);
  });

  it("hover opens the panel, and moving to another group opens it at once and closes the first", async () => {
    const nav = await mount(mega);
    const [products, resources] = [...nav.querySelectorAll<BkNavGroup>("bk-nav-group")];
    const enter = (g: BkNavGroup) => g.shadowRoot!.querySelector(".popup")!.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    enter(products);
    await wait(350);
    const open = (g: BkNavGroup) => g.shadowRoot!.querySelector<HTMLElement>(".flyout")!.matches(":popover-open");
    expect(open(products)).toBe(true);
    enter(resources);
    await wait(60);
    expect(open(resources)).toBe(true);
    expect(open(products)).toBe(false);
  });

  it("in a vertical nav the panel content is the sub-tree of the group", async () => {
    const nav = await mount(`<bk-nav><bk-nav-group label="Products" collapsible open><div slot="panel"><a href="#p1">Forms</a></div></bk-nav-group></bk-nav>`);
    const group = nav.querySelector<BkNavGroup>("bk-nav-group")!;
    const slot = group.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=panel]")!;
    expect(slot.assignedElements()).toHaveLength(1);
    expect(slot.assignedElements()[0].getBoundingClientRect().height).toBeGreaterThan(0);
  });
});

describe("bk-nav-item content and the pointer", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("a press on the row's text lands on the link, so the row drags like a link; actions stay hit", async () => {
    const nav = await mount(`<bk-nav label="Main"><bk-nav-item href="/s/1"><span class="t">Release notes</span><span slot="description">Done</span>
      <button slot="actions" class="act">Remove</button></bk-nav-item></bk-nav>`);
    const item = nav.querySelector<BkNavItem>("bk-nav-item")!;
    expect(getComputedStyle(item.querySelector(".t")!).pointerEvents).toBe("none");
    expect(getComputedStyle(item.querySelector('[slot="description"]')!).pointerEvents).toBe("none");
    expect(getComputedStyle(item.querySelector(".act")!).pointerEvents).toBe("auto");
    const r = item.querySelector(".t")!.getBoundingClientRect();
    const hit = item.shadowRoot!.elementFromPoint(r.left + 4, r.top + r.height / 2);
    expect(hit?.closest("a")).not.toBeNull();
  });
});

describe("bk-nav-group dropdown in a horizontal nav: hover, click, link", () => {
  const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
  const nav = (group: string) => mount(`<bk-nav orientation="horizontal" label="Site">${group}<bk-nav-item href="#pricing">Pricing</bk-nav-item></bk-nav>`);
  const plain = `<bk-nav-group label="Resources"><bk-nav-item href="#docs">Docs</bk-nav-item><bk-nav-item href="#guides">Guides</bk-nav-item></bk-nav-group>`;
  const mega = `<bk-nav-group label="Products"><div slot="panel"><a id="p1" href="#p1">Forms</a></div></bk-nav-group>`;
  const linked = `<bk-nav-group label="Employers" href="/employers"><div slot="panel"><a id="e1" href="#e1">Hiring</a></div></bk-nav-group>`;
  const parts = (g: BkNavGroup) => ({
    button: g.shadowRoot!.querySelector<HTMLButtonElement>(".popup-button")!,
    panel: g.shadowRoot!.querySelector<HTMLElement>(".flyout")!,
    link: g.shadowRoot!.querySelector<HTMLAnchorElement>("a.drop-link"),
  });
  const hoverOpen = async (g: BkNavGroup) => {
    await userEvent.hover(parts(g).button);
    await wait(350);
    await g.updateComplete;
  };

  for (const [name, markup] of [["a plain dropdown", plain], ["a mega menu", mega]] as const) {
    it(`${name} without href: a click right after hover keeps it open, a second click closes it`, async () => {
      const g = (await nav(markup)).querySelector<BkNavGroup>("bk-nav-group")!;
      const { button, panel } = parts(g);
      await hoverOpen(g);
      expect(panel.matches(":popover-open")).toBe(true);
      await userEvent.click(button);
      await g.updateComplete;
      expect(panel.matches(":popover-open")).toBe(true);
      expect(button.getAttribute("aria-expanded")).toBe("true");
      await userEvent.click(button);
      await g.updateComplete;
      expect(panel.matches(":popover-open")).toBe(false);
      await userEvent.click(button);
      await g.updateComplete;
      expect(panel.matches(":popover-open")).toBe(true);
    });
  }

  it("keyboard: Enter toggles, ArrowDown opens and focuses the first link, Escape returns focus to the button", async () => {
    const g = (await nav(plain)).querySelector<BkNavGroup>("bk-nav-group")!;
    const { button, panel } = parts(g);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Enter}");
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    await userEvent.keyboard("{ArrowDown}");
    await wait();
    expect(panel.matches(":popover-open")).toBe(true);
    expect(deepActiveElement()).toBe(link(g.querySelector("bk-nav-item")!));
    await userEvent.keyboard("{Escape}");
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    expect(deepActiveElement()).toBe(button);
  });

  it("with href: the name is a link that fires navigate, a separate chevron opens the panel", async () => {
    const n = await nav(linked);
    const g = n.querySelector<BkNavGroup>("bk-nav-group")!;
    const { button, panel, link: a } = parts(g);
    expect(a).not.toBeNull();
    expect(a!.getAttribute("href")).toBe("/employers");
    expect(a!.hasAttribute("aria-expanded")).toBe(false);
    expect(button.classList.contains("drop-toggle")).toBe(true);
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    expect(button.getAttribute("aria-label")).toBe("Employers items");
    expect(panel.getAttribute("aria-labelledby")).toBe(a!.id);
    // the chevron toggles
    await userEvent.click(button);
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(button);
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(false);
    // the link is a tab stop before the chevron; the chevron takes Enter
    a!.focus();
    await userEvent.tab();
    expect(deepActiveElement()).toBe(button);
    await userEvent.keyboard("{Enter}");
    await g.updateComplete;
    expect(panel.matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await g.updateComplete;
    expect(deepActiveElement()).toBe(button);
    // a click on the name follows the link (navigate), also after hover opened the panel
    const seen: string[] = [];
    n.addEventListener("navigate", (e) => { e.preventDefault(); seen.push((e as CustomEvent<{ href: string }>).detail.href); });
    await userEvent.hover(link(n.querySelector("bk-nav-item")!));
    await wait(250);
    await userEvent.hover(a!);
    await wait(350);
    expect(panel.matches(":popover-open")).toBe(true);
    await userEvent.click(a!);
    await g.updateComplete;
    expect(seen).toEqual(["/employers"]);
    expect(panel.matches(":popover-open")).toBe(false);
  });

  it("with href: the row shows the current mark when one of its items is current", async () => {
    const g = (await nav(`<bk-nav-group label="Insights" href="/insights"><bk-nav-item href="#a" current>Activity</bk-nav-item></bk-nav-group>`)).querySelector<BkNavGroup>("bk-nav-group")!;
    const row = g.shadowRoot!.querySelector<HTMLElement>(".drop-row")!;
    expect(row.classList.contains("current")).toBe(true);
    expect(getComputedStyle(row, "::after").display).toBe("block");
  });
});

describe("bk-nav in a drawer", () => {
  it("drawer is a property and a custom state, not an attribute: the nav is vertical with full labels", async () => {
    const nav = await mount(`<bk-nav orientation="horizontal" collapsed><bk-nav-item href="#a" icon="home">A</bk-nav-item><bk-nav-item href="#b" icon="inbox">B</bk-nav-item></bk-nav>`);
    expect(nav.horizontal).toBe(true);
    nav.drawer = true;
    await nav.updateComplete;
    expect([nav.matches(":state(drawer)"), nav.hasAttribute("drawer")]).toEqual([true, false]);
    expect([nav.horizontal, nav.rail]).toEqual([false, false]);
    const list = nav.shadowRoot!.querySelector<HTMLElement>(".list")!;
    expect(getComputedStyle(list).flexDirection).toBe("column");
    expect(getComputedStyle(list).alignItems).not.toBe("center");
    nav.drawer = false;
    await nav.updateComplete;
    expect(nav.matches(":state(drawer)")).toBe(false);
    expect(getComputedStyle(list).flexDirection).toBe("row");
  });
});

describe("bk-nav horizontal overflow", () => {
  const views = (current: number) => `<bk-nav orientation="horizontal" label="Views">${["Overview", "Sessions", "Questions", "Clients", "Feedback", "Log"]
    .map((v, i) => `<bk-nav-item href="#${v}"${i === current ? " current" : ""}>${v}</bk-nav-item>`).join("")}</bk-nav>`;
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const list = (nav: BkNav) => nav.shadowRoot!.querySelector<HTMLElement>(".list")!;

  it("a row wider than its container scrolls, shows the current item and fades the items on the hidden side", async () => {
    const nav = await mount(views(5));
    await frame();
    expect(internals(nav).states.has("scrolls")).toBe(true);
    expect(getComputedStyle(list(nav)).overflowX).toBe("auto");
    // The page does not get wider: the row scrolls inside the nav.
    expect(nav.getBoundingClientRect().width).toBeLessThanOrEqual(260);
    // The current item (the last one) is in view on load.
    const item = nav.querySelector("[current]")!.getBoundingClientRect();
    const box = list(nav).getBoundingClientRect();
    expect(item.right).toBeLessThanOrEqual(box.right + 1);
    expect(list(nav).scrollLeft).toBeGreaterThan(0);
    // The underline of the current item stays in the scroll box.
    const bar = getComputedStyle(link(nav.querySelector("[current]")!), "::before");
    expect(bar.display).toBe("block");
    expect(list(nav).scrollHeight).toBeLessThanOrEqual(list(nav).clientHeight);
    // The edges are no visible box: the marks have no size and no paint (they are hairlines in forced colours only).
    const edge = (side: string) => nav.shadowRoot!.querySelector<HTMLElement>(`.bk-edge.i.${side}`)!;
    for (const side of ["start", "end"]) {
      const style = getComputedStyle(edge(side));
      expect([style.pointerEvents, style.backgroundImage, style.width]).toEqual(["none", "none", "0px"]);
    }
    if (!CSS.supports("animation-timeline", "scroll()")) return;
    // The items fade into the background: a mask on the row, as long as the token, only on the side that hides items.
    const fade = (name: string) => getComputedStyle(list(nav)).getPropertyValue(`--_bk-scroll-edges-${name}`);
    expect(getComputedStyle(list(nav)).maskImage).toContain("linear-gradient");
    expect([fade("is"), fade("ie")]).toEqual(["32px", "0px"]);
    // The current item stops before the fade at the start: the row keeps the scroll padding free.
    expect(item.left).toBeGreaterThanOrEqual(box.left + 32 - 1);
    list(nav).scrollLeft = 0;
    await frame();
    expect([fade("is"), fade("ie")]).toEqual(["0px", "32px"]);
    // The fade is as tall as the row and ends at the edge of the scroll area: it is the mask of the row itself.
    expect(getComputedStyle(list(nav)).maskImage).toContain("rgba(0, 0, 0, 0)");
    nav.style.setProperty("--bk-nav-scroll-fade-size", "20px");
    await frame();
    expect(fade("ie")).toBe("20px");
  });

  it("a row that does not scroll has no mask, so the focus ring of an item at the edge shows in full", async () => {
    const nav = await mount(views(0));
    nav.parentElement!.style.width = "1200px";
    await frame();
    expect(internals(nav).states.has("scrolls")).toBe(false);
    expect(getComputedStyle(list(nav)).maskImage).toBe("none");
  });

  it("a wider container ends the scroll", async () => {
    const nav = await mount(views(0));
    await frame();
    expect(internals(nav).states.has("scrolls")).toBe(true);
    nav.parentElement!.style.width = "1200px";
    await frame();
    expect(internals(nav).states.has("scrolls")).toBe(false);
    expect(getComputedStyle(list(nav)).overflowX).toBe("visible");
  });

  it("a vertical nav never scrolls sideways and has no shadows", async () => {
    const nav = await mount(sample);
    await frame();
    expect(internals(nav).states.has("scrolls")).toBe(false);
    expect(nav.shadowRoot!.querySelector(".bk-edge")).toBeNull();
  });
});

describe("bk-nav stacked", () => {
  const sections = (attrs = "") => `<bk-nav stacked ${attrs}>
    <bk-nav-item icon="folder" panel="files" expanded>Files</bk-nav-item>
    <bk-nav-item icon="inbox" panel="files" count="3">Sound</bk-nav-item>
    <bk-nav-item href="#home" icon="home" current>Home</bk-nav-item></bk-nav><div id="files"></div>`;
  const parts = (item: Element) => ({ icon: item.shadowRoot!.querySelector(".icon")!.getBoundingClientRect(), label: item.shadowRoot!.querySelector(".label")!.getBoundingClientRect(), box: item.getBoundingClientRect() });

  it("shows each label below its icon, both in the middle, in a narrow nav", async () => {
    const nav = await mount(sections());
    expect(nav.getBoundingClientRect().width).toBe(72);
    for (const item of nav.querySelectorAll("bk-nav-item")) {
      const { icon, label, box } = parts(item);
      expect(label.top).toBeGreaterThanOrEqual(icon.bottom);
      for (const r of [icon, label]) expect(Math.abs((r.left + r.right) / 2 - (box.left + box.right) / 2)).toBeLessThanOrEqual(1);
    }
    // A count has no room beside the label: a dot, and the number for assistive technology.
    const sound = nav.querySelectorAll("bk-nav-item")[1];
    expect(sound.shadowRoot!.querySelector(".dot")).not.toBeNull();
    expect(sound.shadowRoot!.querySelector(".end")!.className).toContain("sr-only");
  });

  it("horizontal: a bar with items of the same width", async () => {
    const nav = await mount(sections(`orientation="horizontal"`));
    const widths = [...nav.querySelectorAll("bk-nav-item")].map((i) => Math.round(i.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    const { icon, label } = parts(nav.querySelector("bk-nav-item")!);
    expect(label.top).toBeGreaterThanOrEqual(icon.bottom);
  });

  it("an item with `panel` tells whether the panel is open, and names it", async () => {
    const nav = await mount(sections()), [files, sound, home] = nav.querySelectorAll<BkNavItem>("bk-nav-item");
    const button = (i: Element) => i.shadowRoot!.querySelector("button")!;
    expect(button(files).getAttribute("aria-expanded")).toBe("true");
    expect(button(files).ariaControlsElements).toEqual([document.getElementById("files")]);
    expect(button(sound).getAttribute("aria-expanded")).toBe("false");
    expect(link(home).hasAttribute("aria-expanded")).toBe(false);
    // The open one looks as the current one.
    const filled = (el: Element) => getComputedStyle(el).backgroundColor !== "rgba(0, 0, 0, 0)";
    expect([button(files), button(sound), link(home)].map(filled)).toEqual([true, false, true]);
    files.expanded = false;
    await files.updateComplete;
    expect(button(files).getAttribute("aria-expanded")).toBe("false");
  });

  it("without `stacked`, and in a drawer, the label is beside the icon", async () => {
    const nav = await mount(sections()), beside = () => { const { icon, label } = parts(nav.querySelector("bk-nav-item")!); return label.left >= icon.right; };
    nav.drawer = true;
    await settled(nav.parentElement!);
    expect(beside()).toBe(true);
    nav.drawer = false; nav.stacked = false;
    await settled(nav.parentElement!);
    expect(beside()).toBe(true);
  });
});
