import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import { tokensCss } from "../tokens.js";
import "./bk-shell-app.js";
import { transition } from "../transition.js";
import "./bk-shell-sites.js";
import "./bk-page-section.js";
import "./bk-brand.js";
import "./bk-nav.js";
import "./bk-menu.js";
import "./bk-split.js";
import "./bk-panel.js";
import "./bk-pane.js";
import "./bk-columns.js";
import "./bk-page-header.js";
import "./bk-nav-group.js";
import "./bk-nav-divider.js";
import "./bk-input-text.js";
import "./bk-kbd.js";
import "./bk-button.js";
import "./bk-text.js";
import type { ShellAppToggleEvent, BkShellApp } from "./bk-shell-app.js";
import type { BkNav } from "./bk-nav.js";
import type { BkNavItem } from "./bk-nav-item.js";
import { frames, settled } from "../test-utils.js";
import { toast } from "./bk-toast-group.js";

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const KEY = "bk-app-shell-test";

async function mount(width: string, attrs = ""): Promise<BkShellApp> {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = `<bk-shell-app ${attrs}>
    <span slot="header">Brand</span>
    <bk-nav slot="sidebar">
      <bk-nav-item href="#home" icon="home">Home</bk-nav-item>
      <bk-nav-item href="#inbox" icon="inbox" current>Inbox</bk-nav-item>
    </bk-nav>
    <p>Content</p>
  </bk-shell-app>`;
  document.body.append(host);
  const shell = host.querySelector("bk-shell-app")!;
  await shell.updateComplete;
  await frame();
  await shell.updateComplete;
  await Promise.all([...host.querySelectorAll("bk-nav, bk-nav-item")].map((el) => (el as BkNav).updateComplete));
  return shell;
}
const $ = <T extends Element = HTMLElement>(s: BkShellApp, sel: string) => s.shadowRoot!.querySelector<T & Element>(sel) as T;
const drawer = (s: BkShellApp, cls = "start") => $(s, `bk-drawer.${cls}`);
const drawerDialog = (s: BkShellApp, cls = "start") => drawer(s, cls).shadowRoot!.querySelector("dialog")!;
const toggleControl = (s: BkShellApp) => $<HTMLElement>(s, ".toggle").shadowRoot!.querySelector("button")!;

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.removeItem(KEY);
  localStorage.removeItem(`bk:app-shell:${KEY}`);
  localStorage.removeItem(`bk:app-shell:${KEY}.aside`);
  localStorage.removeItem(`bk:app-shell:${KEY}.aside-width`);
  localStorage.removeItem(`bk:app-shell:${KEY}.nav-panel`);
  localStorage.removeItem(`bk:app-shell:${KEY}.nav-panel-width`);
});

describe("bk-shell-app", () => {
  it("renders the narrow frame and overlay aside on its first update in a narrow container", async () => {
    const host = document.createElement("div");
    host.style.width = "390px";
    const shell = document.createElement("bk-shell-app");
    shell.innerHTML = `<span slot="header">Brand</span><p>Content</p><aside slot="aside">Details</aside>`;
    const states: boolean[][] = [];
    const render = shell.render.bind(shell);
    vi.spyOn(shell, "render").mockImplementation(() => {
      states.push([shell.narrow, shell.asideOverlay]);
      return render();
    });
    host.append(shell);
    document.body.append(host);
    await shell.updateComplete;
    expect(states[0]).toEqual([true, true]);
    expect(shell.matches(":state(narrow)")).toBe(true);
  });

  it("gives its page the page base: no margin on the body, the background of the app on html; an embedding page keeps its own", async () => {
    const page = () => [getComputedStyle(document.body).marginTop, getComputedStyle(document.documentElement).backgroundColor];
    document.body.innerHTML = `<p>An embedding page</p>`;
    // The test page has no body margin of its own; the background tells the two pages apart.
    expect(page()[1]).toBe("rgba(0, 0, 0, 0)");
    await mount("1200px");
    const [margin, background] = page();
    expect(margin).toBe("0px");
    expect(background).not.toBe("rgba(0, 0, 0, 0)");
    // The frame goes away: the page has its own base again.
    document.body.innerHTML = `<p>An embedding page</p>`;
    expect(page()[1]).toBe("rgba(0, 0, 0, 0)");
  });

  it("the page base applies before the module of the frame runs (server HTML)", () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const doc = frame.contentDocument!;
    doc.head.innerHTML = `<style>${tokensCss}</style>`;
    doc.body.innerHTML = `<div><bk-shell-app>Content</bk-shell-app></div>`;
    const base = () => [frame.contentWindow!.getComputedStyle(doc.body).marginTop, frame.contentWindow!.getComputedStyle(doc.documentElement).backgroundColor === "rgba(0, 0, 0, 0)"];
    expect(base()).toEqual(["0px", false]);
    doc.body.innerHTML = `<p>An embedding page</p>`;
    expect(base()).toEqual(["8px", true]);
  });

  it("has banner and main landmarks and a skip link as first focusable that focuses main", async () => {
    const s = await mount("1200px");
    expect(s.narrow).toBe(false);
    expect($(s, "header").getAttribute("role")).toBe("banner");
    const main = $(s, "main");
    expect(main.querySelector("slot")!.assignedElements()[0].textContent).toBe("Content");
    expect($(s, "aside")).toBeNull();
    document.body.focus();
    await userEvent.keyboard("{Tab}");
    const skip = $<HTMLAnchorElement>(s, ".skip");
    expect(deepActiveElement()).toBe(skip);
    expect(skip.textContent).toBe("Skip to content");
    await vi.waitFor(() => expect(getComputedStyle(skip).opacity).toBe("1"));
    await userEvent.keyboard("{Enter}");
    expect(deepActiveElement()).toBe(main);
  });

  it("collapses to a rail with the toggle, fires toggle, sets collapsed on the nav and persists", async () => {
    const s = await mount("1200px", `persist-key="${KEY}"`);
    const nav = s.querySelector("bk-nav")!;
    const sidebar = $(s, ".sidebar");
    const wide = sidebar.getBoundingClientRect().width;
    let toggles = 0;
    let event: ShellAppToggleEvent | undefined;
    s.addEventListener("toggle", (e) => { toggles++; event = e as ShellAppToggleEvent; });
    let bubbled = 0;
    document.body.addEventListener("toggle", () => bubbled++);
    expect(toggleControl(s).getAttribute("aria-label")).toBe("Collapse sidebar");
    toggleControl(s).click();
    await s.updateComplete;
    await nav.updateComplete;
    expect(s.sidebarCollapsed).toBe(true);
    expect(s.hasAttribute("sidebar-collapsed")).toBe(true);
    expect(toggles).toBe(1);
    expect(bubbled).toBe(0);
    expect(event).toBeInstanceOf(ToggleEvent);
    expect([event!.region, event!.oldState, event!.newState]).toEqual(["sidebar", "open", "closed"]);
    expect(nav.collapsed).toBe(true);
    expect(toggleControl(s).getAttribute("aria-label")).toBe("Expand sidebar");
    expect(localStorage.getItem(`bk:app-shell:${KEY}`)).toBe("true");
    $(s, ".body").getAnimations({ subtree: true }).forEach((a) => a.finish());
    await vi.waitFor(() => expect(sidebar.getBoundingClientRect().width).toBeLessThan(wide / 2));

    document.body.innerHTML = "";
    const again = await mount("1200px", `persist-key="${KEY}"`);
    expect(again.sidebarCollapsed).toBe(true);
    expect(again.querySelector("bk-nav")!.collapsed).toBe(true);
    again.toggleSidebar();
    await again.updateComplete;
    expect(localStorage.getItem(`bk:app-shell:${KEY}`)).toBe("false");
  });

  it("without persist-key nothing is stored", async () => {
    const s = await mount("1200px");
    s.toggleSidebar();
    await s.updateComplete;
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(localStorage.getItem(`bk:app-shell:${KEY}`)).toBeNull();
  });

  it("changed breakpoints apply right away, without a resize", async () => {
    const s = await mount("1000px");
    expect(s.narrow).toBe(false);
    expect(s.asideOverlay).toBe(true);
    s.breakpoint = "xl";
    s.asideBreakpoint = "md";
    await s.updateComplete;
    expect(s.narrow).toBe(true);
    expect(s.asideOverlay).toBe(false);
  });

  it("--bk-app-viewport-height fits the shell to a frame: sticky sidebar and workspace", async () => {
    const s = await mount("1200px", `style="--bk-app-viewport-height:400px"`);
    await frame();
    const sidebar = $(s, ".sidebar");
    expect(Math.round(sidebar.getBoundingClientRect().bottom)).toBe(Math.round(s.getBoundingClientRect().top) + 400);
    const host = document.createElement("div");
    host.innerHTML = `<bk-shell-app style="--bk-app-viewport-height:300px"><span slot="header">B</span><bk-pane>x</bk-pane></bk-shell-app>`;
    document.body.append(host);
    const ws = host.querySelector("bk-shell-app")!;
    await ws.updateComplete;
    expect(ws.workspace).toBe(true);
    expect(Math.round(ws.getBoundingClientRect().height)).toBe(300);
  });

  it("below the breakpoint the sidebar is a modal drawer: focus moves in, Esc closes and focus returns", async () => {
    const s = await mount("600px");
    expect(s.narrow).toBe(true);
    expect(s.matches(":state(narrow)")).toBe(true);
    expect($(s, ".sidebar")).toBeNull();
    const nav = s.querySelector("bk-nav")!;
    expect(nav.collapsed).toBe(false);
    const button = toggleControl(s);
    expect(button.getAttribute("aria-label")).toBe("Open navigation");
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    let opened = 0;
    let closed = 0;
    s.addEventListener("open", () => opened++);
    s.addEventListener("close", () => closed++);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await s.updateComplete;
    const dialog = drawerDialog(s);
    expect(dialog.open).toBe(true);
    expect(dialog.matches(":modal")).toBe(true);
    expect(opened).toBe(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const current = s.querySelector<BkNavItem>("bk-nav-item[current]")!;
    expect(deepActiveElement()).toBe(current.shadowRoot!.querySelector("a"));
    await userEvent.keyboard("{Escape}");
    await s.updateComplete;
    expect(dialog.open).toBe(false);
    expect(s.navigationOpen).toBe(false);
    expect(closed).toBe(1);
    expect(deepActiveElement()).toBe(button);
  });

  it("the drawer closes on a link click and on a scrim click", async () => {
    const s = await mount("600px");
    const dialog = drawerDialog(s);
    s.showNavigation();
    await s.updateComplete;
    expect(dialog.open).toBe(true);
    s.querySelector<BkNavItem>("bk-nav-item")!.shadowRoot!.querySelector("a")!.click();
    await s.updateComplete;
    expect(dialog.open).toBe(false);

    s.showNavigation();
    await s.updateComplete;
    expect(dialog.open).toBe(true);
    const r = dialog.getBoundingClientRect();
    dialog.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.right + 20, clientY: r.top + 20 }));
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.right + 20, clientY: r.top + 20 }));
    await s.updateComplete;
    expect(dialog.open).toBe(false);
  });

  it("toasts stay operable while the drawer is open: the toaster moves into the drawer and back", async () => {
    const s = await mount("600px");
    const early = toast("Saved", { duration: 0 });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    s.showNavigation();
    await s.updateComplete;
    // A toast that showed before the drawer opened moves in too.
    await vi.waitFor(() => expect(toaster.parentElement).toBe(drawer(s)));
    expect(toaster.matches(":popover-open")).toBe(true);
    expect(drawerDialog(s).contains(toaster.assignedSlot)).toBe(true);
    toast("Copied", { duration: 0 });
    await toaster.updateComplete;
    expect(toaster.parentElement).toBe(drawer(s));
    s.hideNavigation();
    await s.updateComplete;
    await vi.waitFor(() => expect(toaster.parentElement).toBe(document.body));
    expect(toaster.matches(":popover-open")).toBe(true);
    early();
    toaster.remove();
  });

  it("leaving narrow mode closes the drawer and moves the nav back into the sidebar", async () => {
    const s = await mount("600px");
    s.showNavigation();
    await s.updateComplete;
    (s.parentElement as HTMLElement).style.width = "1200px";
    await frame();
    await s.updateComplete;
    expect(s.narrow).toBe(false);
    expect(drawerDialog(s).open).toBe(false);
    expect($(s, ".sidebar slot[name=sidebar]")).not.toBeNull();
    expect(($(s, ".sidebar slot[name=sidebar]") as HTMLSlotElement).assignedElements()[0]).toBe(s.querySelector("bk-nav"));
  });
});

async function mountMarkup(width: string, markup: string): Promise<BkShellApp> {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = markup;
  document.body.append(host);
  const shell = host.querySelector("bk-shell-app")!;
  await shell.updateComplete;
  await frame();
  await frame();
  await shell.updateComplete;
  await Promise.all([...host.querySelectorAll("bk-nav, bk-nav-item, bk-nav-group")].map((el) => (el as BkNav).updateComplete));
  return shell;
}

describe("bk-shell-app sidebar-fixed", () => {
  it("shows no collapse button and never becomes a rail; a phone still has the menu button", async () => {
    const wide = await mount("1200px", "sidebar-fixed sidebar-collapsed");
    expect(wide.sidebarCollapsed).toBe(false);
    expect($(wide, ".toggle")).toBeNull();
    wide.toggleSidebar(true);
    await wide.updateComplete;
    expect(wide.sidebarCollapsed).toBe(false);
    wide.querySelector("[slot=header]")!.remove();
    await frame();
    await wide.updateComplete;
    expect($(wide, ".sidebar-toggle")).toBeNull();
    document.body.innerHTML = "";
    const phone = await mount("390px", "sidebar-fixed");
    expect(toggleControl(phone).getAttribute("aria-label")).toBe("Open navigation");
  });

  it("its nav does not warn about items without an icon", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    onTestFinished(() => warn.mockRestore());
    for (const [attrs, times] of [["sidebar-fixed", 0], ["", 1]] as const) {
      const s = await mount("1200px", attrs);
      s.querySelector("bk-nav")!.append(document.createElement("bk-nav-item"));
      await new Promise((r) => setTimeout(r, 200));
      expect(warn.mock.calls.filter(([m]) => String(m).includes("no icon"))).toHaveLength(times);
      document.body.innerHTML = "";
    }
  });
});

