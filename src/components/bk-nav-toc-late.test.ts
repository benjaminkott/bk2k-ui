import { afterEach, describe, expect, it } from "vitest";
import "./bk-nav-toc.js";
import type { BkNavToc } from "./bk-nav-toc.js";

// This file defines bk-prose only after bk-nav-toc, as a loader that loads both at once can do.
const frames = async (n = 4) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); };
const links = (el: BkNavToc) => [...el.shadowRoot!.querySelectorAll<HTMLAnchorElement>("a.link")].map((a) => a.textContent!.trim());

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-nav-toc before bk-prose", () => {
  it("lists the headings of a bk-prose that the page defines later, as the container and inside the container", async () => {
    expect(customElements.get("bk-prose")).toBeUndefined();
    const host = document.createElement("div");
    host.innerHTML = `<bk-nav-toc id="own" for="doc"></bk-nav-toc><bk-nav-toc id="inside" for="page"></bk-nav-toc>
      <bk-prose id="doc"><h2 id="apps">Apps</h2><p>Text</p><h3 id="ports">Ports</h3></bk-prose>
      <section id="page"><bk-prose><h2 id="logs">Logs</h2></bk-prose></section>`;
    document.body.append(host);
    const own = host.querySelector<BkNavToc>("#own")!;
    const inside = host.querySelector<BkNavToc>("#inside")!;
    await own.updateComplete;
    await inside.updateComplete;
    await frames();
    expect(links(own)).toEqual([]);
    await import("./bk-prose.js");
    await frames();
    expect(links(own)).toEqual(["Apps", "Ports"]);
    expect(links(inside)).toEqual(["Logs"]);
  });
});
