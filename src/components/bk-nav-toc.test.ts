import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-nav-toc.js";
import "./bk-prose.js";
import type { BkNavToc } from "./bk-nav-toc.js";
import { settled } from "../test-utils.js";

const frames = async (n = 4) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); };
async function mount(): Promise<BkNavToc> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-nav-toc for="article"></bk-nav-toc>
    <article id="article">
      <h2 id="one">One</h2><p style="height:900px">Text</p>
      <h2 id="two">Two</h2><h3 id="two-a">Two A</h3><p style="height:900px">Text</p>
      <h2>No id</h2>
      <h2 id="three">Three</h2><p style="height:1400px">Text</p>
    </article>`;
  document.body.append(host);
  await settled(host);
  await frames();
  return host.querySelector("bk-nav-toc")!;
}
const links = (el: BkNavToc) => [...el.shadowRoot!.querySelectorAll<HTMLAnchorElement>("a.link")];
const current = (el: BkNavToc) => links(el).filter((a) => a.getAttribute("aria-current") === "location").map((a) => a.textContent!.trim());

afterEach(() => { document.body.innerHTML = ""; window.scrollTo(0, 0); history.replaceState(null, "", location.pathname); });

describe("bk-nav-toc", () => {
  it("the current link keeps its mark under the pointer", async () => {
    document.body.innerHTML = `<bk-nav-toc for="text"></bk-nav-toc><div id="text"><h2 id="one">One</h2><h2 id="two">Two</h2></div>`;
    const el = document.querySelector("bk-nav-toc") as BkNavToc;
    await settled(el);
    await new Promise((r) => setTimeout(r, 200));
    const row = el.shadowRoot!.querySelector("[aria-current=location]") ?? (() => { throw new Error("no current link"); })();
    await userEvent.unhover(row);
    await new Promise((r) => setTimeout(r, 300));
    const mark = getComputedStyle(row).backgroundColor;
    expect(mark).not.toBe("rgba(0, 0, 0, 0)");
    await userEvent.hover(row);
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(row).backgroundColor).toBe(mark);
    expect(getComputedStyle(row).backgroundImage).toContain("gradient");
  });

  it("lists the headings that have an id, with the level as indent, in a named nav", async () => {
    const el = await mount();
    expect(links(el).map((a) => a.textContent!.trim())).toEqual(["One", "Two", "Two A", "Three"]);
    expect(links(el).map((a) => getComputedStyle(a).getPropertyValue("--_bk-nav-toc-depth").trim())).toEqual(["0", "0", "1", "0"]);
    expect(el.shadowRoot!.querySelector("nav")!.getAttribute("aria-labelledby")).not.toBeNull();
    expect(el.shadowRoot!.querySelector(".title")!.textContent).toBe("On this page");
  });

  it("marks the entry of the section in view with aria-current=location", async () => {
    const el = await mount();
    expect(current(el)).toEqual(["One"]);
    document.getElementById("three")!.scrollIntoView({ block: "start" });
    await frames(8);
    await new Promise((r) => setTimeout(r, 100));
    expect(current(el)).toEqual(["Three"]);
  });

  it("marks the first entry at the top, the middle one in the middle, the last one at the end, and the first again after the way back", async () => {
    const el = await mount();
    const at = async (y: number | "end") => {
      window.scrollTo(0, y === "end" ? document.documentElement.scrollHeight : y);
      await frames(8);
      await new Promise((r) => setTimeout(r, 100));
    };
    expect(current(el)).toEqual(["One"]);
    await at(document.getElementById("two")!.getBoundingClientRect().top + window.scrollY - 10);
    expect(current(el)).toEqual(["Two A"]);
    await at("end");
    expect(current(el)).toEqual(["Three"]);
    await at(0);
    expect(current(el)).toEqual(["One"]);
  });

  it("history=none scrolls without touching the address, replace writes the hash without a new entry", async () => {
    const el = await mount();
    const click = () => links(el)[3].dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, button: 0 }));
    el.history = "none";
    const length = history.length;
    click();
    await frames(4);
    expect(location.hash).toBe("");
    expect(document.activeElement).toBe(document.getElementById("three"));
    el.history = "replace";
    click();
    expect(location.hash).toBe("#three");
    expect(history.length).toBe(length);
  });

  it("a click scrolls to the heading, updates the hash and moves focus to it", async () => {
    const el = await mount();
    links(el)[3].dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, button: 0 }));
    await frames(6);
    expect(location.hash).toBe("#three");
    expect(document.activeElement).toBe(document.getElementById("three"));
    expect(current(el)).toEqual(["Three"]);
  });

  it("builds the list again when the content changes", async () => {
    const el = await mount();
    const h = document.createElement("h2");
    h.id = "four";
    h.textContent = "Four";
    document.getElementById("article")!.append(h);
    await frames(4);
    expect(links(el).map((a) => a.textContent!.trim())).toContain("Four");
  });

  it("lists the headings of a bk-prose, also when the prose is the container", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-nav-toc for="text"></bk-nav-toc><bk-nav-toc for="page"></bk-nav-toc>
      <div id="page"><h2 id="intro">Intro</h2><bk-prose id="text"><h2>First part</h2><p>Text</p><h2 id="own">Second part</h2></bk-prose></div>`;
    document.body.append(host);
    await settled(host);
    await frames();
    const [inProse, inPage] = [...host.querySelectorAll("bk-nav-toc")];
    expect(links(inProse).map((a) => a.getAttribute("href"))).toEqual(["#first-part", "#own"]);
    expect(links(inPage).map((a) => a.textContent!.trim())).toEqual(["Intro", "First part", "Second part"]);
    host.querySelector("bk-prose")!.insertAdjacentHTML("beforeend", "<h2>Third part</h2>");
    await frames(6);
    expect(links(inProse).map((a) => a.textContent!.trim())).toContain("Third part");
  });

  it("horizontal: the links are in a row on the line of the page and wrap; on a narrow page the name is above them", async () => {
    const el = await mount();
    el.style.width = "800px";
    el.orientation = "horizontal";
    await el.updateComplete;
    const title = el.shadowRoot!.querySelector(".title")!;
    const box = (n: Element) => n.getBoundingClientRect();
    const textStart = (a: Element) => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().left; };
    const tops = () => new Set(links(el).map((a) => Math.round(box(a).top))).size;
    expect(tops()).toBe(1);
    expect(textStart(title)).toBeCloseTo(box(el).left, 0);
    expect(textStart(links(el)[0])).toBeGreaterThan(box(title).right);
    expect(textStart(links(el)[2]) - box(links(el)[2]).left).toBeCloseTo(textStart(links(el)[0]) - box(links(el)[0]).left, 0);
    const mark = getComputedStyle(links(el)[0], "::after");
    expect(parseFloat(mark.height)).toBeGreaterThan(0);
    expect(getComputedStyle(links(el)[1], "::after").content).toBe("none");
    el.style.width = "300px";
    expect(box(links(el)[0]).top).toBeGreaterThanOrEqual(box(title).bottom - 1);
    expect(textStart(links(el)[0])).toBeCloseTo(box(el).left, 0);
    el.style.width = "120px";
    expect(tops()).toBeGreaterThan(1);
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
  });
});
