import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-json.js";
// bk-json loads it late.
import "./bk-prose.js";
import type { BkJson, JsonSelectDetail } from "./bk-json.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import { settled } from "../testing.js";
import { frames } from "../test-utils.js";

async function mount(text: string, setup?: (el: BkJson) => void): Promise<BkJson> {
  const el = document.createElement("bk-json");
  el.textContent = text;
  setup?.(el);
  document.body.append(el);
  await settled(el);
  return el;
}
const items = (el: BkJson) => [...el.renderRoot.querySelectorAll<BkTreeItem>("bk-tree-item")];
const row = (el: BkJson, label: string) => items(el).find((i) => i.label === label)!;
const labels = (el: BkJson) => items(el).map((i) => i.label);
/** The text of the own row of an item, without the rows below it. */
const line = (item: BkTreeItem) => item.querySelector(":scope > [slot='start']")!.textContent!.replace(/\s+/g, " ").trim();
const click = async (el: BkJson, label: string) => {
  row(el, label).renderRoot.querySelector<HTMLElement>(".row")!.click();
  await settled(el);
};
const key = async (el: BkJson, k: string) => {
  el.renderRoot instanceof ShadowRoot && el.renderRoot.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await settled(el);
};

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

const DOC = '{"id": 1.0, "user": {"name": "Alex", "roles": ["a", "b"]}, "empty": {}, "none": null}';