describe("bk-shell-app modes", () => {
  it("ordinary content is a page: the document scrolls, workspace is not set", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span><div style="height:3000px">tall</div></bk-shell-app>`);
    expect(s.workspace).toBe(false);
    expect(s.matches(":state(workspace)")).toBe(false);
    expect(document.documentElement.scrollHeight).toBeGreaterThan(window.innerHeight);
  });

  it("filling content (bk-split) makes it a workspace: fills the viewport without document scroll; main has no padding", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span>
      <bk-split><div><div style="height:3000px">tall</div></div><div>B</div></bk-split>
      <span slot="statusbar">Ready</span></bk-shell-app>`);
    expect(s.matches(":state(workspace)")).toBe(true);
    expect(Math.round(s.getBoundingClientRect().height)).toBe(window.innerHeight);
    expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(window.innerHeight + 1);
    expect(getComputedStyle($(s, "main")).paddingTop).toBe("0px");
    const bar = $(s, ".statusbar");
    expect(Math.round(bar.getBoundingClientRect().bottom)).toBe(window.innerHeight);
  });

  it("columns that flow make the shell a page: a narrow shell lets them flow, the document scrolls, the header sticks", async () => {
    const markup = `<bk-shell-app><span slot="header">Brand</span>
      <bk-columns scroll-key="a"><div slot="start">Options</div><div style="height:3000px">tall</div></bk-columns></bk-shell-app>`;
    const s = await mountMarkup("1200px", markup);
    const cols = s.querySelector("bk-columns")!;
    await frames(3);
    expect(cols.mode).toBe("split");
    expect(s.matches(":state(workspace)")).toBe(true);
    expect(s.matches(":state(flow)")).toBe(false);
    // Narrower than the breakpoint of the shell (900px), but wider than the stack-above of the columns (768px).
    (s.parentElement as HTMLElement).style.width = "850px";
    await frames(4);
    await s.updateComplete;
    expect(s.narrow).toBe(true);
    expect(cols.mode).toBe("flow");
    expect(s.matches(":state(workspace)")).toBe(false);
    expect(s.matches(":state(flow)")).toBe(true);
    expect(getComputedStyle($(s, "main")).paddingTop).toBe("0px");
    expect(document.documentElement.scrollHeight).toBeGreaterThan(window.innerHeight + 1000);
    window.scrollTo(0, 500);
    await frames(2);
    expect(Math.round($(s, ".header").getBoundingClientRect().top)).toBe(0);
    // Wide again: the columns split, and the shell is a workspace.
    window.scrollTo(0, 0);
    (s.parentElement as HTMLElement).style.width = "1200px";
    await frames(4);
    await s.updateComplete;
    expect(cols.mode).toBe("split");
    expect(s.matches(":state(workspace)")).toBe(true);
  });

  it("columns that flow by their own width also make a wide shell a page", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span>
      <bk-columns style="--bk-columns-stack-above: 4000px; --bk-columns-split-above: 5000px"><div style="height:3000px">tall</div></bk-columns></bk-shell-app>`);
    await frames(3);
    await s.updateComplete;
    expect(s.narrow).toBe(false);
    expect(s.querySelector("bk-columns")!.mode).toBe("flow");
    expect(s.matches(":state(workspace)")).toBe(false);
    expect(document.documentElement.scrollHeight).toBeGreaterThan(window.innerHeight);
  });

  it("follows a child that moves to another slot", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span><p>Content</p><div id="x">Late</div></bk-shell-app>`);
    expect($(s, ".statusbar").hidden).toBe(true);
    s.querySelector("#x")!.setAttribute("slot", "statusbar");
    await frames(2);
    await s.updateComplete;
    expect($(s, ".statusbar").hidden).toBe(false);
  });

  it("top-nav mode: nav slot in the header; below the breakpoint it moves into the drawer, vertical", async () => {
    const markup = `<bk-shell-app><span slot="header">Brand</span>
      <bk-nav slot="nav" orientation="horizontal"><bk-nav-item href="#a" current>A</bk-nav-item><bk-nav-item href="#b">B</bk-nav-item></bk-nav>
      <div slot="drawer" id="extra">Extra</div><p>Content</p></bk-shell-app>`;
    let s = await mountMarkup("1200px", markup);
    const nav = s.querySelector("bk-nav")!;
    expect($(s, ".header .nav slot[name=nav]")).not.toBeNull();
    expect($(s, ".header .toggle")).toBeNull(); // no sidebar: nothing to collapse
    expect(nav.horizontal).toBe(true);
    expect(s.querySelector("bk-nav-item")!.horizontal).toBe(true);
    document.body.innerHTML = "";
    s = await mountMarkup("600px", markup);
    const narrowNav = s.querySelector("bk-nav")!;
    await narrowNav.updateComplete;
    expect(narrowNav.drawer).toBe(true);
    expect(narrowNav.horizontal).toBe(false);
    expect($(s, ".header .nav")).toBeNull();
    const button = toggleControl(s);
    expect(button.getAttribute("aria-label")).toBe("Open navigation");
    button.click();
    await s.updateComplete;
    expect(drawerDialog(s).open).toBe(true);
    const slots = [...drawer(s).querySelectorAll("slot")].map((sl) => sl.name);
    expect(slots).toEqual(expect.arrayContaining(["nav", "drawer"]));
    expect((drawer(s).querySelector("slot[name=drawer]") as HTMLSlotElement).assignedElements()[0].id).toBe("extra");
  });

  it("no header content: no header on wide screens, the shell's toggle at the bottom of the sidebar", async () => {
    const markup = `<bk-shell-app><span slot="sidebar-header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav>
      <bk-nav slot="sidebar-footer" label="Account"><bk-nav-item href="#s" icon="settings">Settings</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`;
    let s = await mountMarkup("1200px", markup);
    expect($(s, "header")).toBeNull();
    expect($(s, ".sidebar-header").hidden).toBe(false);
    expect($(s, ".sidebar-footer").hidden).toBe(false);
    const sideToggle = $<HTMLElement>(s, ".sidebar-toggle-button");
    expect(sideToggle).not.toBeNull();
    sideToggle.shadowRoot!.querySelector("button")!.click();
    await s.updateComplete;
    expect(s.sidebarCollapsed).toBe(true);
    for (const nav of s.querySelectorAll("bk-nav")) expect(nav.collapsed).toBe(true); // footer nav collapses too
    document.body.innerHTML = "";
    s = await mountMarkup("600px", markup);
    expect($(s, "header")).not.toBeNull(); // the menu button needs one
    expect(toggleControl(s).getAttribute("aria-label")).toBe("Open navigation");
  });

  it("a placed data-sidebar-toggle replaces the shell's toggle: collapses wide, opens the drawer narrow", async () => {
    const markup = `<bk-shell-app><span slot="header">Brand</span>
      <button slot="header-end" data-sidebar-toggle>Menu</button>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`;
    let s = await mountMarkup("1200px", markup);
    const placed = () => s.querySelector<HTMLButtonElement>("[data-sidebar-toggle]")!;
    expect($(s, ".toggle")).toBeNull();
    expect($(s, ".sidebar-toggle-button")).toBeNull();
    expect(placed().getAttribute("aria-expanded")).toBe("true");
    placed().click();
    await s.updateComplete;
    expect(s.sidebarCollapsed).toBe(true);
    expect(placed().getAttribute("aria-expanded")).toBe("false");
    document.body.innerHTML = "";
    s = await mountMarkup("600px", markup);
    expect($(s, ".toggle")).toBeNull(); // the placed one sits in the header: no menu button of the shell
    expect(placed().getAttribute("aria-haspopup")).toBe("dialog");
    placed().click();
    await s.updateComplete;
    expect(s.navigationOpen).toBe(true);
  });

  it("a bk-button as placed toggle follows the state; in sidebar-footer it stays out of the header and the drawer", async () => {
    const markup = `<bk-shell-app><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav>
      <bk-button variant="ghost" slot="sidebar-footer" data-sidebar-toggle></bk-button><p>x</p></bk-shell-app>`;
    let s = await mountMarkup("1200px", markup);
    const placed = () => s.querySelector<HTMLElement & { icon: string; label: string }>("[data-sidebar-toggle]")!;
    expect($(s, ".toggle")).toBeNull();
    expect(placed().icon).toBe("sidebar-collapse");
    expect(placed().label).toBe("Collapse sidebar");
    placed().click();
    await s.updateComplete;
    expect(s.sidebarCollapsed).toBe(true);
    expect(placed().icon).toBe("sidebar-expand");
    expect(placed().label).toBe("Expand sidebar");
    document.body.innerHTML = "";
    s = await mountMarkup("600px", markup);
    expect(toggleControl(s).getAttribute("aria-label")).toBe("Open navigation"); // the header's menu button
    s.showNavigation();
    await s.updateComplete;
    expect(getComputedStyle(placed()).display).toBe("none");
  });

  it("a bk-nav-item as placed toggle is a button with text that follows the state; hidden in the drawer", async () => {
    const markup = `<bk-shell-app><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav>
      <bk-nav slot="sidebar-footer" label="App"><bk-nav-item data-sidebar-toggle></bk-nav-item></bk-nav><p>x</p></bk-shell-app>`;
    let s = await mountMarkup("1200px", markup);
    const placed = () => s.querySelector<BkNavItem>("bk-nav-item[data-sidebar-toggle]")!;
    const control = () => placed().shadowRoot!.querySelector("button")!;
    expect($(s, ".toggle")).toBeNull();
    expect(placed().textContent).toBe("Collapse sidebar");
    expect(placed().icon).toBe("sidebar-collapse");
    expect(control().getAttribute("aria-expanded")).toBe("true");
    control().click();
    await s.updateComplete;
    await placed().updateComplete;
    await frame();
    expect(s.sidebarCollapsed).toBe(true);
    expect(placed().textContent).toBe("Expand sidebar");
    expect(placed().icon).toBe("sidebar-expand");
    expect(control().getAttribute("aria-expanded")).toBe("false"); // survives the rail look, which replaces the control
    expect(control().getAttribute("aria-label")).toBe("Expand sidebar");
    document.body.innerHTML = "";
    s = await mountMarkup("600px", markup);
    expect(placed().hidden).toBe(true);
  });

  it("the shell's own toggle at the bottom of the sidebar is an entry with text, icon only in the rail", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="sidebar-header">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);
    const own = $<HTMLElement & { collapsed: boolean; updateComplete: Promise<boolean> }>(s, ".sidebar-toggle-button");
    expect(own.textContent).toBe("Collapse sidebar");
    expect(own.collapsed).toBe(false);
    own.shadowRoot!.querySelector("button")!.click();
    await s.updateComplete;
    await own.updateComplete;
    expect(s.sidebarCollapsed).toBe(true);
    expect(own.collapsed).toBe(true);
    expect(own.shadowRoot!.querySelector(".label")!.classList.contains("sr-only")).toBe(true);
    expect(own.shadowRoot!.querySelector("button")!.getAttribute("aria-expanded")).toBe("false");
  });

  it("the own toggle is one more row of the footer nav: the gap of the items, a menu trigger in a line with them", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="sidebar-header">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav>
      <bk-nav slot="sidebar-footer" label="Account"><bk-nav-item href="#s" icon="settings">Settings</bk-nav-item>
        <bk-menu label="Appearance"><bk-nav-item slot="trigger" icon="contrast">Appearance</bk-nav-item><bk-menu-item type="radio" value="dark">Dark</bk-menu-item></bk-menu></bk-nav><p>x</p></bk-shell-app>`);
    await settled(s);
    const link = (el: Element) => el.shadowRoot!.querySelector(".link")!.getBoundingClientRect();
    const [settings, appearance] = [...s.querySelectorAll("[slot=sidebar-footer] bk-nav-item")].map(link);
    const own = link($(s, ".sidebar-toggle-button"));
    expect(appearance.left).toBe(settings.left);
    expect(appearance.width).toBe(settings.width);
    expect(own.left).toBe(settings.left);
    expect(own.width).toBe(settings.width);
    expect(own.top - appearance.bottom).toBe(appearance.top - settings.bottom);
  });

  it("a workspace is one flat surface: no page padding without a sidebar, the panels of the split on the content ground", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><bk-brand slot="header">App</bk-brand><bk-split><bk-panel heading="List">a</bk-panel><bk-panel heading="Detail">b</bk-panel></bk-split></bk-shell-app>`);
    await settled(s);
    expect(s.workspace).toBe(true);
    const main = s.shadowRoot!.querySelector("main")!;
    expect(getComputedStyle(main).paddingInlineStart).toBe("0px");
    expect(getComputedStyle(main).paddingInlineEnd).toBe("0px");
    const colour = (token: string) => { const p = document.createElement("span"); p.style.color = `var(${token})`; s.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
    const panel = s.querySelector("bk-panel")!;
    expect(getComputedStyle(panel.shadowRoot!.querySelector(".panel") ?? panel).backgroundColor).toBe(colour("--bk-layer-base-bg"));
  });

  it("below the breakpoint the sidebar brand goes to the header, unless the header has its own start", async () => {
    let s = await mountMarkup("600px", `<bk-shell-app><span slot="sidebar-header" id="brand">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);
    const slot = (sel: string) => s.shadowRoot!.querySelector<HTMLSlotElement>(sel);
    expect(slot(".header slot[name=sidebar-header]")!.assignedElements()[0].id).toBe("brand");
    expect(slot(".drawer-head slot[name=sidebar-header]")).toBeNull();
    document.body.innerHTML = "";
    s = await mountMarkup("600px", `<bk-shell-app><span slot="header">Top</span><span slot="sidebar-header" id="brand">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);
    expect(slot(".header slot[name=sidebar-header]")).toBeNull();
    expect(slot(".drawer-head slot[name=sidebar-header]")!.assignedElements()[0].id).toBe("brand");
  });

  it("aside: data-aside-toggle docks it, sets aria-expanded, fires toggle and persists", async () => {
    const markup = `<bk-shell-app persist-key="${KEY}"><button slot="header-end" data-aside-toggle>Details</button>
      <div slot="aside">Panel</div><p>Content</p></bk-shell-app>`;
    const s = await mountMarkup("1400px", markup);
    const trigger = s.querySelector("button")!;
    expect($(s, "aside")).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    const regions: string[] = [];
    s.addEventListener("toggle", (e) => regions.push((e as ShellAppToggleEvent).region));
    trigger.click();
    await s.updateComplete;
    expect(s.asideOpen).toBe(true);
    const aside = $(s, "aside");
    expect(aside.getAttribute("aria-label")).toBe("Side panel");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(regions).toEqual(["aside"]);
    expect(localStorage.getItem(`bk:app-shell:${KEY}.aside`)).toBe("true");
  });

  describe("aside-resizable", () => {
    const resizable = (attrs = "") => mountMarkup("1400px", `<bk-shell-app aside-open aside-resizable ${attrs}>
      <div slot="aside">Panel</div><p>Content</p></bk-shell-app>`);
    const pointer = (target: EventTarget, type: string, x: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: 10, pointerId: 7, button: 0, bubbles: true, composed: true, cancelable: true }));
    const width = (s: BkShellApp) => $(s, "aside").getBoundingClientRect().width;
    const handleOf = (s: BkShellApp) => $(s, ".aside-resize");

    it("has no edge without the attribute, a separator on the aside line with it", async () => {
      const plain = await mountMarkup("1400px", `<bk-shell-app aside-open><div slot="aside">Panel</div><p>x</p></bk-shell-app>`);
      expect($(plain, ".aside-resize")).toBeNull();
      document.body.innerHTML = "";
      const s = await resizable();
      const handle = handleOf(s);
      expect(handle.getAttribute("role")).toBe("separator");
      expect(handle.getAttribute("aria-orientation")).toBe("vertical");
      expect(handle.getAttribute("aria-label")).toBe("Resize side panel");
      expect(handle.getAttribute("aria-controls")).toBe("aside");
      expect(handle.getAttribute("aria-valuenow")).toBe("320");
      expect(handle.getAttribute("aria-valuemin")).toBe("240");
      expect(handle.getAttribute("aria-valuemax")).toBe("640");
      const box = handle.getBoundingClientRect();
      expect(box.left + box.width / 2).toBeCloseTo($(s, "aside").getBoundingClientRect().left, 0);
    });

    it("a click on the edge without movement opens a menu: Wider steps the width, no drag needed", async () => {
      const s = await resizable();
      const edge = handleOf(s);
      const before = width(s);
      pointer(edge, "pointerdown", 100);
      pointer(edge, "pointerup", 100);
      edge.dispatchEvent(new MouseEvent("click", { detail: 1, clientX: 100, clientY: 10, bubbles: true, composed: true }));
      await settled(s);
      const menu = $<HTMLElement & { updateComplete: Promise<unknown>; open: boolean; items: (HTMLElement & { value: string })[] }>(s, "bk-menu-context");
      await menu.updateComplete;
      await frame();
      expect(menu.open).toBe(true);
      expect(menu.items.map((i) => i.value)).toEqual(["wider", "narrower", "reset"]);
      menu.items[0].click();
      await settled(s);
      await frames(2);
      expect(width(s)).toBeCloseTo(before + 64, 0);
    });

    it("dragging the edge resizes within min and max, fires resize and persists", async () => {
      const s = await resizable(`persist-key="${KEY}"`);
      const sizes: number[][] = [];
      s.addEventListener("resize", (e) => sizes.push((e as unknown as CustomEvent<{ sizes: number[] }>).detail.sizes));
      const x = handleOf(s).getBoundingClientRect().left + 4;
      pointer(handleOf(s), "pointerdown", x);
      expect(s.hasAttribute("resizing")).toBe(true);
      pointer(window, "pointermove", x - 100);
      await frames(2);
      await s.updateComplete;
      expect(width(s)).toBe(420);
      pointer(window, "pointermove", x - 1000);
      await frames(2);
      await s.updateComplete;
      expect(width(s)).toBe(640);
      pointer(window, "pointerup", x - 1000);
      await s.updateComplete;
      expect(s.hasAttribute("resizing")).toBe(false);
      expect(sizes).toHaveLength(2);
      for (const pair of sizes) expect(pair[0] + pair[1]).toBeCloseTo(1, 6);
      expect(sizes[1][1]).toBeGreaterThan(sizes[0][1]);
      expect(handleOf(s).getAttribute("aria-valuenow")).toBe("640");
      expect(localStorage.getItem(`bk:app-shell:${KEY}.aside-width`)).toBe("640");
      // Too narrow: held at the minimum.
      const x2 = handleOf(s).getBoundingClientRect().left + 4;
      pointer(handleOf(s), "pointerdown", x2);
      pointer(window, "pointermove", x2 + 1000);
      await frames(2);
      pointer(window, "pointerup", x2 + 1000);
      await s.updateComplete;
      expect(width(s)).toBe(240);
    });

    it("keeps the width of the region on the region: the content of the page does not inherit it", async () => {
      const s = await mountMarkup("1400px", `<bk-shell-app aside-open aside-resizable><div slot="nav-panel">Nav</div>
        <div slot="aside">Panel</div><p id="content">Content</p></bk-shell-app>`);
      s.asideWidth = 420;
      s.navPanelWidth = 300;
      await s.updateComplete;
      expect(width(s)).toBe(420);
      expect($(s, ".nav-panel").getBoundingClientRect().width).toBe(300);
      const content = getComputedStyle(s.querySelector("#content")!);
      expect(content.getPropertyValue("--_bk-shell-app-aw")).toBe("");
      expect(content.getPropertyValue("--_bk-shell-app-npw")).toBe("");
      // The overlay of a smaller screen has the same width.
      expect(getComputedStyle($(s, "bk-drawer.end")).getPropertyValue("--bk-drawer-size")).toContain("420px");
    });

    it("writes the scroll padding of the document only when it changes", async () => {
      const s = await resizable();
      const replace = vi.spyOn(CSSStyleSheet.prototype, "replaceSync");
      const writes = () => replace.mock.calls.filter(([css]) => css.startsWith(":root")).length;
      s.asideWidth = 420;
      await s.updateComplete;
      expect(width(s)).toBe(420);
      expect(writes()).toBe(0);
      s.append(Object.assign(document.createElement("div"), { slot: "statusbar", textContent: "Ready" }));
      await vi.waitFor(() => expect(writes()).toBe(1));
      replace.mockRestore();
    });

    it("Escape during a drag restores the width and stores nothing", async () => {
      const s = await resizable(`persist-key="${KEY}"`);
      const x = handleOf(s).getBoundingClientRect().left + 4;
      pointer(handleOf(s), "pointerdown", x);
      pointer(window, "pointermove", x - 80);
      await frames(2);
      await s.updateComplete;
      expect(width(s)).toBe(400);
      await userEvent.keyboard("{Escape}");
      await s.updateComplete;
      expect(width(s)).toBe(320);
      expect(s.asideWidth).toBeUndefined();
      expect(s.hasAttribute("resizing")).toBe(false);
      expect(localStorage.getItem(`bk:app-shell:${KEY}.aside-width`)).toBeNull();
    });

    it("keyboard: arrows move the edge, Shift larger, Home/End to the limits, Enter back to the default", async () => {
      const s = await resizable();
      const handle = handleOf(s);
      handle.focus();
      await userEvent.keyboard("{ArrowLeft}");
      await s.updateComplete;
      expect(width(s)).toBe(336);
      await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
      await s.updateComplete;
      expect(width(s)).toBe(272);
      await userEvent.keyboard("{End}");
      await s.updateComplete;
      expect(width(s)).toBe(640);
      expect(handle.getAttribute("aria-valuenow")).toBe("640");
      await userEvent.keyboard("{Home}");
      await s.updateComplete;
      expect(width(s)).toBe(240);
      await userEvent.keyboard("{Enter}");
      await s.updateComplete;
      expect(s.asideWidth).toBeUndefined();
      expect(width(s)).toBe(320);
    });

    it("restores the stored width; aside-width and the tokens set the start and the limits", async () => {
      localStorage.setItem(`bk:app-shell:${KEY}.aside-width`, "500");
      const s = await resizable(`persist-key="${KEY}" aside-width="400"`);
      expect(width(s)).toBe(500);
      document.body.innerHTML = "";
      localStorage.removeItem(`bk:app-shell:${KEY}.aside-width`);
      const t = await resizable(`aside-width="400" style="--bk-app-aside-min: 320px; --bk-app-aside-max: 480px"`);
      expect(width(t)).toBe(400);
      expect(handleOf(t).getAttribute("aria-valuemax")).toBe("480");
      handleOf(t).focus();
      await userEvent.keyboard("{Home}");
      await t.updateComplete;
      expect(width(t)).toBe(320);
    });

    it("the overlay drawer takes the width too; no edge there", async () => {
      const s = await mountMarkup("1000px", `<bk-shell-app aside-open aside-resizable aside-width="380"><div slot="aside">Panel</div><p>x</p></bk-shell-app>`);
      expect(s.asideOverlay).toBe(true);
      expect($(s, ".aside-resize")).toBeNull();
      expect(getComputedStyle(drawer(s, "end")).getPropertyValue("--bk-drawer-size")).toContain("380px");
    });
  });

  describe("nav-panel", () => {
    /** The inner button of the toggle: bk-button forwards its ARIA there. */
    const inner = (s: BkShellApp) => s.querySelector("#toggle")!.shadowRoot!.querySelector("button")!;
    const panel = (width: string, attrs = "") => mountMarkup(width, `<bk-shell-app ${attrs}><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav>
      <div slot="nav-panel" id="tree">Tree <a href="#page">Page</a></div>
      <bk-button variant="ghost" data-nav-panel-toggle id="toggle"></bk-button><p>Content</p></bk-shell-app>`);

    it("is a column between the sidebar and the content; the toggle hides it, fires toggle and persists", async () => {
      const s = await panel("1400px", `persist-key="${KEY}"`);
      const column = $(s, ".nav-panel");
      expect((column.querySelector("slot") as HTMLSlotElement).assignedElements()[0].id).toBe("tree");
      const sidebar = $(s, ".sidebar").getBoundingClientRect();
      const content = $(s, ".content").getBoundingClientRect();
      const box = column.getBoundingClientRect();
      expect(box.left).toBe(sidebar.right);
      expect(content.left).toBe(box.right);
      const toggle = s.querySelector<HTMLElement & { icon: string; label: string; updateComplete: Promise<unknown> }>("#toggle")!;
      await toggle.updateComplete;
      expect(inner(s).getAttribute("aria-expanded")).toBe("true");
      expect(toggle.icon).toBe("sidebar-collapse");
      expect(toggle.label).toBe("Hide navigation panel");
      const events: string[] = [];
      s.addEventListener("toggle", (e) => events.push(`${(e as ShellAppToggleEvent).region}:${(e as ShellAppToggleEvent).newState}`));
      toggle.click();
      await s.updateComplete;
      expect(s.navPanelCollapsed).toBe(true);
      expect(s.hasAttribute("nav-panel-collapsed")).toBe(true);
      expect($(s, ".nav-panel")).toBeNull();
      await toggle.updateComplete;
      expect(inner(s).getAttribute("aria-expanded")).toBe("false");
      expect(toggle.label).toBe("Show navigation panel");
      expect(events).toEqual(["nav-panel:closed"]);
      expect(localStorage.getItem(`bk:app-shell:${KEY}.nav-panel`)).toBe("true");
      // The rail of the sidebar does not change the panel.
      s.toggleSidebar(true);
      await s.updateComplete;
      expect(s.navPanelCollapsed).toBe(true);
      const again = await panel("1400px", `persist-key="${KEY}"`);
      expect(again.navPanelCollapsed).toBe(true);
    });

    it("the edge after the panel lies over sticky parts of the content in its whole height", async () => {
      const size = [innerWidth, innerHeight] as const;
      await page.viewport(1400, 800);
      onTestFinished(() => page.viewport(...size));
      const s = await panel("1400px");
      // A sticky band of the page (`bk-page-section` uses the level below the header) that reaches over the edge.
      s.querySelector("p")!.style.cssText = "position: relative; z-index: 9; margin-inline: -100px; height: 100px";
      const edge = $(s, ".nav-panel-resize"), box = edge.getBoundingClientRect(), band = s.querySelector("p")!.getBoundingClientRect();
      expect(band.left).toBeLessThan(box.left);
      for (const x of [box.left + 1, box.right - 1]) expect(s.shadowRoot!.elementFromPoint(x, band.top + 10)).toBe(edge);
    });

    it("the edge after the panel changes its width by keyboard, fires resize and persists; Enter resets it", async () => {
      const s = await panel("1400px", `persist-key="${KEY}"`);
      const edge = $(s, ".nav-panel-resize");
      expect(edge.getAttribute("role")).toBe("separator");
      expect(edge.getAttribute("aria-label")).toBe("Resize navigation panel");
      const start = $(s, ".nav-panel").getBoundingClientRect().width;
      const events: { region: string; sizes: number[] }[] = [];
      s.addEventListener("resize", (e) => events.push((e as unknown as CustomEvent<{ region: string; sizes: number[] }>).detail));
      edge.focus();
      await userEvent.keyboard("{ArrowRight}");
      await s.updateComplete;
      expect(s.navPanelWidth).toBe(Math.round(start + 16));
      expect($(s, ".nav-panel").getBoundingClientRect().width).toBe(start + 16);
      expect(events.at(-1)!.region).toBe("nav-panel");
      expect(events.at(-1)!.sizes[0]).toBeLessThan(0.5);
      expect(localStorage.getItem(`bk:app-shell:${KEY}.nav-panel-width`)).toBe(String(Math.round(start + 16)));
      await userEvent.keyboard("{End}");
      await s.updateComplete;
      expect($(s, ".nav-panel").getBoundingClientRect().width).toBe(480);
      await userEvent.keyboard("{Enter}");
      await s.updateComplete;
      expect(s.navPanelWidth).toBeUndefined();
      expect($(s, ".nav-panel").getBoundingClientRect().width).toBe(start);
    });

    it("--bk-app-frame-scheme: dark puts the header and the sidebar in the dark scheme; the content keeps the scheme of the page", async () => {
      const s = await panel("1400px");
      s.style.setProperty("--bk-app-frame-scheme", "dark");
      s.style.setProperty("color-scheme", "light");
      const css = (sel: string) => getComputedStyle($(s, sel));
      expect(css(".header").colorScheme).toBe("dark");
      expect(css(".sidebar").colorScheme).toBe("dark");
      expect(css(".content").colorScheme).toBe("light");
      expect(css(".nav-panel").colorScheme).toBe("light");
      // A dark background with a light text in the frame, a light background in the content.
      const light = (c: string) => Number(/oklch\(([\d.]+)/.exec(c)?.[1] ?? /rgba?\((\d+)/.exec(c)![1]) > (c.startsWith("oklch") ? 0.5 : 128);
      expect(light(css(".header").backgroundColor)).toBe(false);
      expect(light(css(".header").color)).toBe(true);
      expect(light(css(".content").backgroundColor)).toBe(true);
    });

    it("without content there is no column, and the shell hides the toggle", async () => {
      const s = await mountMarkup("1400px", `<bk-shell-app><span slot="header">Brand</span>
        <bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav>
        <bk-button variant="ghost" data-nav-panel-toggle id="toggle"></bk-button><p>Content</p></bk-shell-app>`);
      expect($(s, ".nav-panel")).toBeNull();
      expect(s.querySelector<HTMLElement>("#toggle")!.hidden).toBe(true);
    });

    it("a panel in the drawer has the surface of the drawer, from edge to edge: no box in a box", async () => {
      const s = await mountMarkup("600px", `<bk-shell-app data-theme="dark"><span slot="header">Brand</span>
        <bk-panel slot="nav-panel" heading="Pages"><p>Tree</p></bk-panel><p>Content</p></bk-shell-app>`);
      s.toggleNavPanel(true);
      await settled(s);
      const dialog = drawerDialog(s, "nav-panel-drawer"), panel = s.querySelector("bk-panel")!;
      const box = panel.shadowRoot!.querySelector(".panel")!, outer = dialog.getBoundingClientRect();
      await vi.waitFor(() => expect(box.getBoundingClientRect().width).toBe(dialog.clientWidth));
      expect(box.getBoundingClientRect().bottom).toBeCloseTo(outer.bottom, 0);
      // The level of the lightness: a box in the drawer is one step lighter. The browser rounds the chroma of the two in its own way.
      const lightness = (el: Element) => Number(/oklch\(([\d.]+)/.exec(getComputedStyle(el).backgroundColor)![1]);
      expect(lightness(box)).toBe(lightness(dialog));
      expect(lightness(panel.shadowRoot!.querySelector(".header")!)).toBe(lightness(dialog));
    });

    it("the close icon of the drawer ends on the edge of the icon in the head of the panel", async () => {
      const s = await mountMarkup("600px", `<bk-shell-app><span slot="header">Brand</span><bk-panel slot="nav-panel" heading="Pages">
        <bk-button slot="actions" variant="ghost" size="sm" icon="add" label="New page"></bk-button><p>Tree</p></bk-panel><p>Content</p></bk-shell-app>`);
      s.toggleNavPanel(true);
      await settled(s);
      const end = (button: Element) => button.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect().right;
      const close = s.shadowRoot!.querySelector(".nav-panel-drawer .drawer-head bk-button")!;
      await vi.waitFor(() => expect(Math.abs(end(close) - end(s.querySelector("bk-panel bk-button")!))).toBeLessThanOrEqual(2)); // the small button in the panel has another inset
    });

    it("below the breakpoint it is a drawer of its own; a followed link closes it", async () => {
      const s = await panel("600px");
      expect($(s, ".nav-panel")).toBeNull();
      const toggle = s.querySelector<HTMLElement>("#toggle")!;
      expect(inner(s).getAttribute("aria-haspopup")).toBe("dialog");
      toggle.click();
      await s.updateComplete;
      const d = drawerDialog(s, "nav-panel-drawer");
      expect(d.open).toBe(true);
      expect(d.getAttribute("aria-label")).toBe("Navigation panel");
      expect(drawerDialog(s, "start:not(.nav-panel-drawer)").open).toBe(false);
      expect(inner(s).getAttribute("aria-expanded")).toBe("true");
      s.querySelector<HTMLAnchorElement>("#tree a")!.click();
      await s.updateComplete;
      expect(d.open).toBe(false);
      expect(s.navPanelCollapsed).toBe(false);
    });
  });

  it("aside below aside-breakpoint opens as an overlay drawer", async () => {
    const s = await mountMarkup("1000px", `<bk-shell-app aside-open><button slot="header-end" data-aside-toggle>Details</button>
      <div slot="aside">Panel</div><p>Content</p></bk-shell-app>`);
    expect(s.asideOverlay).toBe(true);
    expect($(s, "aside")).toBeNull(); // not docked
    const trigger = s.querySelector("button")!;
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    trigger.click();
    await s.updateComplete;
    const d = drawerDialog(s, "end");
    expect(d.open).toBe(true);
    expect(d.matches(":modal")).toBe(true);
    expect(d.getAttribute("aria-label")).toBe("Side panel");
    expect(deepActiveElement()).toBe(drawer(s, "end").querySelector("bk-button")!.shadowRoot!.querySelector("button"));
    expect((drawer(s, "end").querySelector("slot[name=aside]") as HTMLSlotElement).assignedElements()[0].textContent).toBe("Panel");
    await userEvent.keyboard("{Escape}");
    await s.updateComplete;
    expect(d.open).toBe(false);
    expect(s.asideVisible).toBe(false);
  });

  it("the sticky offsets are right from the first render, before the header is measured", async () => {
    const host = document.createElement("div");
    host.style.width = "1200px";
    host.innerHTML = `<bk-shell-app><span slot="header">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`;
    document.body.append(host);
    const s = host.querySelector("bk-shell-app")!;
    await s.updateComplete;
    expect(getComputedStyle($(s, ".sidebar")).top).toBe(getComputedStyle($(s, ".header")).height);
  });

  it("--bk-shell-app-sticky-top is the header height; banner, status bar and frame width", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-frame-width: 1000px"><span slot="banner">Notice</span><span slot="header">Brand</span>
      <div id="probe" style="height: var(--bk-shell-app-sticky-top)"></div><span slot="statusbar">Ready</span></bk-shell-app>`);
    await settled();
    expect(s.querySelector("#probe")!.getBoundingClientRect().height).toBe($(s, "header").getBoundingClientRect().height);
    expect($(s, ".banner").hidden).toBe(false);
    expect($(s, ".statusbar").hidden).toBe(false);
    expect($(s, ".header-inner").getBoundingClientRect().width).toBe(1000);
  });

  it("--bk-shell-app-sticky-bottom is the height of the status bar and the bottom bar, and 0px without them", async () => {
    const probe = `<div id="probe" style="block-size: var(--bk-shell-app-sticky-bottom)"></div>`;
    const nav = `<bk-nav slot="nav"><bk-nav-item href="#a">A</bk-nav-item><bk-nav-item href="#b">B</bk-nav-item></bk-nav>`;
    const height = (s: BkShellApp) => s.querySelector("#probe")!.getBoundingClientRect().height;
    const bars = await mountMarkup("390px", `<bk-shell-app nav-placement="bottom">${nav}${probe}<span slot="statusbar">Ready</span></bk-shell-app>`);
    await frames(3);
    const sum = $(bars, ".statusbar").getBoundingClientRect().height + $(bars, ".bottom-nav").getBoundingClientRect().height;
    expect(sum).toBeGreaterThan(40);
    expect(height(bars)).toBe(sum);
    const plain = await mountMarkup("1200px", `<bk-shell-app nav-placement="bottom">${nav}${probe}</bk-shell-app>`);
    await frames(3);
    expect(height(plain)).toBe(0);
    expect(getComputedStyle(plain.querySelector("#probe")!).getPropertyValue("--bk-shell-app-sticky-bottom").trim()).toBe("0px");
    // In a workspace the content scrolls above the bars.
    const work = await mountMarkup("1200px", `<bk-shell-app><bk-split>${probe}<div>b</div></bk-split><span slot="statusbar">Ready</span></bk-shell-app>`);
    await frames(3);
    expect(getComputedStyle(work.querySelector("#probe")!).getPropertyValue("--bk-shell-app-sticky-bottom").trim()).toBe("0px");
  });

  it("--bk-app-header-width keeps the header content in that width, in the middle", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-header-width: 1000px"><span slot="header" id="brand">Brand</span><p>x</p></bk-shell-app>`);
    await settled();
    const shell = s.getBoundingClientRect();
    expect(s.querySelector("#brand")!.getBoundingClientRect().left - shell.left).toBeCloseTo((shell.width - 1000) / 2, 0);
  });

  it("--bk-app-header-width leaves the header of a shell with a sidebar at the start", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-header-width: 1000px"><span slot="header" id="brand">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);
    await settled();
    expect(s.querySelector("#brand")!.getBoundingClientRect().left - s.getBoundingClientRect().left).toBeLessThan(120);
  });

  it("the header of a page without a sidebar has the page width by default, in line with the content", async () => {
    const s = await mountMarkup("1800px", `<bk-shell-app><span slot="header" id="brand">Brand</span><span slot="header-end" id="end">End</span><p>x</p></bk-shell-app>`);
    await settled();
    const content = $(s, ".main-inner").getBoundingClientRect();
    expect(content.width).toBeLessThan(1700);
    expect(s.querySelector("#brand")!.getBoundingClientRect().left).toBeCloseTo(content.left, 0);
    expect(s.querySelector("#end")!.getBoundingClientRect().right).toBeCloseTo(content.right, 0);
  });

  it("--bk-app-header-width: 100% makes the header of a page as wide as the window", async () => {
    const s = await mountMarkup("1800px", `<bk-shell-app style="--bk-app-header-width: 100%"><span slot="header" id="brand">Brand</span><p>x</p></bk-shell-app>`);
    await settled();
    expect(s.querySelector("#brand")!.getBoundingClientRect().left - s.getBoundingClientRect().left).toBeLessThan(120);
  });

  it("the header of a workspace without a sidebar has the full width", async () => {
    const s = await mountMarkup("1800px", `<bk-shell-app><span slot="header" id="brand">Brand</span><bk-pane><p>x</p></bk-pane></bk-shell-app>`);
    await settled();
    expect(s.workspace).toBe(true);
    expect(s.querySelector("#brand")!.getBoundingClientRect().left - s.getBoundingClientRect().left).toBeLessThan(120);
  });

  it("the links of a sites row in the banner start where the brand starts", async () => {
    const s = await mountMarkup("1800px", `<bk-shell-app><bk-shell-sites slot="banner"><a href="#a" id="site">Alpha</a></bk-shell-sites>
      <span slot="header" id="brand">Brand</span><p>x</p></bk-shell-app>`);
    await settled();
    const link = s.querySelector("#site")!;
    const text = link.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(link).paddingLeft);
    expect(text).toBeCloseTo(s.querySelector("#brand")!.getBoundingClientRect().left, 0);
    expect(text - s.getBoundingClientRect().left).toBeGreaterThan(200);
  });

  it("sidebar and aside end above the status bar", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="height: auto"><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p><span slot="statusbar">Ready</span></bk-shell-app>`);
    await settled();
    const bar = $(s, ".statusbar").getBoundingClientRect().height;
    const header = $(s, "header").getBoundingClientRect().height;
    expect(bar).toBeGreaterThan(0);
    expect($(s, ".sidebar").getBoundingClientRect().height).toBeCloseTo(window.innerHeight - header - bar, 0);
  });

  it("page padding with different sides: the footer takes only the inline padding", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-page-padding-block-start: 5px; --bk-app-page-padding-block-end: 7px; --bk-app-page-padding-inline: 9px; --bk-app-footer-padding-block: 3px">
      <span slot="header">Brand</span><p>x</p><span id="f" slot="footer">F</span></bk-shell-app>`);
    const main = getComputedStyle($(s, "main"));
    expect([main.paddingTop, main.paddingRight, main.paddingBottom, main.paddingLeft]).toEqual(["5px", "9px", "7px", "9px"]);
    const footer = getComputedStyle(s.querySelector("#f")!);
    expect([footer.paddingTop, footer.paddingRight, footer.paddingBottom, footer.paddingLeft]).toEqual(["3px", "9px", "3px", "9px"]);
  });

  it("a page without padding (full bleed) can keep its footer off the edge", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-page-padding-inline: 0px; --bk-app-footer-padding-inline: 24px">
      <span slot="header">Brand</span><p>x</p><span id="f" slot="footer">F</span></bk-shell-app>`);
    expect(getComputedStyle($(s, "main")).paddingLeft).toBe("0px");
    expect(getComputedStyle(s.querySelector("#f")!).paddingLeft).toBe("24px");
  });

  it("without a sidebar the footer runs across the window, its content in the frame; with one it stays under the content", async () => {
    let s = await mountMarkup("1400px", `<bk-shell-app style="--bk-app-footer-padding-inline: 0px"><span slot="header">Brand</span><p>x</p>
      <bk-page-section id="a" slot="footer" style="--bk-page-section-width-default: 1000px">Links</bk-page-section><bk-page-section id="b" slot="footer" style="--bk-page-section-width-default: 1000px">Legal</bk-page-section></bk-shell-app>`);
    await s.updateComplete;
    const bar = (id: string) => s.querySelector<HTMLElement>(`#${id}`)!;
    await (bar("b") as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
    // Each section is a band edge to edge, its content in its width, each with the footer line.
    expect($(s, ".footer").getBoundingClientRect().width).toBe(s.getBoundingClientRect().width);
    expect(bar("b").getBoundingClientRect().width).toBe(s.getBoundingClientRect().width);
    expect(bar("b").shadowRoot!.querySelector(".inner")!.getBoundingClientRect().width).toBe(1000);
    expect(getComputedStyle(bar("a")).borderTopWidth).toBe("1px");
    expect(getComputedStyle(bar("b")).borderTopWidth).toBe("1px");
    document.body.innerHTML = "";
    s = await mountMarkup("1400px", `<bk-shell-app><bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><p>x</p><span slot="footer">F</span></bk-shell-app>`);
    expect($(s, "[part=content] .footer")).not.toBeNull();
  });

  it("a nav that does not fit the header counts as narrow, and comes back when there is room", async () => {
    const items = Array.from({ length: 12 }, (_, i) => `<bk-nav-item href="#${i}">Navigation entry ${i}</bk-nav-item>`).join("");
    const host = document.createElement("div");
    host.style.width = "1600px";
    // A header as wide as the window: with the page width, more room around the shell gives the nav no room.
    host.innerHTML = `<bk-shell-app style="--bk-app-header-width: 100%"><span slot="header">Brand</span><bk-nav slot="nav" orientation="horizontal">${items}</bk-nav><p>x</p></bk-shell-app>`;
    document.body.append(host);
    const s = host.querySelector("bk-shell-app")!;
    await vi.waitFor(() => expect(s.narrow).toBe(true)); // far wider than the breakpoint, still too small for this nav
    expect($(s, ".nav")).toBeNull();
    host.style.width = "4000px";
    await vi.waitFor(() => expect(s.narrow).toBe(false));
    expect($(s, ".nav").scrollWidth).toBeLessThanOrEqual($(s, ".nav").clientWidth + 1);
    host.remove();
  });

  it("a page of sections: no page padding, the sections take it; other content keeps the page", async () => {
    const s = await mountMarkup("1100px", `<bk-shell-app style="--bk-app-page-padding-inline: 21px; --bk-app-page-padding-narrow: 7px"><span slot="header">Brand</span>
      <style>p { margin: 0 }</style><bk-page-section id="a">A</bk-page-section><bk-page-section id="b" width="full">B</bk-page-section></bk-shell-app>`);
    await settled();
    expect(s.sections).toBe(true);
    // a custom state, not an attribute: the host keeps the attributes of the server HTML
    expect(s.matches(":state(sections)")).toBe(true);
    expect(s.hasAttribute("sections")).toBe(false);
    const main = getComputedStyle($(s, "main"));
    expect([main.paddingTop, main.paddingLeft, main.paddingBottom]).toEqual(["0px", "0px", "0px"]);
    const b = s.querySelector<HTMLElement>("#b")!;
    expect(b.getBoundingClientRect().width).toBe(s.getBoundingClientRect().width);
    expect(getComputedStyle(b.shadowRoot!.querySelector(".inner")!).paddingLeft).toBe("21px");
    s.breakpoint = "xl";
    await vi.waitFor(() => expect(getComputedStyle(b.shadowRoot!.querySelector(".inner")!).paddingLeft).toBe("7px"));
    s.append(Object.assign(document.createElement("p"), { textContent: "loose" }));
    await vi.waitFor(() => expect(s.sections).toBe(false));
    expect(s.matches(":state(sections)")).toBe(false);
    expect(getComputedStyle($(s, "main")).paddingLeft).toBe("7px");
  });

  it("a page of sections stays one with a toast group or a dialog in the main slot: they show over the page", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app><span slot="header">Brand</span>
      <bk-page-section>A</bk-page-section><bk-toast-group></bk-toast-group><bk-dialog heading="Note">Text</bk-dialog></bk-shell-app>`);
    await settled();
    expect(s.sections).toBe(true);
    expect(s.querySelector("bk-page-section")!.getBoundingClientRect().width).toBe(s.getBoundingClientRect().width);
  });

  describe("the content of the header end", () => {
    const LONG = "backoffice.example.com · 192.0.2.10:8080 · updated at 14:02:11";
    const button = (id: string, label: string) => `<bk-button id="${id}" slot="header-end" icon="add" label="${label}" variant="ghost"></bk-button>`;
    const text = (attrs = "") => `<bk-text id="text" slot="header-end" variant="small" overflow="ellipsis" ${attrs}>${LONG}</bk-text>`;
    const rect = (s: BkShellApp, sel: string) => s.querySelector(sel)!.getBoundingClientRect();

    it("is in a size container: a button with collapse shows only its icon in a narrow header", async () => {
      const s = await mountMarkup("1000px", `<bk-shell-app><span slot="header">Brand</span>
        <bk-button id="add" slot="header-end" icon="add" label="New record" collapse="sm">New record</bk-button><p>x</p></bk-shell-app>`);
      await settled();
      expect(rect(s, "#add").width).toBeGreaterThan(80);
      s.parentElement!.style.width = "390px";
      await settled();
      expect(rect(s, "#add").width).toBe(rect(s, "#add").height);
    });

    for (const dir of ["ltr", "rtl"]) {
      it(`cuts a long text with overflow="ellipsis" before the brand and the buttons (${dir})`, async () => {
        const s = await mountMarkup("1200px", `<bk-shell-app dir="${dir}"><span id="brand" slot="header" style="white-space: nowrap">Tallyway console</span>
          ${text()}${button("add", "Add")}<p>x</p></bk-shell-app>`);
        await settled();
        const full = rect(s, "#text").width;
        const brand = rect(s, "#brand").width;
        const el = s.querySelector<HTMLElement>("#text")!;
        expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
        // The text is beside the button at the end, not in the middle of the free room.
        const gap = () => dir === "rtl" ? rect(s, "#text").left - rect(s, "#add").right : rect(s, "#add").left - rect(s, "#text").right;
        expect(gap()).toBeLessThan(20);
        const add = rect(s, "#add").width;
        s.parentElement!.style.width = "390px";
        await settled();
        const inner = $(s, ".header-inner");
        expect(inner.scrollWidth).toBeLessThanOrEqual(inner.clientWidth);
        expect(rect(s, "#text").width).toBeLessThan(full);
        expect(rect(s, "#text").width).toBeGreaterThan(100);
        expect(rect(s, "#brand").width).toBeCloseTo(brand, 0);
        expect(rect(s, "#add").width).toBe(add);
        s.parentElement!.style.width = "1200px";
        await settled();
        expect(rect(s, "#text").width).toBeCloseTo(full, 0);
      });
    }

    it("keeps the buttons in the header when there is no room for the text", async () => {
      const s = await mountMarkup("320px", `<bk-shell-app><span slot="header" style="white-space: nowrap; overflow: hidden">A long name of an app that fills the header</span>
        ${text()}${button("one", "One")}${button("two", "Two")}<p>x</p></bk-shell-app>`);
      await settled();
      const shell = s.getBoundingClientRect();
      expect(rect(s, "#one").right).toBeLessThanOrEqual(rect(s, "#two").left);
      expect(rect(s, "#two").right).toBeLessThanOrEqual(shell.right);
      expect(rect(s, "#one").width).toBe(rect(s, "#one").height);
    });

    it("does not cut the text while the header has room beside a nav", async () => {
      const s = await mountMarkup("1300px", `<bk-shell-app><span slot="header">Brand</span>
        <bk-nav slot="nav" orientation="horizontal"><bk-nav-item href="#a">Home</bk-nav-item><bk-nav-item href="#b">Records</bk-nav-item></bk-nav>
        ${text()}<p>x</p></bk-shell-app>`);
      await settled();
      const el = s.querySelector<HTMLElement>("#text")!;
      expect(s.narrow).toBe(false);
      expect(el.clientWidth).toBeGreaterThan(200);
      expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    });

    it("hides a text with data-header-priority as a whole", async () => {
      const s = await mountMarkup("390px", `<bk-shell-app><span slot="header">Brand</span>${text("data-header-priority")}${button("add", "Add")}<p>x</p></bk-shell-app>`);
      await settled();
      await vi.waitFor(() => expect(s.querySelector<HTMLElement>("#text")!.hidden).toBe(true));
    });
  });

  it("header priority: items give way lowest first while the header does not fit, and come back", async () => {
    const chip = (id: string, p: string) => `<div id="${id}" data-header-priority="${p}" style="width:200px;flex:none">${id}</div>`;
    const host = document.createElement("div");
    host.style.width = "1400px";
    host.innerHTML = `<bk-shell-app breakpoint="none"><span slot="header" style="flex:none;width:300px">Brand</span>
      <div slot="header-end" style="display:flex">${chip("low", "1")}${chip("mid", "2")}${chip("high", "3")}<div id="always" style="width:200px;flex:none">x</div></div><p>x</p></bk-shell-app>`;
    document.body.append(host);
    const s = host.querySelector("bk-shell-app")!;
    await settled();
    const shown = () => ["low", "mid", "high"].filter((id) => !host.querySelector<HTMLElement>(`#${id}`)!.hidden);
    expect(shown()).toEqual(["low", "mid", "high"]);
    host.style.width = "1000px"; // 300 + 4 × 200 plus gaps and padding: one item must go
    await vi.waitFor(() => expect(shown()).toEqual(["mid", "high"]));
    host.style.width = "900px";
    await vi.waitFor(() => expect(shown()).toEqual(["high"]));
    const inner = $(s, ".header-inner");
    expect(inner.scrollWidth).toBeLessThanOrEqual(inner.clientWidth + 1);
    host.style.width = "1400px";
    await vi.waitFor(() => expect(shown()).toEqual(["low", "mid", "high"]));
    expect(s.narrow).toBe(false);
    host.remove();
  });

  describe("header priority during a resize", () => {
    const markup = `<bk-shell-app breakpoint="none"><span slot="header" style="flex:none;width:300px">Brand</span>
      ${["low", "mid", "high"].map((id, i) => `<div slot="header-end" id="${id}" data-header-priority="${i + 1}" style="width:200px;flex:none">${id}</div>`).join("")}
      <div slot="header-end" id="always" style="width:200px;flex:none">x</div><p>x</p></bk-shell-app>`;
    const shown = (s: BkShellApp) => ["low", "mid", "high"].filter((id) => !s.querySelector<HTMLElement>(`#${id}`)!.hidden).join();
    const step = async (s: BkShellApp, width: number) => {
      s.parentElement!.style.width = `${width}px`;
      await frames(3);
    };

    it("writes no hidden attribute while the same items give way", async () => {
      const s = await mountMarkup("1000px", markup);
      await settled();
      await step(s, 990);
      expect(shown(s)).toBe("mid,high");
      let writes = 0;
      const seen = new MutationObserver((records) => (writes += records.length));
      seen.observe(s, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
      for (const width of [980, 970, 985, 1000]) await step(s, width);
      expect(shown(s)).toBe("mid,high");
      expect(writes).toBe(0);
      seen.disconnect();
    });

    it("shows the same items at each width as a shell that starts at this width", async () => {
      const widths = [1400, 1150, 1130, 1000, 900, 720, 500, 730, 910, 960, 1140, 1170, 1400];
      const fresh = new Map<number, string>();
      for (const width of new Set(widths)) {
        fresh.set(width, shown(await mountMarkup(`${width}px`, markup)));
        document.body.innerHTML = "";
      }
      expect(new Set(fresh.values()).size).toBe(4);
      const s = await mountMarkup("1400px", markup);
      for (const width of widths) {
        await step(s, width);
        expect(`${width}: ${shown(s)}`).toBe(`${width}: ${fresh.get(width)}`);
      }
    });

    it("shows an item again when another item gets smaller directly after a step", async () => {
      const s = await mountMarkup("1000px", markup);
      await settled();
      await step(s, 990);
      expect(shown(s)).toBe("mid,high");
      s.querySelector<HTMLElement>("#always")!.style.width = "20px";
      await frames(3);
      expect(shown(s)).toBe("low,mid,high");
    });
  });

  it("header priority: items give way before the brand name has to end with an ellipsis", async () => {
    const host = document.createElement("div");
    host.style.width = "1200px";
    host.innerHTML = `<bk-shell-app breakpoint="none"><bk-brand slot="header" href="#">A rather long application name</bk-brand>
      <div slot="header-end" style="display:flex"><div id="extra" data-header-priority style="width:200px;flex:none">extra</div></div><p>x</p></bk-shell-app>`;
    document.body.append(host);
    const brand = host.querySelector("bk-brand")!;
    const extra = host.querySelector<HTMLElement>("#extra")!;
    await settled();
    expect(extra.hidden).toBe(false);
    expect(brand.truncated).toBe(false);
    // The free room between name and item, less 100px: with the item the name would be cut, without it fits.
    const free = extra.getBoundingClientRect().left - brand.getBoundingClientRect().right;
    host.style.width = `${Math.floor(1200 - free - 100)}px`;
    await vi.waitFor(() => expect(extra.hidden).toBe(true));
    expect(brand.truncated).toBe(false);
    host.style.width = "1200px";
    await vi.waitFor(() => expect(extra.hidden).toBe(false));
    host.remove();
  });

  it("header priority: items give way before the nav moves to the drawer; an item the app hid stays hidden", async () => {
    const items = Array.from({ length: 6 }, (_, i) => `<bk-nav-item href="#${i}">Entry ${i}</bk-nav-item>`).join("");
    const host = document.createElement("div");
    host.style.width = "1600px";
    host.innerHTML = `<bk-shell-app breakpoint="none"><span slot="header">Brand</span><bk-nav slot="nav" orientation="horizontal">${items}</bk-nav>
      <div slot="header-end" style="display:flex"><div id="extra" data-header-priority style="width:240px;flex:none">extra</div><span id="own" data-header-priority hidden>own</span></div><p>x</p></bk-shell-app>`;
    document.body.append(host);
    const s = host.querySelector("bk-shell-app")!;
    await settled();
    const extra = host.querySelector<HTMLElement>("#extra")!;
    const navWidth = s.querySelector("bk-nav")!.scrollWidth;
    expect(extra.hidden).toBe(false);
    // Room for the nav, but not for the nav and the extra item.
    host.style.width = `${Math.ceil(navWidth + 200)}px`;
    await vi.waitFor(() => expect(extra.hidden).toBe(true));
    expect(s.narrow).toBe(false);
    expect(host.querySelector<HTMLElement>("#own")!.hidden).toBe(true);
    host.style.width = "1600px";
    await vi.waitFor(() => expect(extra.hidden).toBe(false));
    expect(host.querySelector<HTMLElement>("#own")!.hidden).toBe(true);
    host.remove();
  });

  it("the drawer parts stay public and modified link clicks keep the navigation drawer open", async () => {
    const s = await mount("600px");
    expect(drawer(s).getAttribute("exportparts")).toBe("dialog:drawer");
    s.showNavigation();
    await s.updateComplete;
    s.querySelector<BkNavItem>("bk-nav-item")!.shadowRoot!.querySelector("a")!.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ctrlKey: true }));
    await s.updateComplete;
    expect(drawerDialog(s).open).toBe(true);
    s.hideNavigation();
    await s.updateComplete;
    expect(drawerDialog(s).open).toBe(false);
  });

  it("one flat surface: no frame, radius or shadow around the content, a line between regions", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app aside-open><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><div slot="aside">Panel</div><p>x</p></bk-shell-app>`);
    const css = (sel: string) => getComputedStyle($(s, sel));
    const content = css("[part=content]");
    expect(content.borderTopWidth).toBe("0px");
    expect(content.borderLeftWidth).toBe("0px");
    expect(content.borderTopLeftRadius).toBe("0px");
    expect(content.boxShadow).toBe("none");
    // The content has the app background: one surface with the regions around it.
    expect(content.backgroundColor).toBe(getComputedStyle(s).backgroundColor);
    expect(css(".body").paddingRight).toBe("0px");
    expect(css(".header").borderBottomWidth).toBe("1px");
    expect(css(".header").borderBottomColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(css(".sidebar").borderRightWidth).toBe("1px");
    expect(css("aside").borderLeftWidth).toBe("1px");
    expect(css("aside").borderTopWidth).toBe("0px");
    expect($(s, "aside").getBoundingClientRect().right).toBe(s.getBoundingClientRect().right);
  });

  it("the document scrolls under the sticky header; sidebar and aside stay, content moves", async () => {
    const s = await mountMarkup("1400px", `<bk-shell-app aside-open><span slot="header">Brand</span>
      <bk-nav slot="sidebar"><bk-nav-item href="#a">A</bk-nav-item></bk-nav><div slot="aside">Panel</div>
      <div style="height: 3000px">x</div></bk-shell-app>`);
    const before = $(s, "[part=content]").getBoundingClientRect().top;
    window.scrollTo(0, 300);
    await frames(1);
    expect($(s, "[part=content]").getBoundingClientRect().top).toBe(before - 300);
    expect($(s, ".header").getBoundingClientRect().top).toBe(0);
    expect($(s, ".sidebar").getBoundingClientRect().top).toBe($(s, ".header").getBoundingClientRect().bottom);
    expect($(s, "aside").getBoundingClientRect().top).toBe($(s, ".header").getBoundingClientRect().bottom);
    window.scrollTo(0, 0);
  });
});

describe("bottom navigation (nav-placement=bottom)", () => {
  afterEach(() => (document.body.innerHTML = ""));

  async function bottom(width: string, attrs = "nav-placement=bottom") {
    const host = document.createElement("div");
    host.style.width = width;
    host.innerHTML = `<bk-shell-app ${attrs}>
      <span slot="header">Brand</span>
      <bk-nav slot="nav" orientation="horizontal">
        <bk-nav-item href="#home" icon="home" current>Home</bk-nav-item>
        <bk-nav-item href="#inbox" icon="inbox" count="3">Inbox</bk-nav-item>
        <bk-nav-item icon="settings">Settings</bk-nav-item>
      </bk-nav>
      <bk-nav slot="drawer" label="Account"><bk-nav-item href="#out" icon="logout">Sign out</bk-nav-item></bk-nav>
      <p>Content</p>
    </bk-shell-app>`;
    document.body.append(host);
    const shell = host.querySelector("bk-shell-app")!;
    await settled(host);
    await frame();
    await shell.updateComplete;
    return shell;
  }

  it("below the breakpoint the nav is a bar at the bottom: icon over label, one entry per item, current marked", async () => {
    const shell = await bottom("500px");
    const bar = $(shell, ".bottom-nav");
    expect(bar).toBeTruthy();
    expect(bar.getAttribute("aria-label")).toBe("Main navigation");
    const items = [...bar.querySelectorAll<HTMLElement>(".bn-item")];
    expect(items.map((i) => i.querySelector(".bn-label")!.textContent)).toEqual(["Home", "Inbox", "Settings"]);
    expect(items[0].getAttribute("aria-current")).toBe("page");
    expect(items[1].getAttribute("href")).toBe("#inbox");
    expect(items[2].tagName).toBe("BUTTON");
    expect(bar.querySelector(".bn-count")!.textContent).toBe("3");
    const r = items.map((i) => i.getBoundingClientRect());
    expect(Math.round(r[0].width)).toBe(Math.round(r[1].width));
    expect(r[0].top).toBeLessThan(r[0].bottom - 20);
    const icon = items[0].querySelector(".bn-icon")!.getBoundingClientRect();
    expect(icon.bottom).toBeLessThanOrEqual(items[0].querySelector(".bn-label")!.getBoundingClientRect().top + 1);
  });

  it("the drawer keeps the rest and no longer holds the nav; the bar sits below the page and nothing overlaps", async () => {
    await page.viewport(1280, 800);
    const shell = await bottom("500px");
    expect($(shell, ".toggle")).toBeTruthy();
    const slots = [...drawer(shell).querySelectorAll("slot")].map((s) => s.name);
    expect(slots).toContain("drawer");
    expect(slots).not.toContain("nav");
    const bar = $(shell, ".bottom-nav").getBoundingClientRect();
    const main = $(shell, "main").getBoundingClientRect();
    expect(bar.top).toBeGreaterThanOrEqual(main.bottom - 1);
  });

  it("without a nav the bar shows the first items of the sidebar, which stays in the drawer", async () => {
    const shell = await mount("500px", "nav-placement=bottom");
    const bar = $(shell, ".bottom-nav");
    expect([...bar.querySelectorAll(".bn-label")].map((l) => l.textContent)).toEqual(["Home", "Inbox"]);
    expect([...drawer(shell).querySelectorAll("slot")].map((s) => s.name)).toContain("sidebar");
  });

  it("wide shells keep the nav in the header and show no bar; default placement shows none", async () => {
    const wide = await bottom("1200px");
    expect($(wide, ".bottom-nav")).toBeNull();
    expect($(wide, ".nav")).toBeTruthy();
    document.body.innerHTML = "";
    const top = await bottom("500px", "");
    expect($(top, ".bottom-nav")).toBeNull();
  });

  it("follows changes of the items and a click acts on the real item", async () => {
    const shell = await bottom("500px");
    const items = [...shell.querySelectorAll<BkNavItem>("bk-nav slot, bk-nav-item")].filter((e) => e.localName === "bk-nav-item");
    const settings = items.find((i) => i.textContent === "Settings")!;
    let clicked = 0;
    settings.addEventListener("click", () => clicked++);
    $(shell, ".bottom-nav").querySelectorAll<HTMLElement>(".bn-item")[2].click();
    await shell.updateComplete;
    expect(clicked).toBeGreaterThan(0);
    items[0].removeAttribute("current");
    items[1].setAttribute("current", "");
    await frame();
    await shell.updateComplete;
    const marked = [...$(shell, ".bottom-nav").querySelectorAll(".bn-item")].map((i) => i.getAttribute("aria-current"));
    expect(marked).toEqual([null, "page", null]);
  });

  it("scroll padding keeps a focused element clear of the sticky bars, and is removed with the shell", async () => {
    const own = document.createElement("style");
    own.textContent = "html { scroll-padding-top: 3px; }";
    document.head.append(own);
    const s = await mountMarkup("1000px", `<bk-shell-app><span slot="header">Brand</span><div slot="statusbar">Status</div><p>x</p></bk-shell-app>`);
    await frames(3);
    await s.updateComplete;
    const root = getComputedStyle(document.documentElement);
    expect(parseFloat(root.scrollPaddingTop)).toBeGreaterThan(3);
    expect(parseFloat(root.scrollPaddingBottom)).toBeGreaterThan(0);
    // A stylesheet of the document holds the values: `<html>` gets no `style` attribute that a hydration could see.
    expect(document.documentElement.hasAttribute("style")).toBe(false);
    s.remove();
    expect(root.scrollPaddingTop).toBe("3px");
    expect(root.scrollPaddingBottom).toBe("auto");
    own.remove();
  });
});

describe("bk-shell-app header search, snap title, transitions and safe areas", () => {
  const withSearch = (width: string, extra = "") => mountMarkup(width, `<bk-shell-app ${extra}>
    <span slot="header" id="brand">Brand</span>
    <input slot="header" data-header-search type="search" aria-label="Search" id="field" />
    <span slot="search-scopes">Scopes</span>
    <p>Content</p>
  </bk-shell-app>`);

  it("a wide header shows the field and no search button", async () => {
    const s = await withSearch("1200px");
    expect($(s, ".search-toggle")).toBeNull();
    expect(getComputedStyle(s.querySelector("#field")!).display).not.toBe("none");
  });

  it("a search field in the header takes the width of a panel", async () => {
    const s = await withSearch("1200px");
    const field = s.querySelector<HTMLElement>("#field")!;
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--bk-width-panel)";
    s.append(probe);
    expect(field.getBoundingClientRect().width).toBe(probe.getBoundingClientRect().width);
    probe.remove();
  });

  it("a narrow header swaps the field for an icon; the icon opens the field with focus and a Cancel button", async () => {
    const s = await withSearch("500px");
    expect(s.narrow).toBe(true);
    const field = s.querySelector<HTMLInputElement>("#field")!;
    expect(getComputedStyle(field).display).toBe("none");
    $(s, ".search-toggle").shadowRoot!.querySelector("button")!.click();
    await s.updateComplete;
    await frame();
    expect(s.searchOpen).toBe(true);
    expect(s.hasAttribute("search-open")).toBe(true);
    expect(getComputedStyle(field).display).not.toBe("none");
    expect(document.activeElement).toBe(field);
    expect($(s, ".search-cancel")).not.toBeNull();
    expect($(s, ".search-scopes").hidden).toBe(false);
  });

  it("Cancel and Escape clear the field, close it and return focus to the icon button", async () => {
    const s = await withSearch("500px");
    const field = s.querySelector<HTMLInputElement>("#field")!;
    const open = async () => { $(s, ".search-toggle").shadowRoot!.querySelector("button")!.click(); await s.updateComplete; await frame(); };
    await open();
    field.value = "abc";
    let inputs = 0;
    field.addEventListener("input", () => inputs++);
    $(s, ".search-cancel").shadowRoot!.querySelector("button")!.click();
    await s.updateComplete;
    await frame();
    expect(field.value).toBe("");
    expect(inputs).toBe(1);
    expect(s.searchOpen).toBe(false);
    await open();
    field.value = "x";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true, cancelable: true }));
    await s.updateComplete;
    await frame();
    expect(field.value).toBe("");
    expect(s.searchOpen).toBe(false);
  });

  it("widening the shell closes the open search", async () => {
    const s = await withSearch("500px");
    s.searchOpen = true;
    await s.updateComplete;
    (s.parentElement as HTMLElement).style.width = "1200px";
    await frame();
    await frame();
    await s.updateComplete;
    expect(s.searchOpen).toBe(false);
  });

  it("a page header with snap shows its heading in the header once it is collapsed", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span>
      <bk-page-header heading="Orders" snap></bk-page-header><div style="height:3000px"></div></bk-shell-app>`);
    const title = $(s, ".title");
    expect(title.textContent).toBe("Orders");
    expect(title.classList.contains("shown")).toBe(false);
    window.scrollTo(0, 1500);
    await new Promise((r) => setTimeout(r, 200));
    await s.updateComplete;
    expect($(s, ".title").classList.contains("shown")).toBe(true);
    window.scrollTo(0, 0);
  });

  it("transitions names the content region while transition() runs", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app transitions><p>Page</p></bk-shell-app>`);
    const name = () => getComputedStyle($(s, "main")).viewTransitionName;
    expect(name()).toBe("none");
    const change = transition(() => undefined);
    await change;
    expect(name()).toBe("bk-content");
    await change.finished;
    expect(name()).toBe("none");
    const plain = await mount("1200px");
    const next = transition(() => undefined);
    expect(getComputedStyle($(plain, "main")).viewTransitionName).toBe("none");
    await next.finished;
  });

  it("the safe-area tokens pad the header and the status bar", async () => {
    const s = await mountMarkup("1200px", `<bk-shell-app style="--bk-safe-top: 20px; --bk-safe-bottom: 30px"><span slot="header">Brand</span><span slot="statusbar">Ready</span><p>Content</p></bk-shell-app>`);
    expect(parseFloat(getComputedStyle($(s, ".header")).paddingTop)).toBe(20);
    const bar = $(s, ".statusbar");
    expect(parseFloat(getComputedStyle(bar).paddingBottom)).toBeGreaterThanOrEqual(30);
  });
});

describe("bk-shell-app header fit, centred nav and nav below the header", () => {
  const entries = (n: number, label = "Entry") => Array.from({ length: n }, (_, i) => `<bk-nav-item href="#${i}">${label} ${i}</bk-nav-item>`).join("");
  const group = (label: string) => `<bk-nav-group label="${label}"><bk-nav-item href="#">One</bk-nav-item><div slot="panel">A panel</div></bk-nav-group>`;
  /** The header of an app with a brand, a search, a nav of six items, two groups and three dividers, and the actions at the end. */
  // The header is as wide as the window: these tests measure how its content fits a given width.
  const app = (end = 169) => `<bk-shell-app style="--bk-app-header-width: 100%">
    <span slot="header" id="brand" style="display:block;width:172px">Brand</span>
    <input slot="header" data-header-search type="search" aria-label="Search" id="field" />
    <bk-nav slot="nav" orientation="horizontal">${entries(2, "Models")}<bk-nav-divider></bk-nav-divider>${group("Collections")}${entries(2, "Makers")}
      <bk-nav-divider></bk-nav-divider>${group("Contests")}<bk-nav-divider></bk-nav-divider>${entries(2, "Shop")}</bk-nav>
    <div slot="header-end" id="end" style="width:${end}px">Actions</div>
    <p>Content</p>
  </bk-shell-app>`;
  const panelWidth = (s: BkShellApp) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--bk-width-panel)";
    s.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  };

  it("the search gets narrower before the nav moves to the drawer", async () => {
    const s = await mountMarkup("1366px", app());
    await settled();
    const field = s.querySelector<HTMLElement>("#field")!;
    expect(s.narrow).toBe(false);
    expect(field.getBoundingClientRect().width).toBeLessThan(panelWidth(s));
    const inner = $(s, ".header-inner");
    expect(inner.scrollWidth).toBeLessThanOrEqual(inner.clientWidth + 1);
  });

  it("measures again when the content of the header changes: hidden header-end content gives the nav its room back", async () => {
    const s = await mountMarkup("1366px", app(600));
    await vi.waitFor(() => expect(s.narrow).toBe(true));
    s.querySelector<HTMLElement>("#end")!.hidden = true;
    await vi.waitFor(() => expect(s.narrow).toBe(false));
    s.querySelector<HTMLElement>("#end")!.hidden = false;
    await vi.waitFor(() => expect(s.narrow).toBe(true));
  });

  it("measures again when a header item gets smaller", async () => {
    const s = await mountMarkup("1366px", app(600));
    await vi.waitFor(() => expect(s.narrow).toBe(true));
    s.querySelector<HTMLElement>("#end")!.style.width = "100px";
    await vi.waitFor(() => expect(s.narrow).toBe(false));
  });

  const centred = `<bk-shell-app breakpoint="none" style="--bk-app-nav-align: center">
    <span slot="header" id="brand" style="display:block;width:240px">Brand</span>
    <bk-nav slot="nav" orientation="horizontal">${entries(3)}</bk-nav>
    <div slot="header-end" style="width:80px">End</div>
    <p>Content</p>
  </bk-shell-app>`;
  const middle = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };

  it("--bk-app-nav-align: center puts the nav in the middle of the shell; without room it goes back to the row", async () => {
    const s = await mountMarkup("1400px", centred);
    await settled();
    const nav = s.querySelector("bk-nav")!;
    expect(s.matches(":state(nav-center)")).toBe(true);
    expect(Math.abs(middle(nav) - middle(s))).toBeLessThanOrEqual(1);
    // Room for brand, nav and end in a row, but not for a column of the brand's width on each side.
    const host = s.parentElement!;
    host.style.width = `${Math.ceil(nav.getBoundingClientRect().width + 240 + 80 + 140)}px`;
    await vi.waitFor(() => expect(s.matches(":state(nav-center)")).toBe(false));
    expect(s.narrow).toBe(false);
    const brand = s.querySelector("#brand")!.getBoundingClientRect();
    expect(nav.getBoundingClientRect().left - brand.right).toBeLessThan(40);
    host.style.width = "1400px";
    await vi.waitFor(() => expect(s.matches(":state(nav-center)")).toBe(true));
    expect(Math.abs(middle(nav) - middle(s))).toBeLessThanOrEqual(1);
  });

  it("without the knob the nav follows the brand", async () => {
    const s = await mountMarkup("1400px", centred.replace(` style="--bk-app-nav-align: center"`, ""));
    await settled();
    expect(s.matches(":state(nav-center)")).toBe(false);
    expect(middle(s.querySelector("bk-nav")!)).toBeLessThan(middle(s) - 100);
  });

  it("nav-placement=below puts the nav in a second row under the header row; the sticky offset includes it", async () => {
    const s = await mountMarkup("1366px", app().replace("<bk-shell-app ", `<bk-shell-app nav-placement="below" `));
    await settled();
    expect(s.narrow).toBe(false);
    const inner = $(s, ".header-inner").getBoundingClientRect();
    const row = $(s, ".nav-row").getBoundingClientRect();
    const header = $(s, "header").getBoundingClientRect();
    const nav = s.querySelector("bk-nav")!.getBoundingClientRect();
    expect(nav.top).toBeGreaterThanOrEqual(inner.bottom - 0.5);
    // Each row is as high as the header band; the line of the header is under the nav row.
    expect(inner.height).toBeCloseTo(header.height / 2, 0);
    expect(row.height + 1).toBeCloseTo(inner.height, 0);
    expect(row.width).toBeCloseTo(inner.width, 0);
    // The search keeps the width of a panel: the nav is not in its row.
    expect(s.querySelector("#field")!.getBoundingClientRect().width).toBe(panelWidth(s));
    expect(header.bottom).toBeGreaterThanOrEqual(row.bottom);
    const probe = document.createElement("div");
    probe.style.marginTop = "var(--bk-shell-app-sticky-top)";
    s.append(probe);
    expect(parseFloat(getComputedStyle(probe).marginTop)).toBeCloseTo(header.height, 0);
    probe.remove();
    expect(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)).toBeCloseTo(header.height, 0);
  });

  it("the line under the current item ends on the bottom edge of the header, in one row and in the row below", async () => {
    for (const placement of ["", "below"]) {
      const s = await mountMarkup("1366px", `<bk-shell-app ${placement ? `nav-placement="${placement}"` : ""}><span slot="header">Brand</span>
        <bk-nav slot="nav" orientation="horizontal"><bk-nav-item href="#a" current>Models</bk-nav-item><bk-nav-item href="#b">Makers</bk-nav-item></bk-nav></bk-shell-app>`);
      await settled();
      const link = s.querySelector("bk-nav-item")!.shadowRoot!.querySelector<HTMLElement>(".link")!;
      const line = getComputedStyle(link, "::before");
      const bottom = link.getBoundingClientRect().bottom - parseFloat(line.bottom);
      expect(bottom).toBeCloseTo($(s, "header").getBoundingClientRect().bottom, 0);
      s.remove();
    }
  });

  it("nav-placement=below: a nav that does not fit its row moves into the drawer", async () => {
    const s = await mountMarkup("1100px", `<bk-shell-app nav-placement="below" breakpoint="none" style="--bk-app-header-width: 100%"><span slot="header">Brand</span>
      <bk-nav slot="nav" orientation="horizontal">${entries(14, "Navigation entry")}</bk-nav><p>x</p></bk-shell-app>`);
    await vi.waitFor(() => expect(s.narrow).toBe(true));
    expect($(s, ".nav-row")).toBeNull();
    s.parentElement!.style.width = "4000px";
    await vi.waitFor(() => expect(s.narrow).toBe(false));
    expect($(s, ".nav-row .nav slot[name=nav]")).not.toBeNull();
  });
});

describe("bk-shell-app over server markup, the search at the end and the app tokens", () => {
  /** An app as a framework sends it from the server: the tags with their light DOM, no shadow roots. */
  const serverMarkup = (attrs = "") => `<bk-shell-app ${attrs}>
    <bk-brand slot="header" href="/">Backoffice</bk-brand>
    <input slot="header-end" data-header-search type="search" aria-label="Search" />
    <bk-button slot="header-end" variant="ghost" icon="notifications" label="Notifications"></bk-button>
    <bk-nav slot="nav" orientation="horizontal" label="Sections"><bk-nav-item href="#a" current>Orders</bk-nav-item><bk-nav-item href="#b">Customers</bk-nav-item></bk-nav>
    <bk-brand slot="sidebar-header" href="/">Backoffice</bk-brand>
    <bk-nav slot="sidebar"><bk-nav-item href="#home" icon="home" current>Home</bk-nav-item><bk-nav-item href="#inbox" icon="inbox">Inbox</bk-nav-item></bk-nav>
    <bk-page-section heading="Orders"><p>Content</p></bk-page-section>
  </bk-shell-app>`;

  /** Connects the markup at a width and returns the attribute changes in the light DOM. */
  async function connect(width: string, attrs = "") {
    const host = document.createElement("div");
    host.style.width = width;
    host.innerHTML = serverMarkup(attrs);
    // A change is a new value: an element that writes the value again (a reflected property) changes nothing for a hydration.
    const before = new Map([...host.querySelectorAll("*")].map((el) => [el, new Map(el.getAttributeNames().map((n) => [n, el.getAttribute(n)]))]));
    const changes: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target as Element;
        if (before.get(el)?.get(r.attributeName!) !== el.getAttribute(r.attributeName!)) changes.push(`${el.localName}[${r.attributeName}]`);
      }
    });
    observer.observe(host, { attributes: true, subtree: true });
    document.body.append(host);
    const s = host.querySelector("bk-shell-app")!;
    await settled(host);
    await frames(3);
    await settled(host);
    observer.disconnect();
    return { s, changes, host };
  }

  for (const width of ["390px", "1280px"]) {
    it(`connects over server markup at ${width} without a change of an attribute`, async () => {
      const { s, changes } = await connect(width);
      expect(changes).toEqual([]);
      expect(s.narrow).toBe(width === "390px");
      expect(s.matches(":state(narrow)")).toBe(width === "390px");
      const navs = [...s.querySelectorAll("bk-nav")];
      expect(navs.every((n) => n.drawer === (width === "390px"))).toBe(true);
      expect(navs.every((n) => n.matches(":state(drawer)") === (width === "390px"))).toBe(true);
    });
  }

  it("a rail adds no attribute either: navs and brands of the sidebar show the state collapsed", async () => {
    const { s, changes } = await connect("1280px", "sidebar-collapsed");
    expect(changes).toEqual([]);
    const nav = s.querySelector<BkNav>("bk-nav[slot=sidebar]")!;
    expect([nav.collapsed, nav.matches(":state(collapsed)"), nav.hasAttribute("collapsed")]).toEqual([true, true, false]);
    expect(s.querySelector<HTMLElement & { collapsed: boolean }>("bk-brand[slot=sidebar-header]")!.collapsed).toBe(true);
  });

  const endSearch = (width: string, breakpoint = "md") => mountMarkup(width, `<bk-shell-app breakpoint="${breakpoint}">
    <bk-brand slot="header" href="/" id="brand">Backoffice</bk-brand>
    <input slot="header-end" data-header-search type="search" aria-label="Search" id="field" />
    <bk-button slot="header-end" variant="ghost" icon="notifications" label="Notifications" id="bell"></bk-button>
    <p>Content</p>
  </bk-shell-app>`);

  it("a search in header-end stands before the end controls and takes the width of a panel", async () => {
    const s = await endSearch("1280px");
    const field = s.querySelector<HTMLElement>("#field")!;
    const bell = s.querySelector<HTMLElement>("#bell")!;
    const brand = s.querySelector<HTMLElement>("#brand")!;
    expect(field.getBoundingClientRect().right).toBeLessThanOrEqual(bell.getBoundingClientRect().left);
    expect(field.getBoundingClientRect().left).toBeGreaterThan(brand.getBoundingClientRect().right);
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--bk-width-panel)";
    s.append(probe);
    expect(field.getBoundingClientRect().width).toBe(probe.getBoundingClientRect().width);
    probe.remove();
  });

  it("a search in header-end gets narrower before the brand is cut", async () => {
    const s = await endSearch("460px", "none");
    await frames(3);
    const field = s.querySelector<HTMLElement>("#field")!;
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--bk-width-panel)";
    s.append(probe);
    const panel = probe.getBoundingClientRect().width;
    probe.remove();
    expect(s.narrow).toBe(false);
    expect(field.getBoundingClientRect().width).toBeLessThan(panel);
    const brand = s.querySelector<HTMLElement & { truncated: boolean }>("#brand")!;
    expect(brand.truncated).toBe(false);
    expect(field.getBoundingClientRect().left).toBeGreaterThan(brand.getBoundingClientRect().right);
  });

  it("below the breakpoint the icon of a search in header-end stands first in the end region; open, the field takes the row", async () => {
    const s = await endSearch("500px");
    expect(s.narrow).toBe(true);
    const field = s.querySelector<HTMLInputElement>("#field")!;
    expect(getComputedStyle(field).display).toBe("none");
    const toggle = $(s, ".header-end .search-toggle");
    expect(toggle).not.toBeNull();
    expect($(s, ".header-start + .search-toggle")).toBeNull();
    toggle.shadowRoot!.querySelector("button")!.click();
    await s.updateComplete;
    await frame();
    expect(document.activeElement).toBe(field);
    expect(getComputedStyle($(s, ".header-start")).display).toBe("none");
    expect(getComputedStyle(s.querySelector("#bell")!).display).toBe("none");
    expect($(s, ".header-end .search-cancel")).not.toBeNull();
    const row = $(s, ".header-inner").getBoundingClientRect();
    expect(field.getBoundingClientRect().width).toBeGreaterThan(row.width / 2);
  });

  it("Mod+K moves the focus into the header search; on a narrow screen it opens the search first", async () => {
    const wide = await endSearch("1280px");
    const field = wide.querySelector<HTMLInputElement>("#field")!;
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(document.activeElement).toBe(field);
    wide.parentElement!.remove();
    const narrow = await endSearch("500px");
    await userEvent.keyboard("{Control>}k{/Control}");
    await narrow.updateComplete;
    await frame();
    expect(narrow.searchOpen).toBe(true);
    expect(document.activeElement).toBe(narrow.querySelector("#field"));
  });

  it("the shortcut is in the registry while the header has a search; search-shortcut=none turns it off and the hint goes", async () => {
    const { getShortcut } = await import("../shortcuts.js");
    await import("./bk-kbd.js");
    const s = await mountMarkup("1280px", `<bk-shell-app>
      <bk-brand slot="header" href="/">Backoffice</bk-brand>
      <bk-input-search slot="header-end" data-header-search label="Search"><bk-kbd slot="end" shortcut="header-search"></bk-kbd></bk-input-search>
      <p>Content</p></bk-shell-app>`);
    const kbd = s.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>("bk-kbd")!;
    await kbd.updateComplete;
    expect(getShortcut("header-search")?.keys).toBe("Mod+K");
    expect(getShortcut("header-search")?.label).toBe("Go to search");
    expect(kbd.shadowRoot!.querySelectorAll("kbd").length).toBe(2);
    s.searchShortcut = "none";
    await s.updateComplete;
    await kbd.updateComplete;
    expect(getShortcut("header-search")).toBeUndefined();
    expect(kbd.matches(":state(empty)")).toBe(true);
    expect(getComputedStyle(kbd).display).toBe("none");
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(document.activeElement).not.toBe(s.querySelector("bk-input-search"));
    s.searchShortcut = "Mod+Shift+F";
    await s.updateComplete;
    expect(getShortcut("header-search")?.keys).toBe("Mod+Shift+F");
    s.parentElement!.remove();
    expect(getShortcut("header-search")).toBeUndefined();
  });

  it("header priority: an item gives way before the brand is cut on a phone", async () => {
    const s = await mountMarkup("390px", `<bk-shell-app>
      <bk-brand slot="header" href="/" id="brand">Backoffice console</bk-brand>
      <div slot="header-end" style="display:flex;gap:8px"><div id="extra" data-header-priority style="width:120px;flex:none">extra</div><div style="width:104px;flex:none">end</div></div>
      <bk-nav slot="sidebar"><bk-nav-item href="#home" icon="home">Home</bk-nav-item></bk-nav>
      <p>Content</p></bk-shell-app>`);
    const brand = s.querySelector<HTMLElement & { truncated: boolean }>("#brand")!;
    const extra = s.querySelector<HTMLElement>("#extra")!;
    await frames(3);
    expect(s.narrow).toBe(true);
    expect(extra.hidden).toBe(true);
    expect(brand.truncated).toBe(false);
    const name = brand.shadowRoot!.querySelector<HTMLElement>(".name")!;
    expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
  });

  /** The distance of the underline of the current item from the bottom of the nav row (px). */
  const underlineGap = (s: BkShellApp) => {
    const link = s.querySelector("bk-nav-item")!.shadowRoot!.querySelector(".link")!;
    const bar = link.getBoundingClientRect().bottom - parseFloat(getComputedStyle(link, "::before").bottom);
    return $(s, ".nav-row").getBoundingClientRect().bottom - bar;
  };
  const navBelow = (style = "") => mountMarkup("1366px", `<bk-shell-app nav-placement="below" style="${style}">
      <span slot="header">Brand</span>
      <bk-nav slot="nav" orientation="horizontal"><bk-nav-item href="#a" current>Orders</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);

  it("nav-placement=below: --bk-height-header-nav sets the height of the nav row", async () => {
    const plain = await navBelow();
    await settled();
    const gap = underlineGap(plain);
    plain.parentElement!.remove();
    const s = await navBelow("--bk-height-header-nav: 40px");
    await settled();
    const inner = $(s, ".header-inner").getBoundingClientRect();
    const row = $(s, ".nav-row").getBoundingClientRect();
    const header = $(s, "header").getBoundingClientRect();
    const probe = document.createElement("div");
    probe.style.marginTop = "calc(var(--bk-control-md) + var(--bk-space-5))";
    s.append(probe);
    const band = parseFloat(getComputedStyle(probe).marginTop);
    probe.style.marginTop = "var(--bk-shell-app-sticky-top)";
    const sticky = parseFloat(getComputedStyle(probe).marginTop);
    probe.remove();
    expect(row.height + 1).toBeCloseTo(40, 0);
    expect(inner.height).toBeCloseTo(band, 0);
    expect(header.height).toBeCloseTo(band + 40, 0);
    expect(sticky).toBeCloseTo(header.height, 0);
    // The underline of the current item stays on the line of the header.
    expect(underlineGap(s)).toBeCloseTo(gap, 0);
  });

  it("app tokens in :root reach the shell, also inside a scope root and on a shell with data-bk-scope", async () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`:root { --bk-app-header-bg: rgb(1, 2, 3); --bk-app-header-border: rgb(4, 5, 6); --bk-app-bg: rgb(7, 8, 9);
      --bk-app-region-padding: 21px; --bk-height-header: 70px; }`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    try {
      for (const markup of [
        `<bk-shell-app><span slot="header">Brand</span><p>x</p></bk-shell-app>`,
        `<div data-theme="dark"><bk-shell-app><span slot="header">Brand</span><p>x</p></bk-shell-app></div>`,
        `<bk-shell-app data-bk-scope><span slot="header">Brand</span><p>x</p></bk-shell-app>`,
      ]) {
        // Narrower than the page width: the header has the region padding.
        const s = await mountMarkup("1100px", markup);
        const header = $(s, "header");
        const cs = getComputedStyle(header);
        expect([cs.backgroundColor, cs.borderBottomColor, getComputedStyle(s).backgroundColor]).toEqual(["rgb(1, 2, 3)", "rgb(4, 5, 6)", "rgb(7, 8, 9)"]);
        expect(header.getBoundingClientRect().height).toBeCloseTo(70, 0);
        expect(getComputedStyle($(s, ".header-inner")).paddingInlineStart).toBe("21px");
        s.closest("div[style]")!.remove();
      }
    } finally {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((x) => x !== sheet);
    }
  });

  it("without app tokens the shell keeps its defaults", async () => {
    const s = await mountMarkup("1280px", `<bk-shell-app><span slot="header">Brand</span><bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav><p>x</p></bk-shell-app>`);
    const probe = document.createElement("div");
    probe.style.cssText = "margin-top: calc(var(--bk-control-md) + var(--bk-space-5)); padding-left: var(--bk-space-4); background: var(--bk-layer-base-bg); border-top: 1px solid var(--bk-line)";
    s.append(probe);
    const p = getComputedStyle(probe);
    const want = { h: parseFloat(p.marginTop), pad: p.paddingLeft, bg: p.backgroundColor, line: p.borderTopColor };
    probe.remove();
    const header = $(s, "header");
    expect(header.getBoundingClientRect().height).toBeCloseTo(want.h, 0);
    expect(getComputedStyle($(s, ".header-inner")).paddingInlineStart).toBe(want.pad);
    expect(getComputedStyle(s).backgroundColor).toBe(want.bg);
    expect(getComputedStyle(header).borderBottomColor).toBe(want.line);
  });
});

