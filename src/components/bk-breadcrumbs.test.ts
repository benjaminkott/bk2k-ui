import { afterEach, describe, expect, it } from "vitest";
import "./bk-breadcrumbs.js";
import { setLinkResolver } from "../links.js";

afterEach(() => {
  setLinkResolver(undefined);
  document.body.innerHTML = "";
});

describe("bk-breadcrumbs", () => {
  it("crumbs are minimum targets with the text and the separator on one centre line", async () => {
    document.body.innerHTML = `<bk-breadcrumbs><a href="#a">Home</a><a href="#b">Projects</a><span>Report</span></bk-breadcrumbs>`;
    const b = document.querySelector("bk-breadcrumbs")!;
    await b.updateComplete;
    const link = b.querySelector("a")!;
    const box = link.getBoundingClientRect();
    expect(box.height).toBe(24);
    const range = document.createRange();
    range.selectNodeContents(link);
    const text = range.getBoundingClientRect();
    const sep = b.shadowRoot!.querySelector(".sep")!.getBoundingClientRect();
    const middle = (r: DOMRect) => r.top + r.height / 2;
    expect(Math.abs(middle(text) - middle(box))).toBeLessThanOrEqual(0.5);
    expect(Math.abs(middle(sep) - middle(text))).toBeLessThanOrEqual(0.5);
  });

  it("takes buttons for a trail inside the page: same box and colour as a link", async () => {
    document.body.innerHTML = `<bk-breadcrumbs><a href="#a">home</a><button type="button">me</button><span>app</span></bk-breadcrumbs>`;
    const b = document.querySelector("bk-breadcrumbs")!;
    await b.updateComplete;
    const link = b.querySelector("a")!, button = b.querySelector("button")!;
    expect(button.getBoundingClientRect().height).toBe(24);
    const [l, c] = [getComputedStyle(link), getComputedStyle(button)];
    expect(c.color).toBe(l.color);
    expect(c.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(c.borderTopWidth).toBe("0px");
    expect(c.fontSize).toBe(l.fontSize);
  });

  it("resolves the crumb links from the raw value, also for a new resolver and a new crumb", async () => {
    setLinkResolver((h) => (h.startsWith("/") ? `/de${h}` : h));
    document.body.innerHTML = `<bk-breadcrumbs><a href="/models">Models</a><a href="https://example.com/x">Out</a><span>Report</span></bk-breadcrumbs>`;
    const b = document.querySelector("bk-breadcrumbs")!;
    await b.updateComplete;
    const [a, ext] = [...b.querySelectorAll("a")];
    expect(a.getAttribute("href")).toBe("/de/models");
    expect(ext.getAttribute("href")).toBe("https://example.com/x");
    let detail = "";
    b.addEventListener("navigate", (e) => { detail = (e as CustomEvent).detail.href; e.preventDefault(); });
    a.click();
    expect(detail).toBe("/de/models");
    setLinkResolver((h) => (h.startsWith("/") ? `/fr${h}` : h));
    await b.updateComplete;
    expect(a.getAttribute("href")).toBe("/fr/models");
    expect(ext.getAttribute("href")).toBe("https://example.com/x");
    a.setAttribute("href", "/other");
    await new Promise((r) => setTimeout(r));
    expect(a.getAttribute("href")).toBe("/fr/other");
    const added = document.createElement("a");
    added.setAttribute("href", "/new");
    b.insertBefore(added, b.lastElementChild);
    await new Promise((r) => setTimeout(r, 20));
    expect(added.getAttribute("href")).toBe("/fr/new");
  });
});
