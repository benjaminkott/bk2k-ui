import { afterEach, describe, expect, it } from "vitest";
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
});
