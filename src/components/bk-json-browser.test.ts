import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-json-browser.js";
import type { BkJsonBrowser } from "./bk-json-browser.js";
import type { JsonSelectDetail } from "./bk-json.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkSegmented } from "./bk-segmented.js";
import type { BkSplit } from "./bk-split.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import { settled } from "../testing.js";
import { frames } from "../test-utils.js";

const DOC = JSON.stringify({
  id: 7,
  text: "# Title\n\nA **word**.",
  plain: "one\ntwo",
  url: "https://example.com/a",
  nested: '{"inner": {"deep": 1.0}}',
  list: [{ name: "Alpha", n: 1 }, { name: "Beta", n: 2, more: { x: 1 } }],
  meta: { owner: "alpha", tags: ["a", "b"] },
});

async function mount(text = DOC, setup?: (el: BkJsonBrowser) => void, width = "1000px"): Promise<BkJsonBrowser> {
  const box = document.createElement("div");
  box.style.width = width;
  const el = document.createElement("bk-json-browser");
  el.textContent = text;
  setup?.(el);
  box.append(el);
  document.body.append(box);
  await done(el);
  return el;
}
async function done(el: BkJsonBrowser) {
  await settled(el);
  await frames(2);
  await settled(el);
}
const $ = <T extends Element = HTMLElement>(el: BkJsonBrowser, selector: string) => el.renderRoot.querySelector<T>(selector);
const rows = (el: BkJsonBrowser) => [...$(el, ".tree > bk-json")!.shadowRoot!.querySelectorAll<BkTreeItem>("bk-tree-item")];
const labels = (el: BkJsonBrowser) => rows(el).map((i) => i.label);
const click = async (el: BkJsonBrowser, label: string) => {
  rows(el).find((i) => i.label === label)!.renderRoot.querySelector<HTMLElement>(".row")!.click();
  await done(el);
};
const button = (el: BkJsonBrowser, label: string) => [...el.renderRoot.querySelectorAll("bk-button")].find((b) => b.label === label)!;
const content = (el: BkJsonBrowser) => $(el, ".content")!;
const search = async (el: BkJsonBrowser, text: string) => {
  const field = $<BkInputText>(el, "bk-input-text")!;
  field.value = text;
  field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  await done(el);
  return field;
};
const enter = async (el: BkJsonBrowser, shiftKey = false) => {
  $(el, "bk-input-text")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey, bubbles: true, composed: true, cancelable: true }));
  await done(el);
};
const status = (el: BkJsonBrowser) => $(el, "[role='status']")!.textContent;
const choose = async (el: BkJsonBrowser, selector: string, value: string) => {
  const control = $<BkSegmented>(el, selector)!;
  control.value = value;
  control.dispatchEvent(new Event("change", { bubbles: true }));
  await done(el);
};

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bk-json-browser", () => {
  it("shows the whole document first, then the value that the user selects", async () => {
    const el = await mount();
    expect(content(el).querySelector("bk-code")!.code).toContain('"id": 7');
    const seen: JsonSelectDetail[] = [];
    el.addEventListener("select", (e) => seen.push((e as CustomEvent<JsonSelectDetail>).detail));
    await click(el, "plain");
    expect(seen).toEqual([{ path: "/plain", value: "one\ntwo" }]);
    expect(el.path).toBe("/plain");
    expect(content(el).querySelector(".text")!.textContent).toBe("one\ntwo");
    expect($(el, ".about")!.textContent).toContain("7 characters");
  });

  it("a cancelled select keeps the value", async () => {
    const el = await mount(DOC, (e) => { e.path = "/id"; });
    el.addEventListener("select", (e) => e.preventDefault());
    await click(el, "plain");
    expect(el.path).toBe("/id");
    expect(content(el).textContent).toContain("7");
    expect(rows(el).filter((i) => i.selected).map((i) => i.label)).toEqual(["id"]);
  });

  it("the app sets `path`: the tree opens to it, and a wrong path shows the document", async () => {
    const el = await mount(DOC, (e) => { e.depth = 1; });
    expect(labels(el)).not.toContain("tags");
    el.path = "/meta/tags/1";
    await done(el);
    expect(content(el).textContent).toContain("b");
    expect(rows(el).filter((i) => i.selected).map((i) => i.label)).toEqual(["1"]);
    el.path = "/none/here";
    await done(el);
    expect(content(el).querySelector("bk-code")).not.toBeNull();
  });

  it("formats Markdown, and shows its text on request", async () => {
    const el = await mount(DOC, (e) => { e.path = "/text"; });
    expect(content(el).querySelector("bk-prose")!.shadowRoot!.querySelector("strong")!.textContent).toBe("word");
    await choose(el, ".about bk-segmented", "plain");
    expect(content(el).querySelector(".text")!.textContent).toBe("# Title\n\nA **word**.");
    // The choice stays for the next value.
    el.path = "/nested";
    await done(el);
    expect(content(el).querySelector(".text")).not.toBeNull();
  });

  it("shows JSON in a string as a tree, and an array of objects as a table", async () => {
    const el = await mount(DOC, (e) => { e.path = "/nested"; });
    const inner = content(el).querySelector("bk-json")!;
    expect([...inner.shadowRoot!.querySelectorAll<BkTreeItem>("bk-tree-item")].map((i) => i.label)).toEqual(["inner", "deep"]);
    expect(inner.shadowRoot!.textContent).toContain("1.0");
    // A selection in the inner tree is not a selection in the document.
    const spy = vi.fn();
    el.addEventListener("select", spy);
    inner.shadowRoot!.querySelector<BkTreeItem>("bk-tree-item")!.renderRoot.querySelector<HTMLElement>(".row")!.click();
    expect(spy).not.toHaveBeenCalled();

    el.path = "/list";
    await done(el);
    const table = content(el).querySelector("table")!;
    expect([...table.querySelectorAll("thead th")].map((th) => th.textContent!.trim())).toEqual(["#", "name", "n", "more"]);
    table.querySelectorAll<HTMLElement>("button.open")[1].click();
    await done(el);
    expect(el.path).toBe("/list/1");
  });

  it("adds rows to a long table", async () => {
    const el = await mount(JSON.stringify(Array.from({ length: 130 }, (_, i) => ({ a: i, b: i }))));
    const count = () => content(el).querySelectorAll("tbody button.open").length;
    expect(count()).toBe(100);
    [...content(el).querySelectorAll<HTMLElement>("bk-button")].at(-1)!.click();
    await done(el);
    expect(count()).toBe(130);
  });

  it("links only a web address", async () => {
    const el = await mount('{"a":"https://example.com/a","b":"javascript:alert(1)"}', (e) => { e.path = "/a"; });
    expect(content(el).querySelector("a")!.rel).toContain("noopener");
    el.path = "/b";
    await done(el);
    expect(content(el).querySelector("a")).toBeNull();
    expect(content(el).textContent!.trim()).toBe("javascript:alert(1)");
  });

  it("goes up with the trail", async () => {
    const el = await mount(DOC, (e) => { e.path = "/meta/tags/1"; });
    const trail = $(el, "bk-breadcrumbs")!;
    expect([...trail.children].map((c) => c.textContent)).toEqual(["JSON", "meta", "tags", "1"]);
    (trail.children[1] as HTMLElement).click();
    await done(el);
    expect(el.path).toBe("/meta");
    (trail.children[0] as HTMLElement).click();
    await done(el);
    expect(el.path).toBe("");
  });

  it("searches keys and values, and goes around the matches", async () => {
    const el = await mount(DOC, (e) => { e.depth = 1; });
    await search(el, "ALPHA");
    expect(status(el)).toBe("2 matches");
    await enter(el);
    expect(status(el)).toBe("1 of 2");
    expect(el.path).toBe("/list/0/name");
    await enter(el);
    expect(el.path).toBe("/meta/owner");
    await enter(el);
    expect(el.path).toBe("/list/0/name");
    await enter(el, true);
    expect(el.path).toBe("/meta/owner");
    const mark = rows(el).find((i) => i.selected)!.querySelector("mark")!;
    expect(mark.textContent).toBe("alpha");
    await search(el, "nothing like this");
    expect(status(el)).toBe("No matches");
    expect(button(el, "Next match").disabled).toBe(true);
    await search(el, "");
    expect(status(el)).toBe("");
  });

  it("shows the place of a match that is far into a long text", async () => {
    const el = await mount(JSON.stringify({ text: `${"x ".repeat(500)}needle ${"y ".repeat(500)}` }));
    await search(el, "needle");
    expect(rows(el)[0].querySelector("mark")!.textContent).toBe("needle");
  });

  it("shows only the matches and the levels above them", async () => {
    const el = await mount(DOC, (e) => { e.depth = 1; });
    button(el, "Show only matches").click();
    await search(el, "beta");
    expect(labels(el)).toEqual(["list", "1", "name"]);
    // A key that matches keeps its content.
    await search(el, "tags");
    expect(labels(el)).toEqual(["meta", "tags"]);
    await click(el, "tags");
    expect(labels(el)).toEqual(["meta", "tags", "0", "1"]);
    button(el, "Show only matches").click();
    await done(el);
    expect(labels(el)).toContain("id");
  });

  it("opens and closes all levels, and shows the whole text", async () => {
    const el = await mount();
    button(el, "Expand all").click();
    await done(el);
    expect(labels(el)).toContain("x");
    button(el, "Collapse all").click();
    await done(el);
    expect(labels(el)).toEqual(Object.keys(JSON.parse(DOC)));
    await choose(el, ".tools bk-segmented", "raw");
    expect(JSON.parse($(el, ".raw bk-code")!.shadowRoot!.querySelector("code")!.textContent!)).toEqual(JSON.parse(DOC));
    expect($<BkInputText>(el, "bk-input-text")!.disabled).toBe(true);
  });

  it("copies the document, the value and the path", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const el = await mount('{"a":1.0,"b":"x\\ny"}', (e) => { e.path = "/b"; });
    for (const label of ["Copy all", "Copy value", "Copy path"]) {
      button(el, label).click();
      await done(el);
    }
    expect(write.mock.calls.map((c) => c[0])).toEqual(['{\n  "a": 1.0,\n  "b": "x\\ny"\n}', "x\ny", "/b"]);
  });

  it("shows one pane at a time when it is narrow", async () => {
    const el = await mount(DOC, undefined, "380px");
    const split = $<BkSplit>(el, "bk-split")!;
    expect(split.hasAttribute("stacked")).toBe(true);
    expect(split.show).toBe("list");
    // A branch opens in the tree.
    await click(el, "meta");
    expect(split.show).toBe("list");
    await click(el, "plain");
    expect(split.show).toBe("detail");
    split.shadowRoot!.querySelector<HTMLElement>("[part~='back']")!.click();
    await done(el);
    expect(split.show).toBe("list");
    // The app opens a value.
    el.path = "/url";
    await done(el);
    expect(split.show).toBe("detail");
  });

  it("shows a text that is not JSON", async () => {
    const el = await mount('{"a": <img src=x>');
    expect($(el, "bk-code")!.shadowRoot!.querySelector("code")!.textContent).toBe('{"a": <img src=x>');
    expect($(el, ".toolbar")).toBeNull();
  });

  it("formats the numbers of its labels in the locale", async () => {
    const el = await mount(JSON.stringify("x".repeat(12400)), (e) => { e.lang = "de"; });
    expect($(el, ".about")!.textContent).toContain("12.400 Zeichen");
  });
});
