import { describe, expect, it } from "vitest";
import { parseJson } from "./json.js";
import { isWebAddress, looksLikeMarkdown, markdownHtml, nestedJson, tableColumns } from "./json-text.js";

const dom = (markdown: string) => new DOMParser().parseFromString(markdownHtml(markdown), "text/html").body;

describe("Markdown in a value", () => {
  it("recognises Markdown, and no plain text", () => {
    for (const text of ["# Title", "a\n\n```js\nx\n```", "- one\n- two", "1. one\n2. two", "a **strong** word", "[a](https://example.com)", "| a | b |\n|---|---|\n| 1 | 2 |"]) {
      expect(looksLikeMarkdown(text), text).toBe(true);
    }
    for (const text of ["Plain text.\nTwo lines.", "#tag", "a - b - c", "2 * 3 * 4", "- one entry", "a | b", "x"]) expect(looksLikeMarkdown(text), text).toBe(false);
  });

  it("formats text, code blocks and tables", () => {
    const body = dom("# Title\n\nA **word**.\n\n```html\n<b>x</b>\n\ny\n```\n\n| a | b |\n|---|:-:|\n| `1` | x \\| y |\n| 2 |\n\nEnd");
    expect([...body.children].map((el) => el.localName)).toEqual(["h2", "p", "pre", "table", "p"]);
    expect(body.querySelector("pre > code.language-html")!.textContent).toBe("<b>x</b>\n\ny");
    expect([...body.querySelectorAll("td")].map((td) => td.textContent)).toEqual(["1", "x | y", "2", ""]);
  });

  it("keeps the HTML of the source as text, and only web addresses as links", () => {
    const evil = [
      "<script>alert(1)</script><img src=x onerror=alert(1)>", "[a](javascript:alert(1))", "[b](data:text/html,x)", "[c](/admin/delete)", "[d](mailto:a@example.com)",
      "[e](JaVa\tscript:alert(1))", "![f](https://example.com/pixel.png)", "<https://example.com/ok>", '```"><img src=x>\n</code></pre><img src=x>\n```', "| <img src=x> | b |\n|---|---|\n| <iframe> | [g](vbscript:x) |",
    ].join("\n\n");
    const body = dom(evil);
    expect(body.querySelector("script, img, iframe, [onerror], [style]")).toBeNull();
    expect([...body.querySelectorAll("a")].map((a) => a.getAttribute("href")).every((href) => /^https:\/\/example\.com\//.test(href!))).toBe(true);
    expect(body.querySelector("a[href='https://example.com/ok']")).not.toBeNull();
    expect(body.textContent).toContain("<script>alert(1)</script>");
  });

  it("an open code block ends with the text", () => {
    expect(dom("```\na\nb").querySelector("code")!.textContent).toBe("a\nb");
  });
});

it("finds JSON in a string, but not a single value", () => {
  expect(nestedJson(' {"a":1}')?.children).toHaveLength(1);
  for (const text of ["12", '"a"', "{a}", "[link](x)", ""]) expect(nestedJson(text), text).toBeUndefined();
});

it("recognises a text that is one web address", () => {
  expect(isWebAddress("https://example.com/a?b=c#d")).toBe(true);
  for (const text of ["javascript:alert(1)", "see https://example.com", "https://", "ftp://example.com", "https://a b"]) expect(isWebAddress(text), text).toBe(false);
});

it("finds the columns of similar objects", () => {
  const columns = (text: string) => tableColumns(parseJson(text));
  expect(columns('[{"a":1,"b":2},{"b":3,"a":4,"c":5}]')).toEqual(["a", "b", "c"]);
  for (const text of ['[{"a":1}]', "[1,2]", '[{"a":1},2]', '[{"a":1},{"b":1},{"c":1},{"d":1}]', "[{},{}]", '{"a":1}']) expect(columns(text), text).toBeUndefined();
  const wide = JSON.stringify(Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`k${i}`, i])));
  expect(columns(`[${wide},${wide}]`)).toBeUndefined();
});
