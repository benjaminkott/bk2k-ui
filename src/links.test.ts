import { afterEach, describe, expect, it } from "vitest";
import { installLinkDelegation, resolveHref, setLinkResolver, type NavigateDetail } from "./links.js";
import { settled } from "./testing.js";
import "./components/bk-breadcrumbs.js";
import "./components/bk-button.js";
import "./components/bk-card.js";
import "./components/bk-chip.js";
import "./components/bk-link.js";
import "./components/bk-menu-item.js";
import "./components/bk-nav-item.js";
import "./components/bk-pagination.js";
import "./components/bk-tabs.js";
import "./components/bk-table.js";
import "./components/bk-tabs-item.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host;
}

/** The `<a>` in the shadow root of an element (or of a nested element). */
const anchor = (el: Element): HTMLAnchorElement => el.shadowRoot!.querySelector("a")!;

/** Records the `navigate` events on the document. The browser does not follow any click of the test. */
function record() {
  const got: string[] = [];
  const onNavigate = (e: Event) => got.push((e as CustomEvent<NavigateDetail>).detail.href);
  const stop = (e: Event) => e.preventDefault();
  document.addEventListener("navigate", onNavigate);
  document.addEventListener("click", stop);
  return { got, off: () => { document.removeEventListener("navigate", onNavigate); document.removeEventListener("click", stop); } };
}

const click = (a: HTMLElement, init: MouseEventInit = {}) =>
  a.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, button: 0, ...init }));

const locale = (href: string) => (href.startsWith("/") ? `/de${href}` : href);