describe("bk-shell-app frameless buttons at the edges of the header", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("the icon of the menu button and the text of a ghost button at the end line up with the content, not their boxes", async () => {
    const s = await mount("600px");
    const content = s.querySelector("p")!.getBoundingClientRect();
    const toggleIcon = $<HTMLElement>(s, ".toggle").shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
    expect(Math.abs(toggleIcon.left - content.left)).toBeLessThanOrEqual(1);
    const end = document.createElement("bk-button");
    end.setAttribute("slot", "header-end");
    end.setAttribute("variant", "ghost");
    end.textContent = "English";
    s.append(end);
    await frames(3);
    await (end as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    const range = document.createRange();
    range.selectNodeContents(end);
    const text = range.getBoundingClientRect();
    expect(Math.abs(text.right - content.right)).toBeLessThanOrEqual(1);
    // An outline button keeps its box at the edge.
    end.setAttribute("variant", "outline");
    await frames(3);
    expect(Math.abs(end.getBoundingClientRect().right - content.right)).toBeLessThanOrEqual(1);
  });

  describe('header-placement="sidebar"', () => {
    const markup = (attrs = "") => `<bk-shell-app header-placement="sidebar" ${attrs}>
      <bk-brand slot="header" href="/" id="brand">Backoffice</bk-brand>
      <bk-input-text slot="header" data-header-search type="search" aria-label="Search" id="field"><bk-kbd slot="end" shortcut="header-search"></bk-kbd></bk-input-text>
      <bk-nav slot="sidebar"><bk-nav-item href="#home" icon="home">Home</bk-nav-item></bk-nav>
      <p>Content</p></bk-shell-app>`;
    const assigned = (s: BkShellApp, name: string) => s.shadowRoot!.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);

    it("puts the header slots at the top of the sidebar on a wide screen, with no header row; the field fills the sidebar", async () => {
      const s = await mountMarkup("1280px", markup());
      expect(s.getAttribute("header-placement")).toBe("sidebar");
      expect($(s, "header")).toBeNull();
      const head = $(s, ".sidebar .sidebar-header");
      expect(head.hidden).toBe(false);
      expect(head.getAttribute("role")).toBe("banner");
      expect(assigned(s, "header")!.closest(".sidebar")).not.toBeNull();
      // The app elements keep their slot.
      expect(s.querySelector("#field")!.getAttribute("slot")).toBe("header");
      const field = s.querySelector<HTMLElement>("#field")!.getBoundingClientRect();
      const brand = s.querySelector<HTMLElement>("#brand")!.getBoundingClientRect();
      const nav = s.querySelector("bk-nav")!.getBoundingClientRect();
      expect(field.top).toBeGreaterThanOrEqual(brand.bottom);
      expect(nav.top).toBeGreaterThanOrEqual(field.bottom);
      const box = head.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(head).paddingInlineStart) + parseFloat(getComputedStyle(head).paddingInlineEnd);
      expect(Math.abs(field.width - (box.width - pad))).toBeLessThanOrEqual(1);
    });

    it("forms the normal header on a narrow screen", async () => {
      const s = await mountMarkup("500px", markup());
      expect(s.narrow).toBe(true);
      expect(assigned(s, "header")!.closest("header")).not.toBeNull();
      expect($(s, ".sidebar")).toBeNull();
      expect($(s, ".toggle")).not.toBeNull();
      expect($(s, ".search-toggle")).not.toBeNull();
    });

    it("on a narrow screen the search icon and Mod+K open the drawer with the field at its top, and the keys go into the field", async () => {
      const s = await mountMarkup("390px", markup());
      const field = s.querySelector<HTMLElement>("#field")!;
      for (const open of [() => userEvent.keyboard("{Control>}k{/Control}"), () => $<HTMLElement>(s, ".search-toggle").click()]) {
        document.body.focus();
        await open();
        await s.updateComplete;
        await vi.waitFor(() => expect(document.activeElement).toBe(field));
        expect(s.navigationOpen).toBe(true);
        expect(assigned(s, "header")!.closest(".drawer-head")).not.toBeNull();
        expect(getComputedStyle(field).display).not.toBe("none");
        // The field is above the nav in the drawer.
        expect(s.querySelector("bk-nav")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(field.getBoundingClientRect().bottom);
        await userEvent.keyboard("ab");
        expect((field as HTMLElement & { value: string }).value).toBe("ab");
        (field as HTMLElement & { value: string }).value = "";
        // The drawer fires close after its animation: open it again only after that.
        const drawer = $(s, "bk-drawer.start");
        const closed = new Promise((r) => drawer.addEventListener("close", r, { once: true }));
        s.hideNavigation();
        await closed;
        await s.updateComplete;
        await vi.waitFor(() => expect(assigned(s, "header")!.closest("header")).not.toBeNull());
      }
    });

    it("the rail shows a search icon; it and Mod+K expand the sidebar and focus the field; nothing overflows", async () => {
      const s = await mountMarkup("1280px", markup("sidebar-collapsed"));
      const field = s.querySelector<HTMLElement>("#field")!;
      const sidebar = $(s, ".sidebar");
      expect(getComputedStyle(field).display).toBe("none");
      expect(sidebar.scrollWidth).toBeLessThanOrEqual(sidebar.clientWidth);
      const icon = $<HTMLElement & { collapsed: boolean }>(s, ".rail-search");
      expect(icon.collapsed).toBe(true);
      expect(icon.textContent).toBe("Search");
      expect((s.querySelector("#brand") as HTMLElement & { collapsed: boolean }).collapsed).toBe(true);
      // The icon is centred in the rail.
      const r = icon.getBoundingClientRect();
      const sb = sidebar.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(sidebar).borderInlineEndWidth);
      expect(Math.abs((r.left + r.right) / 2 - (sb.left + sb.right - border) / 2)).toBeLessThanOrEqual(1);
      const home = s.querySelector("bk-nav-item")!.shadowRoot!.querySelector("[part=link]")!.getBoundingClientRect();
      expect(Math.abs(r.width - home.width)).toBeLessThanOrEqual(1);
      document.body.focus();
      await userEvent.keyboard("{Control>}k{/Control}");
      await s.updateComplete;
      await frame();
      expect(s.sidebarCollapsed).toBe(false);
      expect(document.activeElement).toBe(field);
      expect($(s, ".rail-search")).toBeNull();
      s.sidebarCollapsed = true;
      await s.updateComplete;
      await frame();
      $<HTMLElement>(s, ".rail-search").shadowRoot!.querySelector<HTMLElement>("[part=link]")!.click();
      await s.updateComplete;
      await frame();
      expect(s.sidebarCollapsed).toBe(false);
      expect(document.activeElement).toBe(field);
    });
  });
});

