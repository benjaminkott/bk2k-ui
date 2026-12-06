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

describe("bk-prose streaming", () => {
  // A tiny stand-in for a Markdown parser: paragraphs, and fences as pre/code.
  const parse = (md: string) => md.split(/\n{2,}/).map((b) => {
    const fence = /^```(\w*)\n([\s\S]*?)\n```$/.exec(b);
    return fence ? `<pre><code class="language-${fence[1]}">${fence[2]}</code></pre>` : `<p>${b}</p>`;
  }).join("");

  it("append() updates only the last block: the nodes of earlier blocks stay", async () => {
    const el = document.createElement("bk-prose");
    el.parse = parse;
    el.streaming = true;
    document.body.append(el);
    el.append("First paragraph.\n\nSec");
    await el.updateComplete;
    const first = root(el).querySelector("p")!;
    expect(first.textContent).toBe("First paragraph.");
    el.append("ond one");
    await el.updateComplete;
    expect(root(el).querySelector("p")).toBe(first);
    expect(root(el).querySelectorAll("p")[1].textContent).toBe("Second one");
    // The caret is decorative and sits at the end of the last block.
    const caret = root(el).querySelector("[part=caret]")!;
    expect(caret.getAttribute("aria-hidden")).toBe("true");
    expect(caret.parentElement).toBe(root(el).querySelectorAll("p")[1]);
    el.streaming = false;
    await el.updateComplete;
    expect(root(el).querySelector("[part=caret]")).toBeNull();
  });

  it("an open code fence renders as code", async () => {
    const el = document.createElement("bk-prose");
    el.parse = parse;
    el.streaming = true;
    document.body.append(el);
    el.append("Run:\n\n```sh\nmake che");
    await el.updateComplete;
    await settle();
    const block = root(el).querySelector<BkCode>("bk-code")!;
    expect(block).not.toBeNull();
    await block.updateComplete;
    expect(block.code).toBe("make che");
  });

  it("turns data-citation links into citation markers", async () => {
    const el = await mount(`<p>Pagination gives way <a data-citation="1" href="https://example.com/r" title="Release notes">1</a>.</p>`);
    const marker = root(el).querySelector("bk-message-citation")!;
    expect(marker.index).toBe(1);
    expect(marker.href).toBe("https://example.com/r");
    expect(marker.heading).toBe("Release notes");
    expect(root(el).querySelector("a[data-citation]")).toBeNull();
  });

  it("shows its children as the text and gives headings without an id a unique one", async () => {
    const el = document.createElement("bk-prose");
    el.innerHTML = "<h2>Getting started</h2><p>One</p><h2>Getting started</h2><h3 id='kept'>Kept</h3>";
    document.body.append(el);
    await el.updateComplete;
    await settle();
    expect([...root(el).querySelectorAll("h2, h3")].map((h) => h.id)).toEqual(["getting-started", "getting-started-2", "kept"]);
    el.querySelector("p")!.textContent = "Changed";
    await settle();
    expect(root(el).querySelector("p")!.textContent).toBe("Changed");
    expect([...root(el).querySelectorAll("h2")].map((h) => h.id)).toEqual(["getting-started", "getting-started-2"]);
  });

  it("sets headings in the heading font", async () => {
    const el = await mount("<h2>Title</h2>");
    el.style.setProperty("--bk-font-heading", "serif");
    expect(getComputedStyle(root(el).querySelector("h2")!).fontFamily).toBe("serif");
  });
});

describe("bk-prose quotes", () => {
  it("a figure with a quote is one filled block, its caption the source with the name in the text colour", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-prose><figure><blockquote><p>Runs in the background now.</p></blockquote><figcaption><cite>Alex Rivera</cite>, Product lead</figcaption></figure></bk-prose>`;
    document.body.append(host);
    const prose = host.querySelector("bk-prose")!;
    await (prose as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    const root = prose.shadowRoot!;
    const figure = getComputedStyle(root.querySelector("figure")!);
    const quote = getComputedStyle(root.querySelector("blockquote")!);
    const cite = getComputedStyle(root.querySelector("cite")!);
    expect(figure.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(quote.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(cite.fontStyle).toBe("normal");
    expect(parseFloat(getComputedStyle(root.querySelector("figcaption")!).marginBlockStart)).toBeGreaterThan(0);
    host.remove();
  });
});

describe("bk-prose definition lists", () => {
  it("shows the term in semibold, the definition without an indent and a paragraph gap between entries", async () => {
    const el = await mount("<dl><dt>First</dt><dd>One.</dd><dt>Second</dt><dd>Two.</dd></dl><p>After</p>");
    const dl = root(el).querySelector("dl")!;
    const [dt1, dd1, dt2] = [...dl.children] as HTMLElement[];
    expect(Number(getComputedStyle(dt1).fontWeight)).toBeGreaterThanOrEqual(600);
    expect(getComputedStyle(dd1).marginInlineStart).toBe("0px");
    expect(getComputedStyle(dd1).fontWeight).toBe(getComputedStyle(el).fontWeight);
    const gap = parseFloat(getComputedStyle(root(el).querySelector("dl")!).marginBottom);
    expect(gap).toBeGreaterThan(0);
    expect(parseFloat(getComputedStyle(dt2).marginTop)).toBe(gap);
  });

  it("sizes and spaces its headings with tokens: a document gets a larger step before each section", async () => {
    const el = await mount("<p>Intro</p><h2>Data we store</h2><p>Text</p><h3>Cookies</h3><p>Text</p>");
    const h2 = root(el).querySelector("h2")!, h3 = root(el).querySelector("h3")!;
    const before = getComputedStyle(h2).fontSize;
    el.style.cssText = "--bk-prose-h2-size: 20px; --bk-prose-h3-size: 17px; --bk-prose-h2-space-before: 48px; --bk-prose-heading-space-before: 24px; --bk-prose-heading-space-after: 10px";
    expect(before).not.toBe("20px");
    expect(getComputedStyle(h2).fontSize).toBe("20px");
    expect(getComputedStyle(h3).fontSize).toBe("17px");
    expect(getComputedStyle(h2).marginBlockStart).toBe("48px");
    expect(getComputedStyle(h3).marginBlockStart).toBe("24px");
    expect(getComputedStyle(h2).marginBlockEnd).toBe("10px");
  });
});

