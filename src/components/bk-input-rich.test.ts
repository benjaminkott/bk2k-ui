import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
import { chooseOption } from "../testing.js";
import { markdownToRichHtml, richHtmlToMarkdown } from "../internal/markdown.js";
import { isSafeHref, normalizeHref, sanitizeRichText } from "../internal/rich-text.js";
import "./bk-input-rich.js";
import type { BkInputRich } from "./bk-input-rich.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputRich> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-rich")!;
  await el.updateComplete;
  return el;
}
const editor = (el: BkInputRich) => el.shadowRoot!.querySelector<HTMLElement>(".content")!;
const button = (el: BkInputRich, cmd: string) => el.shadowRoot!.querySelector<HTMLElement & { pressed?: boolean }>(`[data-command="${cmd}"]`)!;
const internals = (el: BkInputRich) => (el as unknown as { internals: ElementInternals }).internals;

/** Selects the text `text` inside the editor. */
function selectText(el: BkInputRich, text: string) {
  const walker = document.createTreeWalker(editor(el), NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const at = n.data.indexOf(text);
    if (at < 0) continue;
    const sel = (el.shadowRoot as ShadowRoot & { getSelection(): Selection }).getSelection();
    sel.setBaseAndExtent(n, at, n, at + text.length);
    return;
  }
  throw new Error(`no text ${text}`);
}

afterEach(() => (document.body.innerHTML = ""));

describe("sanitizeRichText", () => {
  it("keeps the formats of the editor and renames close ones", () => {
    expect(sanitizeRichText("<h1>Title</h1><div>One <b>two</b> <i>three</i></div>"))
      .toBe("<h2>Title</h2><p>One <strong>two</strong> <em>three</em></p>");
  });

  it("drops scripts, media, attributes and unsafe links", () => {
    expect(sanitizeRichText(`<p style="color:red" onclick="x()">A<script>alert(1)</script><img src=x onerror=alert(1)>
      <a href="javascript:alert(1)">bad</a> <a href="https://example.com" target="_blank">good</a></p>`))
      .toBe(`<p>A bad <a href="https://example.com">good</a></p>`);
  });

  it("wraps loose text in paragraphs and unwraps blocks inside text blocks", () => {
    expect(sanitizeRichText("Loose <b>text</b><section><p>One</p><p>Two</p></section>"))
      .toBe("<p>Loose <strong>text</strong></p><p>One</p><p>Two</p>");
  });

  it("keeps nested lists inside their items and drops empty blocks", () => {
    expect(sanitizeRichText("<ul><li><p>One</p></li><ul><li>Inner</li></ul><li></li></ul><p><br></p>"))
      .toBe("<ul><li>One<ul><li>Inner</li></ul></li></ul>");
  });

  it("gives an empty string for text without content", () => {
    expect(sanitizeRichText("<p><br></p><p> </p>")).toBe("");
  });

  it("checks and completes link addresses", () => {
    expect(isSafeHref("java\tscript:alert(1)")).toBe(false);
    expect(isSafeHref("/docs")).toBe(true);
    expect(normalizeHref("example.com/a")).toBe("https://example.com/a");
    expect(normalizeHref("alex@example.com")).toBe("mailto:alex@example.com");
    expect(normalizeHref("data:text/html,x")).toBe("");
  });
});

describe("Markdown", () => {
  const md = [
    "## Release notes",
    "",
    "The export runs in the **background**. You can *close the page* and read the [docs](https://example.com/docs).",
    "",
    "- One with `code`",
    "  - Inner",
    "- Two\\",
    "  second line",
    "",
    "1. First",
    "2. Second",
    "",
    "> A quote",
    ">",
    "> - in a list",
  ].join("\n");
  const htmlOut = `<h2>Release notes</h2><p>The export runs in the <strong>background</strong>. You can <em>close the page</em> and read the <a href="https://example.com/docs">docs</a>.</p>`
    + `<ul><li>One with <code>code</code><ul><li>Inner</li></ul></li><li>Two<br>second line</li></ul><ol><li>First</li><li>Second</li></ol>`
    + `<blockquote><p>A quote</p><ul><li>in a list</li></ul></blockquote>`;

  it("turns Markdown into the formats of the field", () => {
    expect(sanitizeRichText(markdownToRichHtml(md))).toBe(htmlOut);
  });

  it("turns the HTML of the field back into the same Markdown", () => {
    expect(richHtmlToMarkdown(htmlOut)).toBe(md);
  });

  it("keeps HTML and syntax it does not know as text, and escapes marks in text", () => {
    expect(sanitizeRichText(markdownToRichHtml("<script>x</script> and [bad](javascript:alert(1))")))
      .toBe("<p>&lt;script&gt;x&lt;/script&gt; and bad</p>");
    const text = "<p>2 * 3 is not _italic_, [x] neither</p><p># not a heading</p><p>1. not a list</p>";
    expect(richHtmlToMarkdown(text)).toBe("2 \\* 3 is not \\_italic\\_, \\[x\\] neither\n\n\\# not a heading\n\n1\\. not a list");
    expect(sanitizeRichText(markdownToRichHtml(richHtmlToMarkdown(text)))).toBe(text);
  });
});

