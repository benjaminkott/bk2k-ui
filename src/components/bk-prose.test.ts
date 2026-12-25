import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-prose.js";
import { closeFence, markdownBlocks, type BkProse } from "./bk-prose.js";
import type { BkCode } from "./bk-code.js";
import type { BkSegmented } from "./bk-segmented.js";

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

describe("bk-prose: the space around headings and blocks", () => {
  const top = (n: Element) => parseFloat(getComputedStyle(n).marginBlockStart);
  const px = (a: Element, b: Element) => b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;

  it("a heading at the default size keeps its space; a larger one gets more above than below", async () => {
    const el = await mount("<p>Text</p><h2>Two</h2><p>Text</p><h3>Three</h3><p>Text</p>");
    const [h2, h3] = [root(el).querySelector("h2")!, root(el).querySelector("h3")!];
    expect([top(h2), top(h3)]).toEqual([16, 16]);
    expect(getComputedStyle(h2).marginBlockEnd).toBe("8px");
    el.style.setProperty("--bk-prose-h2-size", "30px");
    expect(top(h2)).toBeGreaterThanOrEqual(36);
    expect(parseFloat(getComputedStyle(h2).marginBlockEnd)).toBeGreaterThan(8);
    expect(top(h2)).toBeGreaterThan(2 * parseFloat(getComputedStyle(h2).marginBlockEnd));
    expect(top(h3)).toBe(16);
  });

  it("a table after a code block has more space than a paragraph after it", async () => {
    const el = await mount("<pre><code>a</code></pre><table><tr><td>b</td></tr></table><p>c</p>");
    const [code, table, p] = [...root(el).children];
    expect(px(code, table)).toBe(18);
    expect(px(table, p)).toBe(12);
  });

  it("a table has one round frame around its content, lines between the rows, and code on the line of the text", async () => {
    const el = await mount(`<table><thead><tr><th>Key</th><th>Text</th></tr></thead><tbody><tr><td><code>a</code></td><td>x <code>b</code></td></tr><tr><td>c</td><td>d</td></tr></tbody></table>`);
    const table = root(el).querySelector("table")!;
    const cells = [...table.querySelectorAll("th, td")];
    expect(parseFloat(getComputedStyle(table).borderTopLeftRadius)).toBeGreaterThan(0);
    expect(cells.map((c) => getComputedStyle(c).borderBlockEndWidth)).toEqual(["1px", "1px", "1px", "1px", "0px", "0px"]);
    expect(table.getBoundingClientRect().right - cells[1].getBoundingClientRect().right).toBeCloseTo(1, 0);
    const start = (n: Node) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().left; };
    const [lead, inside] = table.querySelectorAll("code");
    expect(start(lead)).toBeCloseTo(start(cells[0]), 1);
    expect(getComputedStyle(inside).marginInlineStart).toBe("0px");
  });
});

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


describe("bk-prose code fences", () => {
  it("a closing fence has no info string: inside a ``` fence, a line ```js does not close it", () => {
    const md = "```markdown\n# Title\n```js\nconst x = 1;\n```\n\nText after\n```\n\nLast";
    // "```js" opens nothing inside the fence, the bare "```" closes it, and the blank line after it ends the block.
    expect(markdownBlocks(md)).toEqual(["```markdown\n# Title\n```js\nconst x = 1;\n```", "Text after\n```\n\nLast"]);
    expect(closeFence("```md\n# Title\n```js")).toBe("```md\n# Title\n```js\n```");
    expect(closeFence("````md\n```js\nx\n```")).toBe("````md\n```js\nx\n```\n````");
    expect(closeFence("```md\nx\n```")).toBe("```md\nx\n```");
  });
});

