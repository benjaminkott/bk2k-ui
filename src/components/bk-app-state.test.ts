import { afterEach, describe, expect, it } from "vitest";
import { LitElement, html } from "lit";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-app-state.js";
import "./bk-shell-app.js";
import "./bk-nav.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-tabs.js";
import "./bk-tabs-item.js";
import "./bk-tabs-panel.js";
import { StateController, stateFor, type StateChangeDetail } from "../internal/state.js";
import type { BkAppState } from "./bk-app-state.js";
import type { BkShellApp } from "./bk-shell-app.js";
import type { BkPanel } from "./bk-panel.js";
import type { BkSplit } from "./bk-split.js";
import type { BkTabs } from "./bk-tabs.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as Partial<LitElement>).updateComplete));
  await frame();
  return host;
}
const updated = (...els: Element[]) => Promise.all(els.map((el) => (el as LitElement).updateComplete));

/** An app element that keeps its own data in the store. */
class TestFilters extends LitElement {
  filters = new StateController<{ status: string }>(this, "filters", { fallback: { status: "all" } });
  renders = 0;
  render() {
    this.renders++;
    return html`<span>${this.filters.value?.status}</span>`;
  }
}
customElements.define("test-filters", TestFilters);

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  sessionStorage.clear();
});

const shellMarkup = `<bk-shell-app persist-key="shell" style="width:1200px"><span slot="header">Brand</span>
  <bk-nav slot="sidebar"><bk-nav-item href="#a" icon="home">A</bk-nav-item></bk-nav><p>Content</p></bk-shell-app>`;