describe("bk-input-rich", () => {
  it("cleans an unchanged value when switching from Markdown to HTML", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-input-rich name="body" label="Body" format="markdown"></bk-input-rich>`;
    document.body.append(form);
    const el = form.querySelector("bk-input-rich")!;
    el.value = `<p>Hello</p><img src="data:," onerror="void 0">`;
    await el.updateComplete;
    expect(editor(el).querySelector("img")).toBeNull();
    el.format = "html";
    await el.updateComplete;
    expect(editor(el).innerHTML).toBe("<p>Hello</p>");
    expect(el.value).toBe("<p>Hello</p>");
    expect(new FormData(form).get("body")).toBe("<p>Hello</p>");
  });

  it("shows the value, cleaned, and submits it with the form", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-input-rich name="body" label="Body"></bk-input-rich>`;
    document.body.append(form);
    const el = form.querySelector("bk-input-rich")!;
    el.value = `<p>Hello <b>world</b><img src="x"></p>`;
    await el.updateComplete;
    expect(el.value).toBe("<p>Hello <strong>world</strong></p>");
    expect(editor(el).innerHTML).toBe("<p>Hello <strong>world</strong></p>");
    expect(new FormData(form).get("body")).toBe("<p>Hello <strong>world</strong></p>");
  });

  it("with format=markdown takes and gives Markdown, also in the form", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-input-rich name="body" label="Body" format="markdown"></bk-input-rich>`;
    document.body.append(form);
    const el = form.querySelector("bk-input-rich")!;
    el.value = "Hello **world**";
    await el.updateComplete;
    expect(editor(el).innerHTML).toBe("<p>Hello <strong>world</strong></p>");
    expect(new FormData(form).get("body")).toBe("Hello **world**");
    editor(el).focus();
    selectText(el, "Hello");
    await settle();
    el.execCommand("italic");
    await el.updateComplete;
    expect(el.value).toBe("*Hello* **world**");
    expect(new FormData(form).get("body")).toBe("*Hello* **world**");
  });

  it("names the text box by its label", async () => {
    const el = await mount(`<bk-input-rich label="Description" required></bk-input-rich>`);
    const ed = editor(el);
    expect(ed.getAttribute("role")).toBe("textbox");
    expect(ed.getAttribute("aria-multiline")).toBe("true");
    expect(ed.getAttribute("aria-labelledby")).toBe("label");
    expect(ed.getAttribute("aria-required")).toBe("true");
    expect(el.checkValidity()).toBe(false);
    expect(internals(el).validity.valueMissing).toBe(true);
  });

  it("typing fires input, updates the value and fires change on blur", async () => {
    const el = await mount(`<bk-input-rich label="Body"></bk-input-rich><button>after</button>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    await userEvent.click(editor(el));
    await userEvent.keyboard("Hello");
    await el.updateComplete;
    expect(el.value).toBe("<p>Hello</p>");
    expect(events.filter((e) => e === "input").length).toBeGreaterThan(0);
    expect(events).not.toContain("change");
    await userEvent.click(document.querySelector("button")!);
    expect(events.at(-1)).toBe("change");
  });

  it("the toolbar formats the selection and shows the format as pressed", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Hello world</p>"></bk-input-rich>`);
    editor(el).focus();
    selectText(el, "world");
    await settle();
    await userEvent.click(button(el, "bold"));
    await el.updateComplete;
    expect(el.value).toBe("<p>Hello <strong>world</strong></p>");
    expect(button(el, "bold").pressed).toBe(true);
    expect(deepActiveElement()).toBe(editor(el));
    await userEvent.click(button(el, "bold"));
    await el.updateComplete;
    expect(el.value).toBe("<p>Hello world</p>");
  });

  it("makes headings, quotes and lists, and a second run turns them off", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Line</p>"></bk-input-rich>`);
    editor(el).focus();
    selectText(el, "Line");
    await settle();
    el.execCommand("h2");
    expect(el.value).toBe("<h2>Line</h2>");
    await el.updateComplete;
    expect(el.queryCommandState("h2")).toBe(true);
    el.execCommand("h2");
    expect(el.value).toBe("<p>Line</p>");
    el.execCommand("ul");
    expect(el.value).toBe("<ul><li>Line</li></ul>");
    el.execCommand("ul");
    expect(el.value).toBe("<p>Line</p>");
    el.execCommand("quote");
    expect(el.value).toBe("<blockquote><p>Line</p></blockquote>");
    await settle();
    el.execCommand("quote");
    expect(el.value).toBe("<p>Line</p>");
  });

  it("the block type select makes a heading, shows the type at the caret and keeps its events inside", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Title</p><p>Text</p>"></bk-input-rich>`);
    const select = el.shadowRoot!.querySelector<HTMLElement & { value: string; showPicker(): void }>("bk-select[data-command='block']")!;
    const outside: string[] = [];
    el.addEventListener("change", () => outside.push("change"));
    editor(el).focus();
    selectText(el, "Title");
    await settle();
    expect(select.value).toBe("p");
    await chooseOption(select, "h2");
    await el.updateComplete;
    expect(el.value).toBe("<h2>Title</h2><p>Text</p>");
    expect(outside).toEqual([]);
    await settle();
    expect(deepActiveElement()).toBe(editor(el));
    await el.updateComplete;
    expect(select.value).toBe("h2");
    selectText(el, "Text");
    await settle();
    await el.updateComplete;
    expect(select.value).toBe("p");
  });

  it("wraps the selection in inline code and unwraps it", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Run npm test now</p>"></bk-input-rich>`);
    editor(el).focus();
    selectText(el, "npm test");
    await settle();
    el.execCommand("code");
    expect(el.value).toBe("<p>Run <code>npm test</code> now</p>");
    selectText(el, "npm");
    await settle();
    el.execCommand("code");
    expect(el.value).toBe("<p>Run npm test now</p>");
  });

  it("the link row adds a link to the selection and removes it", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>See the docs</p>"></bk-input-rich>`);
    editor(el).focus();
    selectText(el, "docs");
    await settle();
    await userEvent.keyboard("{Control>}k{/Control}");
    await el.updateComplete;
    const row = el.shadowRoot!.querySelector(".link")!;
    expect(row).not.toBeNull();
    await userEvent.keyboard("example.com/docs{Enter}");
    await el.updateComplete;
    expect(el.value).toBe(`<p>See the <a href="https://example.com/docs">docs</a></p>`);
    expect(el.shadowRoot!.querySelector(".link")).toBeNull();
    expect(deepActiveElement()).toBe(editor(el));
    await settle();
    el.execCommand("link", "");
    expect(el.value).toBe("<p>See the docs</p>");
  });

  it("the link row refuses an unsafe address and Escape closes it", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Text</p>"></bk-input-rich>`);
    editor(el).focus();
    selectText(el, "Text");
    await settle();
    el.execCommand("link");
    await el.updateComplete;
    await userEvent.keyboard("javascript:alert(1){Enter}");
    await el.updateComplete;
    expect(el.value).toBe("<p>Text</p>");
    expect(el.shadowRoot!.querySelector(".link bk-input-text")!.getAttribute("error")).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".link")).toBeNull();
    expect(deepActiveElement()).toBe(editor(el));
  });

  it("Markdown at the start of a paragraph makes a heading or a list", async () => {
    const el = await mount(`<bk-input-rich label="Body"></bk-input-rich>`);
    await userEvent.click(editor(el));
    await userEvent.keyboard("## Title");
    await el.updateComplete;
    expect(el.value).toBe("<h2>Title</h2>");
    await userEvent.keyboard("{Enter}- Item");
    await el.updateComplete;
    expect(el.value).toBe("<h2>Title</h2><ul><li>Item</li></ul>");
  });

  it("Ctrl+B makes bold text", async () => {
    const el = await mount(`<bk-input-rich label="Body"></bk-input-rich>`);
    await userEvent.click(editor(el));
    await userEvent.keyboard("a {Control>}b{/Control}bold");
    await el.updateComplete;
    expect(el.value).toBe("<p>a <strong>bold</strong></p>");
  });

  it("cleans pasted HTML", async () => {
    const el = await mount(`<bk-input-rich label="Body"></bk-input-rich>`);
    await userEvent.click(editor(el));
    const data = new DataTransfer();
    data.setData("text/html", `<h1 style="color:red">Big</h1><p>Text <img src="x"><a href="javascript:x">bad</a></p>`);
    data.setData("text/plain", "Big\n\nText bad");
    editor(el).dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true, composed: true }));
    await el.updateComplete;
    expect(el.value).toBe("<h2>Big</h2><p>Text bad</p>");
    expect(editor(el).querySelector("[style], img")).toBeNull();
  });

  it("a toolbar of the app runs commands and gets pressed", async () => {
    const el = await mount(`<bk-input-rich label="Body" value="<p>Hello world</p>">
      <div slot="toolbar"><button type="button" data-command="italic">Italic</button></div>
    </bk-input-rich>`);
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=toolbar]")!.assignedElements()).toHaveLength(1);
    const own = el.querySelector<HTMLButtonElement>("[data-command]")!;
    editor(el).focus();
    selectText(el, "world");
    await settle();
    await userEvent.click(own);
    await el.updateComplete;
    expect(el.value).toBe("<p>Hello <em>world</em></p>");
    expect(own.getAttribute("aria-pressed")).toBe("true");
  });

  it("form reset restores the start value; disabled and readonly stop editing", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-input-rich name="body" value="<p>Start</p>"></bk-input-rich>`;
    document.body.append(form);
    const el = form.querySelector("bk-input-rich")!;
    await el.updateComplete;
    el.value = "<p>Changed</p>";
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("<p>Start</p>");
    expect(editor(el).innerHTML).toBe("<p>Start</p>");
    el.readonly = true;
    await el.updateComplete;
    expect(editor(el).getAttribute("contenteditable")).toBe("false");
    expect(el.execCommand("bold")).toBe(false);
    expect(button(el, "bold").hasAttribute("disabled")).toBe(true);
  });
});

describe("bk-input-rich maxlength and counter", () => {
  const counter = (el: BkInputRich) => el.shadowRoot!.querySelector<HTMLElement>("[part=counter]")!;
  const live = (el: BkInputRich) => el.shadowRoot!.querySelector("[aria-live]")!.textContent;

  it("counts the characters without the markup and describes the field", async () => {
    const el = await mount(`<bk-input-rich label="Notes" counter maxlength="20" value="<p>Hello <strong>bold</strong></p>"></bk-input-rich>`);
    expect(counter(el).textContent).toBe("10 / 20");
    expect(el.shadowRoot!.querySelector("#counter")!.textContent).toBe("10 of 20 characters");
    expect(editor(el).getAttribute("aria-describedby")).toBe("counter");
    expect(live(el)).toBe("");
  });

  it("is invalid with tooLong over the limit and valid again under it", async () => {
    const el = await mount(`<bk-input-rich counter maxlength="5" value="<p>abcdef</p>"></bk-input-rich>`);
    expect(internals(el).validity.tooLong).toBe(true);
    expect(el.checkValidity()).toBe(false);
    el.value = "<p>abcde</p>";
    await el.updateComplete;
    expect(internals(el).validity.tooLong).toBe(false);
    expect(el.checkValidity()).toBe(true);
  });

  it("warns from 90 %, shows danger at the limit and announces once for each step", async () => {
    const el = await mount(`<bk-input-rich counter maxlength="10" value="<p>12345678</p>"></bk-input-rich>`);
    expect(counter(el).className).toBe("");
    el.value = "<p>123456789</p>";
    await el.updateComplete;
    expect(counter(el).className).toBe("warn");
    expect(live(el)).toBe("1 character left");
    el.value = "<p>12345678</p>";
    await el.updateComplete;
    expect(live(el)).toBe("");
    el.value = "<p>1234567890</p>";
    await el.updateComplete;
    expect(counter(el).className).toBe("limit");
    expect(live(el)).toBe("0 characters left");
  });
});