describe("links", () => {
  afterEach(() => {
    setLinkResolver(undefined);
    document.body.innerHTML = "";
  });

  it("renders the resolved href in the link of each element", async () => {
    setLinkResolver(locale);
    const host = await mount(`
      <bk-link href="/models">Models</bk-link>
      <bk-button href="/models/new">New model</bk-button>
      <bk-chip href="/tags/wood">Wood</bk-chip>
      <bk-card href="/models/1" heading="Model 1"></bk-card>
      <bk-nav-item href="/settings">Settings</bk-nav-item>
      <bk-menu-item href="/help">Help</bk-menu-item>
      <bk-link href="https://example.com/">External</bk-link>
      <bk-pagination page="2" pages="5" href="/models?page={page}"></bk-pagination>
      <bk-tabs><bk-tabs-item href="/models/all" selected>All</bk-tabs-item><bk-tabs-item href="/models/mine">Mine</bk-tabs-item></bk-tabs>`);
    const hrefs = [...host.querySelectorAll("bk-link, bk-button, bk-chip, bk-card, bk-nav-item, bk-menu-item, bk-tabs-item")]
      .map((el) => anchor(el).getAttribute("href"));
    expect(hrefs).toEqual(["/de/models", "/de/models/new", "/de/tags/wood", "/de/models/1", "/de/settings", "/de/help", "https://example.com/", "/de/models/all", "/de/models/mine"]);
    const pages = [...host.querySelector("bk-pagination")!.shadowRoot!.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
    expect(pages).toContain("/de/models?page=3");
  });

  it("renders the raw href again when the app removes the resolver", async () => {
    setLinkResolver(locale);
    const host = await mount(`<bk-link href="/models">Models</bk-link><bk-button href="/models/new">New</bk-button>`);
    const [link, button] = [...host.children];
    expect(anchor(link).getAttribute("href")).toBe("/de/models");
    setLinkResolver(undefined);
    await settled(host);
    expect(anchor(link).getAttribute("href")).toBe("/models");
    expect(anchor(button).getAttribute("href")).toBe("/models/new");
  });

  it("fires navigate with the resolved href on a plain click, not on a modified or a middle click", async () => {
    setLinkResolver(locale);
    const host = await mount(`<bk-link href="/models">Models</bk-link>`);
    const a = anchor(host.firstElementChild!);
    const { got, off } = record();
    click(a, { ctrlKey: true });
    click(a, { metaKey: true });
    click(a, { shiftKey: true });
    click(a, { altKey: true });
    click(a, { button: 1 });
    expect(got).toEqual([]);
    click(a);
    expect(got).toEqual(["/de/models"]);
    off();
  });

  it("does not fire navigate for a link into another target or a download", async () => {
    const host = await mount(`<bk-link href="/a" target="_blank">A</bk-link><bk-link href="/b" download="b.txt">B</bk-link><bk-link href="/c" target="_self">C</bk-link>`);
    const { got, off } = record();
    for (const el of host.children) click(anchor(el));
    expect(got).toEqual(["/c"]);
    off();
  });

  it("stops the browser when a listener cancels navigate", async () => {
    const host = await mount(`<bk-link href="#/models">Models</bk-link><bk-button href="#/new">New</bk-button>`);
    const before = location.hash;
    const cancel = (e: Event) => e.preventDefault();
    document.addEventListener("navigate", cancel);
    const [link, button] = [...host.children];
    expect(click(anchor(link))).toBe(false);
    expect(click(anchor(button))).toBe(false);
    expect(location.hash).toBe(before);
    document.removeEventListener("navigate", cancel);
    // Without a listener that cancels it, the browser follows the link.
    expect(click(anchor(link))).toBe(true);
    expect(location.hash).toBe("#/models");
    history.replaceState(null, "", location.pathname + location.search);
  });

  it("bubbles out of shadow roots to the document", async () => {
    const outer = document.createElement("div");
    document.body.append(outer);
    const root = outer.attachShadow({ mode: "open" });
    root.innerHTML = `<bk-link href="/models">Models</bk-link>`;
    const link = root.querySelector("bk-link")!;
    await settled(root);
    let event: CustomEvent<NavigateDetail> | undefined;
    let first: EventTarget | undefined;
    const { off } = record();
    document.addEventListener("navigate", (e) => { event = e as CustomEvent<NavigateDetail>; first = e.composedPath()[0]; }, { once: true });
    click(anchor(link));
    expect(event?.composed && event.bubbles && event.cancelable).toBe(true);
    expect(event?.target).toBe(outer);
    expect(first).toBe(link);
    off();
  });

  it("fires navigate after select: a cancelled select fires no navigate", async () => {
    const host = await mount(`
      <bk-tabs><bk-tabs-item href="/all" value="all" selected>All</bk-tabs-item><bk-tabs-item href="/mine" value="mine">Mine</bk-tabs-item></bk-tabs>
      <bk-pagination page="2" pages="5" href="/list?page={page}"></bk-pagination>`);
    const tabs = host.querySelector("bk-tabs")!;
    const pagination = host.querySelector("bk-pagination")!;
    const mine = host.querySelectorAll("bk-tabs-item")[1];
    const page3 = pagination.shadowRoot!.querySelector<HTMLAnchorElement>("a[href='/list?page=3']")!;
    const { got, off } = record();
    const cancel = (e: Event) => e.preventDefault();
    tabs.addEventListener("select", cancel);
    pagination.addEventListener("select", cancel);
    click(anchor(mine));
    click(page3);
    expect(got).toEqual([]);
    tabs.removeEventListener("select", cancel);
    pagination.removeEventListener("select", cancel);
    click(anchor(mine));
    click(page3);
    expect(got).toEqual(["/mine", "/list?page=3"]);
    off();
  });

  it("resolves the href of an own link of the app with resolveHref", () => {
    expect(resolveHref("/models")).toBe("/models");
    setLinkResolver(locale);
    expect(resolveHref("/models")).toBe("/de/models");
    expect(resolveHref("https://example.com/")).toBe("https://example.com/");
  });

  it("fires navigate for a crumb link of bk-breadcrumbs with the resolved href", async () => {
    setLinkResolver(locale);
    const host = await mount(`<bk-breadcrumbs><a href="${resolveHref("/")}">Home</a><a href="${resolveHref("/models")}">Models</a><span>Desk organiser</span></bk-breadcrumbs>`);
    const [home, models] = [...host.querySelectorAll("a")];
    const { got, off } = record();
    click(models, { ctrlKey: true });
    click(models);
    click(home);
    expect(got).toEqual(["/de/models", "/de/"]);
    off();
  });

  it("fires navigate for a row link of bk-table: preventDefault stops the browser, a modifier or a middle click does not fire it", async () => {
    const host = await mount(`<bk-table><table><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead>
      <tbody><tr><td><a data-row-link href="#/models/1">Model 1</a></td><td class="status">Draft</td></tr></tbody></table></bk-table>`);
    const link = host.querySelector<HTMLAnchorElement>("a[data-row-link]")!;
    const status = host.querySelector<HTMLElement>(".status")!;
    const before = location.hash;
    const got: string[] = [];
    const onNavigate = (e: Event) => { got.push((e as CustomEvent<NavigateDetail>).detail.href); e.preventDefault(); };
    const modified: Event[] = [];
    const stopModified = (e: Event) => { modified.push(e); e.preventDefault(); };
    document.addEventListener("navigate", onNavigate);
    expect(click(link)).toBe(false);
    // A click on the row that misses the link goes to the link.
    click(status);
    expect(got).toEqual(["#/models/1", "#/models/1"]);
    expect(location.hash).toBe(before);
    document.addEventListener("click", stopModified);
    click(link, { ctrlKey: true });
    click(link, { button: 1 });
    click(status, { metaKey: true });
    document.removeEventListener("click", stopModified);
    document.removeEventListener("navigate", onNavigate);
    expect(got).toHaveLength(2);
    expect(modified.length).toBeGreaterThan(0);
  });

  it("delegates a plain click on an own link with data-bk-link, also in a shadow root", async () => {
    setLinkResolver(locale);
    const outer = document.createElement("div");
    document.body.append(outer);
    const root = outer.attachShadow({ mode: "open" });
    root.innerHTML = `<a data-bk-link href="${resolveHref("/models")}">Models</a><a href="/plain">Plain</a>`;
    const [own, plain] = [...root.querySelectorAll("a")];
    // The delegation listens before record() stops the clicks of the test.
    const remove = installLinkDelegation();
    const { got, off } = record();
    let first: EventTarget | undefined;
    document.addEventListener("navigate", (e) => (first = e.composedPath()[0]), { once: true });
    click(own, { shiftKey: true });
    click(plain);
    click(own);
    expect(got).toEqual(["/de/models"]);
    expect(first).toBe(own);
    // Without the delegation an own link fires no navigate.
    remove();
    click(own);
    expect(got).toEqual(["/de/models"]);
    off();
  });

  it("fires navigate once when a crumb link also has data-bk-link", async () => {
    const remove = installLinkDelegation();
    const host = await mount(`<bk-breadcrumbs><a data-bk-link href="/models">Models</a><span>Desk organiser</span></bk-breadcrumbs>`);
    const { got, off } = record();
    click(host.querySelector("a")!);
    expect(got).toEqual(["/models"]);
    remove();
    off();
  });
});