describe("bk-shell-app busy", () => {
  it("marks <main> as busy at once and shows the bar only after --bk-loading-delay", async () => {
    const s = await mount("1200px");
    s.style.setProperty("--bk-loading-delay", "60ms");
    s.style.setProperty("--bk-loading-min", "0ms");
    expect(s.hasAttribute("busy")).toBe(false);
    expect($(s, "main").hasAttribute("aria-busy")).toBe(false);
    s.busy = true;
    await s.updateComplete;
    expect($(s, "main").getAttribute("aria-busy")).toBe("true");
    expect($(s, ".busy")).toBeNull();
    await vi.waitFor(() => expect($(s, ".busy")).not.toBeNull());
    const bar = $(s, ".busy");
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.getBoundingClientRect().top).toBe(s.getBoundingClientRect().top);
    expect(bar.getBoundingClientRect().width).toBe(s.getBoundingClientRect().width);
    // The bar takes no space: the header starts at the top of the shell.
    expect($(s, ".header").getBoundingClientRect().top).toBe(s.getBoundingClientRect().top);
    s.busy = false;
    await s.updateComplete;
    expect($(s, "main").hasAttribute("aria-busy")).toBe(false);
    await vi.waitFor(() => expect($(s, ".busy")).toBeNull());
  });

  it("a short navigation shows no bar", async () => {
    const s = await mount("1200px");
    s.style.setProperty("--bk-loading-delay", "200ms");
    s.busy = true;
    await s.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    s.busy = false;
    await s.updateComplete;
    await new Promise((r) => setTimeout(r, 250));
    expect($(s, ".busy")).toBeNull();
  });
});