describe("bk-json", () => {
  it("shows the text of the element as a tree, with the notation of the source", async () => {
    const el = await mount(DOC);
    expect(labels(el)).toEqual(["id", "user", "name", "roles", "empty", "none"]);
    expect(line(row(el, "id"))).toBe("id: 1.0");
    expect(line(row(el, "roles"))).toBe('roles: ["a", "b"] 2 items');
    expect(line(row(el, "empty"))).toBe("empty: {} 0 entries");
    expect(row(el, "empty").isBranch).toBe(false);
    expect(row(el, "roles").isBranch).toBe(true);
  });

  it("reads the text again when it changes, and shows `value` in its place", async () => {
    const el = await mount('{"a":1}');
    el.textContent = '{"b":1}';
    await frames(1);
    await settled(el);
    expect(labels(el)).toEqual(["b"]);
    el.value = [true, null];
    await settled(el);
    expect(items(el).map(line)).toEqual(["0: true", "1: null"]);
  });

  it("shows a text that is not JSON, and data without a JSON text", async () => {
    const el = await mount('{"a": <b>');
    const code = el.renderRoot.querySelector("bk-code")!;
    expect(code.code).toBe('{"a": <b>');
    expect(code.language).toBe("Not valid JSON");
    const cycle: Record<string, unknown> = {};
    cycle.self = cycle;
    el.value = cycle;
    await settled(el);
    expect(el.renderRoot.querySelector("bk-code")!.code).toContain("TypeError");
  });

  it("shows a document without content as one row", async () => {
    for (const [text, shown] of [["42", "42"], ["[]", "[] 0 items"], ['"a"', '"a"']]) {
      const el = await mount(text);
      expect(items(el).map(line)).toEqual([shown]);
    }
  });

  it("never makes markup from a value", async () => {
    const evil = '<img src=x onerror="window.hacked=1">';
    const el = await mount(JSON.stringify({ [evil]: evil, long: `${evil}\n${evil}` }));
    await click(el, "long");
    expect(el.renderRoot.querySelector("img")).toBeNull();
    expect(el.renderRoot.querySelector(".text")!.textContent).toBe(`${evil}\n${evil}`);
  });

  it("opens `depth` levels, all levels and no level", async () => {
    const el = await mount(DOC, (e) => { e.depth = 1; });
    expect(labels(el)).toEqual(["id", "user", "empty", "none"]);
    el.expandAll();
    await settled(el);
    expect(labels(el)).toEqual(["id", "user", "name", "roles", "0", "1", "empty", "none"]);
    el.collapseAll();
    await settled(el);
    expect(labels(el)).toEqual(["id", "user", "empty", "none"]);
    el.depth = 2;
    await settled(el);
    expect(labels(el)).toContain("roles");
  });

  it("opens a long text to the full text with its line breaks", async () => {
    const el = await mount(JSON.stringify({ short: "x", note: "one\ntwo" }));
    expect(row(el, "short").isBranch).toBe(false);
    expect(line(row(el, "note"))).toBe('note: "one\\ntwo"');
    await click(el, "note");
    expect(el.renderRoot.querySelector(".text")!.textContent).toBe("one\ntwo");
    // A click in the text selects no value: the user selects a part of the text there.
    const spy = vi.fn();
    el.addEventListener("select", spy);
    el.renderRoot.querySelector<HTMLElement>(".text")!.click();
    expect(spy).not.toHaveBeenCalled();
  });

  it("formats Markdown in an open text, shows JSON in a text as a tree, and shows the plain text on request", async () => {
    const inner = '{"deep": 1.0}';
    const el = await mount(JSON.stringify({ note: "# Title\n\nA **word**.", inner }));
    await click(el, "note");
    expect(el.renderRoot.querySelector("bk-prose")!.shadowRoot!.querySelector("strong")!.textContent).toBe("word");
    const plain = [...el.renderRoot.querySelectorAll("bk-button")].find((b) => b.label === "Show as text")!;
    plain.click();
    await settled(el);
    expect(el.renderRoot.querySelector("bk-prose")).toBeNull();
    expect(el.renderRoot.querySelector(".text")!.textContent).toBe("# Title\n\nA **word**.");

    await click(el, "inner");
    const tree = el.renderRoot.querySelector("bk-json")!;
    const deep = tree.shadowRoot!.querySelector<BkTreeItem>("bk-tree-item")!;
    expect(line(deep)).toBe("deep: 1.0");
    // A click in the inner tree selects and focuses there. The outer selection stays.
    deep.renderRoot.querySelector<HTMLElement>(".row")!.click();
    await settled(el);
    expect(el.path).toBe("/inner");
    expect((el.renderRoot as ShadowRoot).activeElement).toBe(tree);
  });

  it("shows 100 items of a long array, and more on request", async () => {
    const el = await mount(JSON.stringify(Array.from({ length: 250 }, (_, i) => i)));
    expect(items(el)).toHaveLength(101);
    await click(el, "Show 100 more");
    expect(items(el)).toHaveLength(201);
    await click(el, "Show 50 more");
    expect(items(el)).toHaveLength(250);
  });

  it("opens at most 1000 rows with expandAll()", async () => {
    const el = await mount(JSON.stringify(Array.from({ length: 100 }, () => Array.from({ length: 100 }, () => 1))));
    el.expandAll();
    await settled(el);
    expect(items(el).length).toBeGreaterThan(500);
    expect(items(el).length).toBeLessThanOrEqual(1100);
  });

  it("fires select with the path and the value, and cancel keeps the selection", async () => {
    const el = await mount('{"a/b": {"list": [10, {"x": true}]}}', (e) => { e.depth = 9; });
    const seen: JsonSelectDetail[] = [];
    let stop = false;
    // The event crosses the shadow root and bubbles.
    el.addEventListener("select", (e) => {
      seen.push((e as CustomEvent<JsonSelectDetail>).detail);
      if (stop) e.preventDefault();
    });
    await click(el, "x");
    expect(seen).toEqual([{ path: "/a~1b/list/1/x", value: true }]);
    expect(el.path).toBe("/a~1b/list/1/x");
    expect(row(el, "x").selected).toBe(true);
    stop = true;
    await click(el, "0");
    expect(seen).toHaveLength(2);
    expect(el.path).toBe("/a~1b/list/1/x");
    expect(items(el).filter((i) => i.selected).map((i) => i.label)).toEqual(["x"]);
  });

  it("`path` opens the levels above the value, also far in a long array", async () => {
    const el = await mount(JSON.stringify({ list: Array.from({ length: 300 }, (_, i) => ({ n: { deep: i } })) }), (e) => {
      e.depth = 1;
      e.path = "/list/250/n/deep";
      e.style.setProperty("--bk-json-max-height", "200px");
    });
    const selected = items(el).filter((i) => i.selected);
    expect(selected.map(line)).toEqual(["deep: 250"]);
    await frames(3);
    const box = el.renderRoot.querySelector(".scroll")!.getBoundingClientRect();
    const at = selected[0].getBoundingClientRect();
    expect(at.top).toBeGreaterThanOrEqual(box.top - 1);
    expect(at.bottom).toBeLessThanOrEqual(box.bottom + 8);
    el.path = undefined;
    await settled(el);
    expect(items(el).some((i) => i.selected)).toBe(false);
  });

  it("moves with the keys of a tree, and the focus stays when a value closes", async () => {
    const el = await mount(DOC);
    el.focus();
    await key(el, "ArrowDown");
    await key(el, "ArrowRight");
    const active = () => ((el.renderRoot as ShadowRoot).activeElement as BkTreeItem | null)?.label;
    expect(active()).toBe("name");
    // The app closes all levels, or the chevron of the parent closes it: the focus goes to the parent.
    row(el, "user").toggle(false);
    await settled(el);
    expect(active()).toBe("user");
    expect(labels(el)).not.toContain("name");
  });

  it("copies the whole text, the value and the path", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const el = await mount('{"n":1.0,"text":"a\\nb"}', (e) => { e.copyable = true; e.path = "/text"; });
    const press = async (label: string) => {
      const button = [...el.renderRoot.querySelectorAll("bk-button")].find((b) => b.label === label)!;
      button.click();
      await settled(el);
    };
    await press("Copy");
    await press("Copy value");
    await press("Copy path");
    expect(write.mock.calls.map((c) => c[0])).toEqual(['{\n  "n": 1.0,\n  "text": "a\\nb"\n}', "a\nb", "/text"]);
    expect(el.path).toBe("/text");
  });

  it("Ctrl+C copies the value of the focused row, but not over a selected text", async () => {
    const el = await mount(DOC);
    row(el, "roles").focus();
    const copy = () => {
      const e = new ClipboardEvent("copy", { clipboardData: new DataTransfer(), bubbles: true, composed: true, cancelable: true });
      row(el, "roles").dispatchEvent(e);
      return e;
    };
    const done = copy();
    expect(done.defaultPrevented).toBe(true);
    expect(done.clipboardData!.getData("text/plain")).toBe('[\n  "a",\n  "b"\n]');
    const p = document.createElement("p");
    p.textContent = "selected";
    document.body.append(p);
    getSelection()!.selectAllChildren(p);
    expect(copy().defaultPrevented).toBe(false);
    getSelection()!.removeAllRanges();
  });

  it("a selected row keeps its height", async () => {
    const el = await mount(DOC);
    const height = () => row(el, "id").rowBox().height;
    const before = height();
    await click(el, "id");
    expect(el.renderRoot.querySelector(".actions")).not.toBeNull();
    expect(height()).toBe(before);
  });
});