describe("bk-prose Markdown preview", () => {
  const escape = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const inline = (t: string) => escape(t).replace(/`([^`]+)`/g, "<code>$1</code>");
  /** A small Markdown parser for the tests: fences of any length, headings, tables and paragraphs. */
  const parse = (md: string): string => markdownBlocks(md).map((block) => {
    const lines = block.split("\n");
    let out = "";
    for (let i = 0; i < lines.length;) {
      const fence = /^(`{3,})\s*([\w+-]*)\s*$/.exec(lines[i]);
      if (fence) {
        const body: string[] = [];
        for (i++; i < lines.length && !(lines[i].startsWith(fence[1]) && !lines[i].slice(fence[1].length).replace(/`/g, "").trim()); i++) body.push(lines[i]);
        i++;
        out += `<pre><code${fence[2] ? ` class="language-${fence[2]}"` : ""}>${escape(body.join("\n"))}\n</code></pre>`;
      } else if (/^#{1,6} /.test(lines[i])) {
        const [, hashes, text] = /^(#+) (.*)$/.exec(lines[i++])!;
        out += `<h${hashes.length}>${inline(text)}</h${hashes.length}>`;
      } else if (lines[i].startsWith("|")) {
        const rows: string[][] = [];
        for (; i < lines.length && lines[i].startsWith("|"); i++) {
          if (!/^\|[\s|:-]+\|$/.test(lines[i])) rows.push(lines[i].slice(1, -1).split("|").map((c) => c.trim()));
        }
        out += `<table>${rows.map((r, n) => `<tr>${r.map((c) => (n ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join("")}</tr>`).join("")}</table>`;
      } else out += `<p>${inline(lines[i++])}</p>`;
    }
    return out;
  }).join("");

  async function prose(markdown: string, withParse = true) {
    const el = document.createElement("bk-prose");
    if (withParse) el.parse = parse;
    el.markdown = markdown;
    document.body.append(el);
    await el.updateComplete;
    await settle();
    return el;
  }
  const switches = (el: BkProse) => [...root(el).querySelectorAll<BkSegmented>("bk-segmented")];
  const preview = (el: BkProse) => root(el).querySelector<HTMLElement>("[part=preview]")!;
  async function choose(el: BkProse, group: BkSegmented, value: string) {
    await group.updateComplete;
    group.querySelector<HTMLElement>(`bk-segmented-item[value=${value}]`)!.click();
    await group.updateComplete;
    await el.updateComplete;
  }

  const readme = [
    "Here is the file:",
    "",
    "````markdown",
    "# Title",
    "",
    "| a | b |",
    "|---|---|",
    "| `x` | 1 |",
    "",
    "```js",
    "const x = 1;",
    "",
    "const y = 2;",
    "```",
    "",
    "```md",
    "## Nested",
    "```",
    "````",
    "",
    "Copy it.",
  ].join("\n");
  const source = readme.split("\n").slice(3, 18).join("\n");

  it("shows a switch only for markdown, md and mdown, and only with parse", async () => {
    const el = await prose("```markdown\n# A\n```\n\n```md\n# B\n```\n\n```mdown\n# C\n```\n\n```js\nx\n```\n\n```\nplain\n```");
    expect(switches(el)).toHaveLength(3);
    expect(root(el).querySelectorAll("bk-code")).toHaveLength(5);
    // The source view is the default; the preview is not parsed until the user selects it.
    expect(switches(el).map((s) => s.value)).toEqual(["source", "source", "source"]);
    expect(preview(el).hidden).toBe(true);
    expect(preview(el).childNodes).toHaveLength(0);
    // The switch is a named radio group with two segments.
    expect(switches(el)[0].getAttribute("aria-label")).toBe("Markdown view");
    expect([...switches(el)[0].querySelectorAll("bk-segmented-item")].map((i) => i.textContent)).toEqual(["Source", "Preview"]);

    const html = document.createElement("bk-prose");
    html.html = `<pre><code class="language-markdown"># A</code></pre>`;
    document.body.append(html);
    await html.updateComplete;
    expect(root(html).querySelector("bk-code")).not.toBeNull();
    expect(switches(html)).toHaveLength(0);
  });

  it("keeps the four-backtick block with inner fences as one block and previews it with parse", async () => {
    const el = await prose(readme);
    expect(root(el).querySelectorAll(":scope > *")).toHaveLength(3);
    const code = root(el).querySelector<BkCode>("[part=markdown] > bk-code")!;
    await code.updateComplete;
    expect(code.code).toBe(source);
    await choose(el, switches(el)[0], "preview");
    const p = preview(el);
    expect(p.hidden).toBe(false);
    expect(getComputedStyle(code.shadowRoot!.querySelector("pre")!).display).toBe("none");
    expect(p.querySelector("h1")!.textContent).toBe("Title");
    // The headings of a preview have no id: they are not part of the outline of the text.
    expect(p.querySelector("h1")!.id).toBe("");
    expect(p.querySelector("td code")!.textContent).toBe("x");
    // The inner code blocks are bk-code; the nested Markdown block shows only as code, without a switch.
    const inner = [...p.querySelectorAll<BkCode>("bk-code")];
    expect(inner).toHaveLength(2);
    await Promise.all(inner.map((b) => b.updateComplete));
    expect(inner[0].code).toBe("const x = 1;\n\nconst y = 2;");
    expect(inner[1].dataset.language).toBe("md");
    expect(p.querySelector("bk-segmented")).toBeNull();
    expect(switches(el)).toHaveLength(1);
    // The preview has the frame of the code block: the same border and radius.
    const frame = getComputedStyle(p);
    const base = getComputedStyle(code.shadowRoot!.querySelector("[part=base]")!);
    expect(frame.borderInlineStartWidth).toBe(base.borderInlineStartWidth);
    expect(frame.borderInlineStartColor).toBe(base.borderInlineStartColor);
    expect(frame.borderEndEndRadius).toBe(base.borderStartEndRadius);
    expect(base.borderEndEndRadius).toBe("0px");
    // Back to the source.
    await choose(el, switches(el)[0], "source");
    expect(p.hidden).toBe(true);
    expect(getComputedStyle(code.shadowRoot!.querySelector("pre")!).display).not.toBe("none");
  });

  it("copies the unchanged Markdown source in both views", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const el = await prose(readme);
    const code = root(el).querySelector<BkCode>("[part=markdown] > bk-code")!;
    await code.updateComplete;
    code.shadowRoot!.querySelector<HTMLElement>("[part=copy]")!.click();
    await code.updateComplete;
    expect(write).toHaveBeenLastCalledWith(source);
    await choose(el, switches(el)[0], "preview");
    code.shadowRoot!.querySelector<HTMLElement>("[part=copy]")!.click();
    await code.updateComplete;
    expect(write).toHaveBeenLastCalledWith(source);
    expect(write).toHaveBeenCalledTimes(2);
    write.mockRestore();
  });

  it("scrolls a wide table inside the preview, not the page", async () => {
    const wide = "| " + Array.from({ length: 30 }, (_, i) => `column-${i}-with-a-long-name`).join(" | ") + " |";
    const el = await prose("```md\n" + wide + "\n|---|\n```");
    el.style.inlineSize = "320px";
    await choose(el, switches(el)[0], "preview");
    expect(preview(el).getBoundingClientRect().width).toBeLessThanOrEqual(320);
    expect(el.scrollWidth).toBeLessThanOrEqual(320);
  });

  it("works by keyboard: the arrow keys select the view, Tab moves on to the copy button", async () => {
    const el = await prose("```md\n# Title\n```");
    const group = switches(el)[0];
    await group.updateComplete;
    const code = root(el).querySelector<BkCode>("bk-code")!;
    group.querySelector<HTMLElement>("bk-segmented-item[value=source]")!.focus();
    await userEvent.keyboard("{ArrowRight}");
    await group.updateComplete;
    expect(group.value).toBe("preview");
    expect(preview(el).hidden).toBe(false);
    expect(preview(el).querySelector("h1")!.textContent).toBe("Title");
    await userEvent.keyboard("{ArrowLeft}");
    await group.updateComplete;
    expect(group.value).toBe("source");
    expect(preview(el).hidden).toBe(true);
    await userEvent.keyboard("{Tab}");
    expect(code.shadowRoot!.activeElement).toBe(code.shadowRoot!.querySelector("[part=copy]"));
  });

  it("does not leak the input event of the switch", async () => {
    const el = await prose("```md\n# Title\n```");
    const seen: Event[] = [];
    document.body.addEventListener("input", (e) => seen.push(e));
    await choose(el, switches(el)[0], "preview");
    expect(seen).toHaveLength(0);
  });

  it("while streaming, an open fence disables the switch; the selected view stays while the text grows and when it ends", async () => {
    const el = document.createElement("bk-prose");
    el.parse = parse;
    el.streaming = true;
    document.body.append(el);
    el.append("Intro\n\n````md\n# Title\n```js\nx");
    await el.updateComplete;
    await settle();
    expect(switches(el)).toHaveLength(1);
    expect(switches(el)[0].hasAttribute("disabled")).toBe(true);
    el.append("\n```\n````");
    await el.updateComplete;
    let group = switches(el)[0];
    expect(group.hasAttribute("disabled")).toBe(false);
    await choose(el, group, "preview");
    expect(preview(el).querySelector("h1")!.textContent).toBe("Title");
    // The block is still the last one: the next chunk parses it again, and it keeps the preview.
    el.append("\nMore text");
    await el.updateComplete;
    group = switches(el)[0];
    expect(group.getAttribute("value")).toBe("preview");
    expect(preview(el).hidden).toBe(false);
    el.append("\n\nNext paragraph");
    el.streaming = false;
    await el.updateComplete;
    expect(switches(el)[0].getAttribute("value")).toBe("preview");
    expect(preview(el).querySelector("h1")!.textContent).toBe("Title");
    // A new text starts with the source again.
    el.markdown = "````md\n# Other\n````";
    await el.updateComplete;
    expect(switches(el)[0].getAttribute("value")).toBe("source");
  });
});
