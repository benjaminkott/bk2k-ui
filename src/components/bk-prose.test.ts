import { afterEach, describe, expect, it } from "vitest";
import "./bk-prose.js";
import type { BkProse } from "./bk-prose.js";
import type { BkCode } from "./bk-code.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(html: string) {
  const el = document.createElement("bk-prose");
  el.html = html;
  document.body.append(el);
  await el.updateComplete;
  await settle();
  return el;
}
const root = (el: BkProse) => el.shadowRoot!.querySelector("[part=content]")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-prose", () => {
  it("shows the HTML and turns code blocks into copyable bk-code", async () => {
    const el = await mount(`<p>Run <code>make check</code>:</p><pre><code class="language-sh">make check\n</code></pre><ul><li>one</li></ul>`);
    expect(root(el).querySelector("p")!.textContent).toBe("Run make check:");
    expect(root(el).querySelector("pre")).toBeNull();
    const block = root(el).querySelector<BkCode>("bk-code")!;
    expect(block.copyable).toBe(true);
    expect(block.dataset.language).toBe("sh");
    await block.updateComplete;
    expect(block.code).toBe("make check");
    // Inline code gets a background; the paragraph keeps a readable measure.
    expect(getComputedStyle(root(el).querySelector("code")!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(root(el).querySelector("p")!).maxInlineSize).not.toBe("none");
  });

  it("tints marked text and mentions, and keeps the colours of highlighted code", async () => {
    const el = await mount(`<p><a data-mention href="#mina">@Mina Okafor</a> the <mark>second paragraph</mark> is out of date, says <span data-mention>@Jonas</span>.</p>
      <pre><code class="language-ts"><span class="hljs-keyword">const</span> a = 1;</code></pre>`);
    const style = (sel: string) => getComputedStyle(root(el).querySelector(sel)!);
    expect(style("mark").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(style("a[data-mention]").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(style("a[data-mention]").textDecorationLine).toBe("none");
    expect(style("span[data-mention]").backgroundColor).toBe(style("a[data-mention]").backgroundColor);
    const block = root(el).querySelector<BkCode>("bk-code")!;
    await block.updateComplete;
    expect(block.code).toBe("const a = 1;");
    expect(block.shadowRoot!.querySelector("code .hljs-keyword")!.textContent).toBe("const");
  });

  it("replaces its content when the HTML changes and lists its images", async () => {
    const el = await mount(`<p>First</p>`);
    el.html = `<p>Second</p><img alt="a" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><img alt="b" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">`;
    await el.updateComplete;
    expect(root(el).textContent).toBe("Second");
    expect(el.images.map((i) => i.alt)).toEqual(["a", "b"]);
    el.images[0].dataset.zoom = "";
    expect(getComputedStyle(el.images[0]).cursor).toBe("zoom-in");
    expect(getComputedStyle(el.images[1]).cursor).not.toBe("zoom-in");
  });
});

describe("bk-prose wrapping and anchors", () => {
  it("balances headings, prettifies text and keeps a heading with an id below a sticky header", async () => {
    const el = await mount(`<h2 id="x">Title</h2><p>Text</p>`);
    expect(getComputedStyle(root(el).querySelector("h2")!).textWrapStyle).toBe("balance");
    expect(getComputedStyle(root(el).querySelector("p")!).textWrapStyle).toBe("pretty");
    expect(parseFloat(getComputedStyle(root(el).querySelector("h2")!).scrollMarginTop)).toBeGreaterThan(0);
  });
});