describe("bk-shell-app gap beside the sidebar", () => {
  it("without a line, --bk-app-page-padding-inline-start: 0px leaves the padding of the sidebar as the only gap", async () => {
    const shell = await mount("1200px", 'style="--bk-app-region-padding: 16px; --bk-app-page-padding-inline: 16px; --bk-app-page-padding-inline-start: 0px; --bk-app-sidebar-border-width: 0px"');
    const item = shell.querySelector("bk-nav")!.getBoundingClientRect();
    const content = shell.querySelector("p")!.getBoundingClientRect();
    expect(content.left - item.right).toBeCloseTo(16, 0);
  });

  it("a list longer than the sidebar fades out at the edge that hides more of it", async () => {
    const items = Array.from({ length: 60 }, (_, i) => `<bk-nav-item href="#${i}" icon="inbox">Item ${i}</bk-nav-item>`).join("");
    const shell = await mountMarkup("1200px", `<bk-shell-app><span slot="header">Brand</span><bk-nav slot="sidebar">${items}</bk-nav><p>Content</p></bk-shell-app>`);
    const list = shell.shadowRoot!.querySelector<HTMLElement>(".sidebar-scroll")!;
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    if (!CSS.supports("animation-timeline", "scroll()")) return;
    const fades = () => ["bs", "be"].map((name) => getComputedStyle(list).getPropertyValue(`--_bk-scroll-edges-${name}`));
    expect(fades()).toEqual(["0px", "32px"]);
    list.scrollTop = list.scrollHeight;
    await frame();
    expect(fades()).toEqual(["32px", "0px"]);
  });

  describe("the current item of a long list", () => {
    const row = (i: number, attrs = "") => `<bk-nav-item href="#${i}" icon="inbox" ${attrs}>Item ${i}</bk-nav-item>`;
    const rows = (current = -1, n = 60) => Array.from({ length: n }, (_, i) => row(i, i === current ? "current" : "")).join("");
    const long = (items: string, attrs = "") => mountMarkup("1200px", `<bk-shell-app ${attrs}><span slot="header">Brand</span><bk-nav slot="sidebar">${items}</bk-nav><p>Content</p></bk-shell-app>`);
    const listOf = (shell: BkShellApp) => shell.shadowRoot!.querySelector<HTMLElement>(".sidebar-scroll")!;
    const item = (shell: BkShellApp, i: number) => shell.querySelector<BkNavItem>(`bk-nav-item[href="#${i}"]`)!;
    const shows = (shell: BkShellApp, el: Element) => {
      const box = listOf(shell).getBoundingClientRect(), r = el.getBoundingClientRect();
      return r.height > 0 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
    };
    const go = async (shell: BkShellApp, i: number) => {
      for (const el of shell.querySelectorAll<BkNavItem>("[current]")) el.current = false;
      if (i >= 0) item(shell, i).current = true;
      await frame();
    };

    it("shows on load, also in the rail, and the page stays", async () => {
      for (const attrs of ["", "sidebar-collapsed"]) {
        const shell = await long(rows(59), attrs);
        expect(shows(shell, item(shell, 59)), attrs).toBe(true);
        expect(window.scrollY).toBe(0);
        shell.parentElement!.remove();
      }
    });

    it("shows when another item becomes current, by the shortest way", async () => {
      const shell = await long(rows(0));
      expect(listOf(shell).scrollTop).toBe(0);
      await go(shell, 59);
      expect(shows(shell, item(shell, 59))).toBe(true);
      const at = listOf(shell).scrollTop;
      // Its neighbour shows already: nothing moves.
      await go(shell, 56);
      expect(listOf(shell).scrollTop).toBe(at);
      // Away from the list and back to the same item is a new visit.
      await go(shell, -1);
      listOf(shell).scrollTop = 0;
      await go(shell, 56);
      expect(shows(shell, item(shell, 56))).toBe(true);
    });

    it("stays where the user scrolled it while items change, move, come, go or are made again", async () => {
      const shell = await long(rows(59));
      const list = listOf(shell), nav = shell.querySelector("bk-nav")!;
      const still = async (what: string) => { await frame(); expect(list.scrollTop, what).toBe(0); };
      list.scrollTop = 0;
      item(shell, 59).count = 3;
      await still("count");
      nav.append(item(shell, 1));
      await still("order");
      item(shell, 2).remove();
      await still("removed");
      item(shell, 59).outerHTML = row(59, "current");
      await still("made again");
      shell.requestUpdate();
      await still("render");
    });

    it("a folded group shows its own row and stays folded", async () => {
      const shell = await long(`${rows()}<bk-nav-group label="Folded" collapsible><bk-nav-item href="#in" icon="inbox">Inside</bk-nav-item></bk-nav-group>`);
      const group = shell.querySelector("bk-nav-group")!;
      shell.querySelector<BkNavItem>('[href="#in"]')!.current = true;
      await frame();
      expect(shows(shell, group)).toBe(true);
      expect(group.open).toBe(false);
    });

    it("a current group shows its own row, not the end of its items; in the rail its button stands in for them", async () => {
      const group = (attrs: string, inner = "") => `${rows(-1, 40)}<bk-nav-group label="Group" href="#group" icon="inbox" collapsible open ${attrs}>${Array.from({ length: 60 }, (_, i) =>
        `<bk-nav-item href="#in${i}" icon="inbox" ${i === 59 ? inner : ""}>Inside ${i}</bk-nav-item>`).join("")}</bk-nav-group>`;
      const open = await long(group("current"));
      expect(shows(open, open.querySelector("bk-nav-group")!.ownRow!)).toBe(true);
      expect(shows(open, open.querySelector('[href="#in59"]')!)).toBe(false);
      open.parentElement!.remove();
      const rail = await long(group("", "current"), "sidebar-collapsed");
      expect(shows(rail, rail.querySelector("bk-nav-group")!)).toBe(true);
    });
  });

  it("a list that fits in the sidebar has no fade", async () => {
    const list = (await mount("1200px")).shadowRoot!.querySelector<HTMLElement>(".sidebar-scroll")!;
    const fades = ["bs", "be"].map((name) => getComputedStyle(list).getPropertyValue(`--_bk-scroll-edges-${name}`));
    expect(fades).toEqual(["0px", "0px"]);
  });

  it("in a narrow shell the page keeps its padding", async () => {
    const shell = await mount("500px", 'style="--bk-app-page-padding-narrow: 12px; --bk-app-page-padding-inline-start: 0px"');
    expect(shell.querySelector("p")!.getBoundingClientRect().left - shell.getBoundingClientRect().left).toBeCloseTo(12, 0);
  });
});
