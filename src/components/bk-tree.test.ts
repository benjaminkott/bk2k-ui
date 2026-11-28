import { afterEach, describe, expect, it } from "vitest";
import "./bk-tree.js";
import type { BkTree } from "./bk-tree.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import { frames } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkTree> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.firstElementChild as BkTree;
}
const item = (tree: BkTree, label: string) => tree.querySelector<BkTreeItem>(`bk-tree-item[label="${label}"]`)!;
async function press(tree: BkTree, k: string) {
  const target = document.activeElement as HTMLElement;
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await settle();
  await Promise.all(tree.items.map((i) => i.updateComplete));
}

const markup = `<bk-tree aria-label="Files">
  <bk-tree-item label="src" expanded>
    <bk-tree-item label="lib">
      <bk-tree-item label="util.ts"></bk-tree-item>
    </bk-tree-item>
    <bk-tree-item label="index.ts"></bk-tree-item>
    <bk-tree-item label="main.ts" disabled></bk-tree-item>
  </bk-tree-item>
  <bk-tree-item label="docs"><bk-tree-item label="guide.md"></bk-tree-item></bk-tree-item>
  <bk-tree-item label="README.md"></bk-tree-item>
</bk-tree>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-tree", () => {
  it("has tree roles, levels, expanded state and one tab stop", async () => {
    const tree = await mount(markup);
    expect(tree.getAttribute("role")).toBe("tree");
    const src = item(tree, "src");
    expect(src.getAttribute("role")).toBe("treeitem");
    expect(src.getAttribute("aria-expanded")).toBe("true");
    expect(item(tree, "lib").getAttribute("aria-expanded")).toBe("false");
    expect(item(tree, "index.ts").hasAttribute("aria-expanded")).toBe(false);
    expect(item(tree, "util.ts").getAttribute("aria-level")).toBe("3");
    expect(src.shadowRoot!.querySelector('[role="group"]')).not.toBeNull();
    expect(tree.items.filter((i) => i.tabIndex === 0)).toEqual([src]);
    expect(tree.visibleItems.map((i) => i.label)).toEqual(["src", "lib", "index.ts", "main.ts", "docs", "README.md"]);
  });

  it("Tab enters at the selected item", async () => {
    const tree = await mount(markup.replace('label="index.ts"', 'label="index.ts" selected'));
    expect(item(tree, "index.ts").tabIndex).toBe(0);
    expect(item(tree, "index.ts").getAttribute("aria-selected")).toBe("true");
    expect(item(tree, "src").hasAttribute("aria-selected")).toBe(false);
  });

  it("Up/Down move between visible items and skip disabled ones; Home/End", async () => {
    const tree = await mount(markup);
    item(tree, "src").focus();
    await press(tree, "ArrowDown");
    expect(document.activeElement).toBe(item(tree, "lib"));
    await press(tree, "ArrowDown");
    await press(tree, "ArrowDown");
    expect(document.activeElement).toBe(item(tree, "docs"));
    await press(tree, "ArrowUp");
    expect(document.activeElement).toBe(item(tree, "index.ts"));
    await press(tree, "End");
    expect(document.activeElement).toBe(item(tree, "README.md"));
    await press(tree, "Home");
    expect(document.activeElement).toBe(item(tree, "src"));
    expect(item(tree, "src").tabIndex).toBe(0);
    expect(item(tree, "README.md").tabIndex).toBe(-1);
  });

  it("in right-to-left, Left opens and enters; Right closes and goes to the parent", async () => {
    const tree = await mount(markup.replace("<bk-tree ", `<bk-tree dir="rtl" `));
    const lib = item(tree, "lib");
    lib.focus();
    await press(tree, "ArrowLeft");
    expect(lib.expanded).toBe(true);
    await press(tree, "ArrowLeft");
    expect(document.activeElement).toBe(item(tree, "util.ts"));
    await press(tree, "ArrowRight");
    expect(document.activeElement).toBe(lib);
    await press(tree, "ArrowRight");
    expect(lib.expanded).toBe(false);
  });

  it("Right opens, then enters; Left closes, then goes to the parent", async () => {
    const tree = await mount(markup);
    const lib = item(tree, "lib");
    const toggles: string[] = [];
    lib.addEventListener("toggle", (e) => toggles.push((e as ToggleEvent).newState));
    lib.focus();
    await press(tree, "ArrowRight");
    expect(lib.expanded).toBe(true);
    expect(toggles).toEqual(["open"]);
    await press(tree, "ArrowRight");
    expect(document.activeElement).toBe(item(tree, "util.ts"));
    await press(tree, "ArrowLeft");
    expect(document.activeElement).toBe(lib);
    await press(tree, "ArrowLeft");
    expect(lib.expanded).toBe(false);
    expect(toggles).toEqual(["open", "closed"]);
    await press(tree, "ArrowLeft");
    expect(document.activeElement).toBe(item(tree, "src"));
  });

  it("the toggle event does not bubble", async () => {
    const tree = await mount(markup);
    let bubbled = false;
    tree.addEventListener("toggle", () => (bubbled = true));
    item(tree, "docs").toggle(true);
    expect(bubbled).toBe(false);
  });

  it("closing a branch moves focus from a hidden child to the branch", async () => {
    const tree = await mount(markup);
    item(tree, "index.ts").focus();
    item(tree, "src").toggle(false);
    await settle();
    expect(document.activeElement).toBe(item(tree, "src"));
    expect(item(tree, "src").tabIndex).toBe(0);
  });

  it("Space and click select with a cancelable select event", async () => {
    const tree = await mount(markup);
    const picked: string[] = [];
    tree.addEventListener("select", (e) => picked.push((e as CustomEvent).detail.item.label));
    item(tree, "index.ts").focus();
    await press(tree, " ");
    expect(item(tree, "index.ts").selected).toBe(true);
    item(tree, "README.md").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settle();
    expect(item(tree, "README.md").selected).toBe(true);
    expect(item(tree, "index.ts").selected).toBe(false);
    expect(picked).toEqual(["index.ts", "README.md"]);
    tree.addEventListener("select", (e) => e.preventDefault(), { once: true });
    item(tree, "index.ts").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    expect(item(tree, "README.md").selected).toBe(true);
  });

  it("a click on a branch opens or closes it; the chevron only toggles", async () => {
    const tree = await mount(markup);
    const docs = item(tree, "docs");
    docs.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    expect(docs.expanded).toBe(true);
    expect(docs.selected).toBe(true);
    docs.selected = false;
    docs.shadowRoot!.querySelector<HTMLElement>(".chevron")!.click();
    expect(docs.expanded).toBe(false);
    expect(docs.selected).toBe(false);
  });

  it("typeahead moves to the next visible item with that letter", async () => {
    const tree = await mount(markup);
    item(tree, "src").focus();
    await press(tree, "r");
    expect(document.activeElement).toBe(item(tree, "README.md"));
    await press(tree, "*");
    expect(item(tree, "docs").expanded).toBe(true);
  });

  it("items with href render a real link; current sets aria-current", async () => {
    const tree = await mount(`<bk-tree aria-label="Pages"><bk-tree-item label="Team" href="#team" current></bk-tree-item></bk-tree>`);
    const team = item(tree, "Team");
    const a = team.shadowRoot!.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("#team");
    expect(a.tabIndex).toBe(-1);
    expect(team.getAttribute("aria-current")).toBe("page");
    expect(team.tabIndex).toBe(0);
  });

  it("persist-key keeps the branches the user opened", async () => {
    localStorage.removeItem("bk:tree:test-files");
    let tree = await mount(markup.replace('aria-label="Files"', 'aria-label="Files" persist-key="test-files"'));
    item(tree, "docs").toggle(true);
    item(tree, "src").toggle(false);
    expect(JSON.parse(localStorage.getItem("bk:tree:test-files")!)).toEqual(["docs"]);
    document.body.innerHTML = "";
    tree = await mount(markup.replace('aria-label="Files"', 'aria-label="Files" persist-key="test-files"'));
    expect(item(tree, "src").expanded).toBe(false);
    expect(item(tree, "docs").expanded).toBe(true);
    // Keys: value, then id, then href, then the label path.
    item(tree, "lib").toggle(true);
    expect(JSON.parse(localStorage.getItem("bk:tree:test-files")!)).toEqual(["src/lib", "docs"]);
    localStorage.removeItem("bk:tree:test-files");
  });

  it("persist-key: items without a stored entry keep their markup state", async () => {
    localStorage.removeItem("bk:tree:test-empty");
    const tree = await mount(markup.replace('aria-label="Files"', 'aria-label="Files" persist-key="test-empty"').replace('label="docs"', 'label="docs" value="d"'));
    expect(item(tree, "src").expanded).toBe(true);
    expect(item(tree, "docs").persistId).toBe("d");
    expect(item(tree, "lib").persistId).toBe("src/lib");
  });

  it("density sets the row padding", async () => {
    const tree = await mount(`<bk-tree density="compact"><bk-tree-item label="a"></bk-tree-item></bk-tree>`);
    const compact = item(tree, "a").shadowRoot!.querySelector(".row")!.getBoundingClientRect().height;
    tree.density = "comfortable";
    await tree.updateComplete;
    const comfortable = item(tree, "a").shadowRoot!.querySelector(".row")!.getBoundingClientRect().height;
    expect(compact).toBeGreaterThanOrEqual(24);
    expect(comfortable).toBeGreaterThan(compact);
  });
});

describe("bk-tree: lazy children, multiple selection, load more", () => {
  it("has-children shows the expander; toggle lets the app append children; loading shows progress", async () => {
    const tree = await mount(`<bk-tree aria-label="Files"><bk-tree-item label="remote" has-children></bk-tree-item></bk-tree>`);
    const remote = item(tree, "remote");
    expect(remote.isBranch).toBe(true);
    expect(remote.getAttribute("aria-expanded")).toBe("false");
    expect(remote.shadowRoot!.querySelector(".chevron bk-icon")).not.toBeNull();
    remote.addEventListener("toggle", () => {
      remote.loading = true;
    });
    remote.focus();
    await press(tree, "ArrowRight");
    await remote.updateComplete;
    expect(remote.expanded).toBe(true);
    expect(remote.getAttribute("aria-busy")).toBe("true");
    expect(remote.shadowRoot!.querySelector(".loading")!.textContent).toContain("Loading");
    const child = document.createElement("bk-tree-item") as BkTreeItem;
    child.label = "a.txt";
    remote.append(child);
    remote.loading = false;
    await settle();
    await remote.updateComplete;
    expect(remote.getAttribute("aria-busy")).toBeNull();
    expect(child.getAttribute("aria-level")).toBe("2");
    await press(tree, "ArrowRight");
    expect(document.activeElement).toBe(child);
  });

  it("selection=multiple: check boxes, tri-state branches, select carries the items", async () => {
    const tree = await mount(`<bk-tree aria-label="Files" selection="multiple">
      <bk-tree-item label="src" expanded>
        <bk-tree-item label="a.ts"></bk-tree-item>
        <bk-tree-item label="b.ts"></bk-tree-item>
      </bk-tree-item>
      <bk-tree-item label="README.md"></bk-tree-item>
    </bk-tree>`);
    const src = item(tree, "src"), a = item(tree, "a.ts"), b = item(tree, "b.ts");
    expect(a.getAttribute("aria-checked")).toBe("false");
    expect(a.hasAttribute("aria-selected")).toBe(false);
    expect(a.shadowRoot!.querySelector("[part=checkbox]")).not.toBeNull();
    const details: string[][] = [];
    tree.addEventListener("select", (e) => details.push((e as CustomEvent<{ items: BkTreeItem[] }>).detail.items.map((i) => i.label)));
    a.focus();
    await press(tree, " ");
    await src.updateComplete;
    expect(src.getAttribute("aria-checked")).toBe("mixed");
    expect(details.at(-1)).toEqual(["a.ts"]);
    await press(tree, "ArrowDown");
    await press(tree, " ");
    await src.updateComplete;
    expect(src.getAttribute("aria-checked")).toBe("true");
    expect(details.at(-1)).toEqual(["src", "a.ts", "b.ts"]);
    // A click on the branch unchecks it and everything below it.
    src.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settle();
    await Promise.all([src, a, b].map((i) => i.updateComplete));
    expect([src.selected, a.selected, b.selected]).toEqual([false, false, false]);
    // Cancelled: the state stays.
    tree.addEventListener("select", (e) => e.preventDefault(), { once: true });
    a.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settle();
    expect(a.selected).toBe(false);
    expect(src.mixed).toBe(false);
  });

  it("children that arrive under a checked branch are checked", async () => {
    const tree = await mount(`<bk-tree aria-label="Files" selection="multiple"><bk-tree-item label="dir" has-children selected></bk-tree-item></bk-tree>`);
    const dir = item(tree, "dir");
    const child = document.createElement("bk-tree-item") as BkTreeItem;
    child.label = "x";
    dir.append(child);
    await settle();
    await child.updateComplete;
    expect(child.selected).toBe(true);
    expect(dir.getAttribute("aria-checked")).toBe("true");
  });

  it("says aria-multiselectable with selection=\"multiple\" only", async () => {
    const tree = await mount(`<bk-tree aria-label="Files" selection="multiple"><bk-tree-item label="a"></bk-tree-item></bk-tree>`);
    expect(tree.getAttribute("aria-multiselectable")).toBe("true");
    tree.selection = "single";
    await tree.updateComplete;
    expect(tree.hasAttribute("aria-multiselectable")).toBe(false);
  });

  it("fires loadmore at the end; loading shows a skeleton row", async () => {
    const tree = await mount(`<bk-tree aria-label="Files"></bk-tree>`);
    const counts: number[] = [];
    tree.addEventListener("loadmore", (e) => counts.push((e as CustomEvent<{ count: number }>).detail.count));
    const one = document.createElement("bk-tree-item") as BkTreeItem;
    one.label = "one";
    tree.append(one);
    await settle();
    await tree.updateComplete;
    await frames(3);
    expect(counts).toEqual([1]);
    tree.loading = true;
    await tree.updateComplete;
    expect(tree.getAttribute("aria-busy")).toBe("true");
    expect(tree.shadowRoot!.querySelector(".loading-row bk-skeleton")).not.toBeNull();
    const more = document.createElement("bk-tree-item") as BkTreeItem;
    more.label = "two";
    tree.append(more);
    tree.loading = false;
    await settle();
    await tree.updateComplete;
    await frames(3);
    expect(counts).toEqual([1, 2]);
    expect(more.getAttribute("aria-posinset")).toBe("2");
    expect(more.getAttribute("aria-setsize")).toBe("2");
  });
});