describe("bk-app-state", () => {
  it("is invisible and keeps the state of the components below under its storage-key", async () => {
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}</bk-app-state>`);
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    const shell = host.querySelector<BkShellApp>("bk-shell-app")!;
    expect(getComputedStyle(app).display).toBe("contents");
    shell.toggleSidebar();
    await updated(shell);
    expect(localStorage.getItem("bk:studio:app-shell:shell")).toBe("true");
    expect(app.state.get("app-shell:shell")).toBe(true);
    expect(app.snapshot()).toEqual({ "app-shell:shell": true });
  });

  it("restores component state from it on load", async () => {
    localStorage.setItem("bk:studio:app-shell:shell", "true");
    localStorage.setItem("bk:studio:panel:files", "true");
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}<bk-panel persist-key="files" heading="Files" collapsible>x</bk-panel></bk-app-state>`);
    expect(host.querySelector<BkShellApp>("bk-shell-app")!.sidebarCollapsed).toBe(true);
    expect(host.querySelector<BkPanel>("bk-panel")!.collapsed).toBe(true);
  });

  it("is the one place: the app writes an entry and the component follows right away", async () => {
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}</bk-app-state>`);
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    const shell = host.querySelector<BkShellApp>("bk-shell-app")!;
    app.state.set("app-shell:shell", true);
    await updated(shell);
    expect(shell.sidebarCollapsed).toBe(true);
    app.reset("app-shell:shell");
    expect(localStorage.getItem("bk:studio:app-shell:shell")).toBeNull();
  });

  it("reset: components go back to their markup state, and the shell doesn't store it again", async () => {
    localStorage.setItem("bk:studio:app-shell:shell", "true");
    localStorage.setItem("bk:studio:panel:p", "true");
    localStorage.setItem("bk:studio:tabs:t", JSON.stringify("b"));
    localStorage.setItem("bk:studio:split:s", JSON.stringify([0.5, 0.5]));
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}
      <bk-panel persist-key="p" heading="P" collapsible>x</bk-panel>
      <bk-tabs persist-key="t"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item><bk-tabs-panel value="a">a</bk-tabs-panel><bk-tabs-panel value="b">b</bk-tabs-panel></bk-tabs>
      <div style="width:400px;height:100px"><bk-split persist-key="s" sizes="30 70"><div>L</div><div>R</div></bk-split></div>
    </bk-app-state>`);
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    const shell = host.querySelector<BkShellApp>("bk-shell-app")!;
    const panel = host.querySelector<BkPanel>("bk-panel")!;
    const tabs = host.querySelector<BkTabs>("bk-tabs")!;
    const split = host.querySelector<BkSplit>("bk-split")!;
    expect([shell.sidebarCollapsed, panel.collapsed, tabs.value, split.sizes]).toEqual([true, true, "b", [0.5, 0.5]]);
    // Also after the app changed an entry at runtime (it must not become the new markup default).
    app.state.set("split:s", [0.8, 0.2]);
    await updated(split);
    expect(split.sizes).toEqual([0.8, 0.2]);
    for (const key of ["app-shell:shell", "panel:p", "tabs:t", "split:s"]) app.reset(key);
    await updated(shell, panel, tabs, split);
    expect([shell.sidebarCollapsed, panel.collapsed, tabs.value, split.sizes]).toEqual([false, false, "a", [0.3, 0.7]]);
    expect(localStorage.getItem("bk:studio:app-shell:shell")).toBeNull();
  });

  it("fires change for every entry change, whoever made it", async () => {
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}</bk-app-state>`);
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    const changes: StateChangeDetail[] = [];
    app.addEventListener("change", (e) => changes.push((e as CustomEvent<StateChangeDetail>).detail));
    host.querySelector<BkShellApp>("bk-shell-app")!.toggleSidebar();
    await settle();
    app.state.set("filters", { status: "open" }, "memory");
    expect(changes).toEqual([
      { key: "app-shell:shell", value: true, scope: "local" },
      { key: "filters", value: { status: "open" }, scope: "memory" },
    ]);
  });

  it("app data: a StateController re-renders on change and shares the entry with the whole app", async () => {
    const host = await mount(`<bk-app-state storage-key="studio"><test-filters id="a"></test-filters><div><test-filters id="b"></test-filters></div></bk-app-state>`);
    const [a, b] = host.querySelectorAll<TestFilters>("test-filters");
    expect(a.shadowRoot!.textContent).toBe("all");
    a.filters.set({ status: "open" });
    await updated(a, b);
    expect(a.shadowRoot!.textContent).toBe("open");
    expect(b.shadowRoot!.textContent).toBe("open");
    expect(JSON.parse(localStorage.getItem("bk:studio:filters")!)).toEqual({ status: "open" });
  });

  it("elements below only get read/write access, not the root's controls", async () => {
    const host = await mount(`<bk-app-state storage-key="studio"><div id="leaf"></div></bk-app-state>`);
    const handle = stateFor(host.querySelector("#leaf")!);
    expect(Object.keys(handle).sort()).toEqual(["get", "set", "subscribe", "update"]);
    expect(Object.isFrozen(handle)).toBe(true);
    expect("useAdapter" in handle || "reset" in handle).toBe(false);
  });

  it("an asynchronous adapter fills the components once loaded; writes go to it", async () => {
    const host = await mount(`<bk-app-state storage-key="srv">${shellMarkup}</bk-app-state>`);
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    const shell = host.querySelector<BkShellApp>("bk-shell-app")!;
    const written: [string, unknown][] = [];
    app.useAdapter({
      load: () => new Promise((r) => setTimeout(() => r({ "app-shell:shell": true }), 20)),
      write: (key, value) => written.push([key, value]),
    });
    expect(shell.sidebarCollapsed).toBe(false);
    await app.ready;
    await updated(shell);
    expect(shell.sidebarCollapsed).toBe(true);
    shell.toggleSidebar();
    await updated(shell);
    expect(written).toEqual([["app-shell:shell", false]]);
    expect(localStorage.getItem("bk:srv:app-shell:shell")).toBeNull();
  });

  it("follows changes from other tabs (storage event)", async () => {
    const host = await mount(`<bk-app-state storage-key="studio">${shellMarkup}</bk-app-state>`);
    const shell = host.querySelector<BkShellApp>("bk-shell-app")!;
    localStorage.setItem("bk:studio:app-shell:shell", "true");
    window.dispatchEvent(new StorageEvent("storage", { key: "bk:studio:app-shell:shell", newValue: "true", storageArea: localStorage }));
    await updated(shell);
    expect(shell.sidebarCollapsed).toBe(true);
  });

  it("nested apps: an element uses the closest; outside any app the default store (bk:<key>)", async () => {
    const host = await mount(`<bk-app-state storage-key="outer"><bk-app-state storage-key="inner"><div id="in"></div></bk-app-state><div id="out"></div></bk-app-state><div id="none"></div>`);
    stateFor(host.querySelector("#in")!).set("x", 1);
    stateFor(host.querySelector("#out")!).set("x", 2);
    stateFor(host.querySelector("#none")!).set("x", 3);
    expect(localStorage.getItem("bk:inner:x")).toBe("1");
    expect(localStorage.getItem("bk:outer:x")).toBe("2");
    expect(localStorage.getItem("bk:x")).toBe("3");
  });

  it("finds its app across shadow roots", async () => {
    const host = await mount(`<bk-app-state storage-key="studio"><div id="h"></div></bk-app-state>`);
    const root = host.querySelector("#h")!.attachShadow({ mode: "open" });
    root.innerHTML = `<span></span>`;
    stateFor(root.querySelector("span")!).set("deep", true);
    expect(localStorage.getItem("bk:studio:deep")).toBe("true");
  });

  it("reads web storage directly: a value changed behind its back is current", async () => {
    const host = await mount(`<bk-app-state storage-key="studio"><div id="leaf"></div></bk-app-state>`);
    const state = stateFor(host.querySelector("#leaf")!);
    state.set("n", 1);
    localStorage.setItem("bk:studio:n", "5");
    expect(state.get("n")).toBe(5);
  });
});

describe("state in the URL (persist-scope=url)", () => {
  const tabsMarkup = `<bk-tabs persist-key="tab" persist-scope="url"><bk-tabs-item value="all">All</bk-tabs-item><bk-tabs-item value="paid">Paid</bk-tabs-item><bk-tabs-panel value="all">a</bk-tabs-panel><bk-tabs-panel value="paid">b</bk-tabs-panel></bk-tabs>`;
  const start = location.href;
  afterEach(() => history.replaceState(null, "", start));

  it("a change of the tab writes the parameter; popstate restores the tab; other parameters stay", async () => {
    history.replaceState(null, "", "?q=invoice");
    const host = await mount(`<bk-app-state storage-key="u">${tabsMarkup}</bk-app-state>`);
    const tabs = host.querySelector<BkTabs>("bk-tabs")!;
    host.querySelector<HTMLElement>('bk-tabs-item[value="paid"]')!.click();
    await updated(tabs);
    expect(new URLSearchParams(location.search).get("tab")).toBe("paid");
    expect(new URLSearchParams(location.search).get("q")).toBe("invoice");
    expect(localStorage.getItem("bk:u:tabs:tab")).toBeNull();
    history.replaceState(null, "", "?q=invoice&tab=all");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await updated(tabs);
    expect(tabs.value).toBe("all");
  });

  it("a link with the parameter restores the tab before first render; two keys do not overwrite each other", async () => {
    history.replaceState(null, "", "?tab=paid");
    const host = await mount(`<bk-app-state storage-key="u">${tabsMarkup}</bk-app-state>`);
    const tabs = host.querySelector<BkTabs>("bk-tabs")!;
    expect(tabs.value).toBe("paid");
    const app = host.querySelector<BkAppState>("bk-app-state")!;
    app.state.set("page", 2, "url");
    app.state.set("filters", { status: "open" }, "url");
    const params = new URLSearchParams(location.search);
    expect([params.get("tab"), params.get("page"), params.get("filters")]).toEqual(["paid", "2", '{"status":"open"}']);
    expect(app.state.get("page", "url")).toBe(2);
    app.state.set("page", undefined, "url");
    expect(new URLSearchParams(location.search).has("page")).toBe(false);
  });

  it("without an element that uses the state, the page has no listener, and a value that changed meanwhile is read again", async () => {
    const add = window.addEventListener, remove = window.removeEventListener;
    const live: string[] = [];
    window.addEventListener = ((type: string, ...rest: unknown[]) => { live.push(type); return (add as (...a: unknown[]) => void).call(window, type, ...rest); }) as typeof add;
    window.removeEventListener = ((type: string, ...rest: unknown[]) => { if (live.includes(type)) live.splice(live.indexOf(type), 1); return (remove as (...a: unknown[]) => void).call(window, type, ...rest); }) as typeof remove;
    try {
      const host = await mount(`<bk-app-state storage-key="leak">${tabsMarkup}</bk-app-state>`);
      const app = host.querySelector<BkAppState>("bk-app-state")!;
      app.state.set("page", 1);
      expect(live).toContain("storage");
      app.remove();
      expect(live.filter((type) => type === "storage" || type === "popstate")).toEqual([]);
      localStorage.setItem("bk:leak:page", "2");
      host.append(app);
      expect(app.state.get("page")).toBe(2);
      expect(live).toContain("storage");
      app.remove();
    } finally {
      window.addEventListener = add;
      window.removeEventListener = remove;
    }
  });
});
