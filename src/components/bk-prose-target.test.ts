import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-prose.js";
import { resetProseTargets } from "../internal/prose-target.js";
import type { BkProse } from "./bk-prose.js";

const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
const text = (more = "") => `<div style="height:1500px"></div><h2 id="install">Install</h2><p><a href="#install">again</a> <a href="#more">next</a></p>
  <div style="height:1500px"></div><h2 id="more">More</h2><h2 id="über-uns">About</h2>${more}<div style="height:1500px"></div>`;
const add = async (html: string, parent: Element = document.body) => {
  const el = document.createElement("bk-prose");
  el.html = html;
  parent.append(el);
  await el.updateComplete;
  await frame();
  return el;
};
const heading = (el: BkProse, id: string) => el.targetOf(id)!;
const at = (el: Element) => Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)) < 2;
const address = location.href;
/** The address of a new page: the module has no state. */
const load = (hash: string) => {
  history.replaceState(null, "", hash);
  resetProseTargets();
};
const go = async (hash: string) => {
  const changed = new Promise((r) => window.addEventListener("hashchange", r, { once: true }));
  location.hash = hash;
  await changed;
  await frame();
};

beforeEach(() => load("#"));
afterEach(() => {
  document.body.innerHTML = "";
  window.scrollTo(0, 0);
  history.replaceState(null, "", address);
  vi.restoreAllMocks();
});

describe("bk-prose: the heading of the address", () => {
  it("goes to it after the first text, with the scroll margin and the focus", async () => {
    load("#install");
    const el = await add(text());
    const h = heading(el, "install");
    expect(at(h)).toBe(true);
    expect(el.shadowRoot!.activeElement).toBe(h);
    expect(getComputedStyle(h).outlineStyle).toBe("none");
    // Tab continues after the heading, and the heading leaves no trace.
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement!.textContent).toBe("again");
    expect(h.hasAttribute("tabindex")).toBe(false);
  });

  it("goes to it when the text arrives later, and to an encoded id", async () => {
    load("#%C3%BCber-uns");
    const el = await add("");
    el.html = text();
    await el.updateComplete;
    await frame();
    expect(at(heading(el, "über-uns"))).toBe(true);
  });

  it("goes to it from children, and from Markdown that streams in", async () => {
    load("#last");
    const el = document.createElement("bk-prose");
    el.streaming = true;
    el.parse = (md) => `<div style="height:1500px"></div><h2>${md.replace("## ", "")}</h2>`;
    document.body.append(el);
    el.append("## first\n\n");
    await el.updateComplete;
    await frame();
    el.append("## last");
    await el.updateComplete;
    await frame();
    expect(el.shadowRoot!.activeElement?.id).toBe("last");

    el.remove();
    window.scrollTo(0, 0);
    load("#child");
    const children = document.createElement("bk-prose");
    children.innerHTML = `<div style="height:1500px"></div><h2 id="child">Child</h2><div style="height:1500px"></div>`;
    document.body.append(children);
    await children.updateComplete;
    await frame();
    expect(at(heading(children, "child"))).toBe(true);
  });

  it("follows hashchange and a click on a link to the current hash", async () => {
    const el = await add(text());
    await go("more");
    expect(at(heading(el, "more"))).toBe(true);
    await go("install");
    window.scrollTo(0, 0);
    const link = document.createElement("a");
    link.href = "#install";
    link.textContent = "Install";
    link.style.cssText = "position:fixed;top:0;left:0";
    document.body.append(link);
    await userEvent.click(link);
    await frame();
    expect(at(heading(el, "install"))).toBe(true);
  });

  it("does not move a reader who scrolled or acted before the text", async () => {
    load("#install");
    const el = await add(`<div style="height:3000px"></div>`);
    window.scrollTo(0, 100);
    el.html = text();
    await el.updateComplete;
    await frame();
    expect(window.scrollY).toBe(100);

    window.scrollTo(0, 0);
    load("#more");
    const other = await add("");
    window.dispatchEvent(new WheelEvent("wheel"));
    other.html = text();
    await other.updateComplete;
    await frame();
    expect(window.scrollY).toBe(0);
  });

  it("does not move again when the text changes", async () => {
    load("#install");
    const el = await add(text());
    window.scrollTo(0, 0);
    el.html = text("<p>new</p>");
    await el.updateComplete;
    await frame();
    expect(window.scrollY).toBe(0);
  });

  it("leaves the position to the browser on reload, Back and Forward", async () => {
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type: "reload" } as PerformanceNavigationTiming]);
    load("#install");
    await add(text());
    expect(window.scrollY).toBe(0);
    vi.restoreAllMocks();

    await go("more");
    await go("install");
    window.scrollTo(0, 0);
    const changed = new Promise((r) => window.addEventListener("hashchange", r, { once: true }));
    history.back();
    await changed;
    window.scrollTo(0, 50);
    await frame();
    expect(location.hash).toBe("#more");
    expect(window.scrollY).toBe(50);
  });

  it("gives the link to the first element with the id, or to the one with the clicked link", async () => {
    const first = await add(text());
    const second = await add(text());
    await go("more");
    expect(at(heading(first, "more"))).toBe(true);
    window.scrollTo(0, 0);
    second.shadowRoot!.querySelector<HTMLAnchorElement>("a[href='#install']")!.click();
    await frame();
    expect(at(heading(second, "install"))).toBe(true);
  });

  it("leaves an id of the document to the browser", async () => {
    const own = document.createElement("div");
    own.id = "install";
    own.textContent = "own";
    document.body.append(own);
    const el = await add(text());
    await go("install");
    expect(el.shadowRoot!.activeElement).toBeNull();
    expect(own.getBoundingClientRect().top).toBeLessThan(window.innerHeight);
  });

  it("does nothing after it left the page", async () => {
    const el = await add(text());
    el.remove();
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    await go("more");
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("bk-prose: code in a table", () => {
  it("does not cut a key into pieces", async () => {
    const box = document.createElement("div");
    box.style.width = "358px";
    document.body.append(box);
    const long = "A description that has many words and wants most of the width of the table for itself, so it wraps.";
    const el = await add(`<table><tr><td><code>--bk-prose-heading-space-before</code></td><td>${long} ${long}</td></tr>
      <tr><td><code>pages[].steps[].highlight</code></td><td>Run <code>make check ARGS=--all</code></td></tr></table>`, box);
    const codes = [...el.shadowRoot!.querySelectorAll("code")];
    expect(codes[0].getClientRects()).toHaveLength(1);
    expect(codes[1].getClientRects()).toHaveLength(1);
    const table = el.shadowRoot!.querySelector("table")!;
    expect(table.getBoundingClientRect().width).toBeLessThanOrEqual(358);
  });
});
