import { afterEach, describe, expect, it } from "vitest";
import "./bk-tree.js";
import type { BkTree, TreeMoveDetail, TreeRenameDetail } from "./bk-tree.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import { frames } from "../test-utils.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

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
    expect(internals(tree).role).toBe("tree");
    const src = item(tree, "src");
    expect(internals(src).role).toBe("treeitem");
    expect(internals(src).ariaExpanded).toBe("true");
    expect(internals(item(tree, "lib")).ariaExpanded).toBe("false");
    expect(internals(item(tree, "index.ts")).ariaExpanded).toBeNull();
    expect(internals(item(tree, "util.ts")).ariaLevel).toBe("3");
    expect(src.shadowRoot!.querySelector('[role="group"]')).not.toBeNull();
    expect(tree.items.filter((i) => i.tabIndex === 0)).toEqual([src]);
    expect(tree.visibleItems.map((i) => i.label)).toEqual(["src", "lib", "index.ts", "main.ts", "docs", "README.md"]);
  });

  it("Tab enters at the selected item", async () => {
    const tree = await mount(markup.replace('label="index.ts"', 'label="index.ts" selected'));
    expect(item(tree, "index.ts").tabIndex).toBe(0);
    expect(internals(item(tree, "index.ts")).ariaSelected).toBe("true");
    expect(internals(item(tree, "src")).ariaSelected).toBeNull();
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
    expect(internals(team).ariaCurrent).toBe("page");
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

  it("--bk-row-pad sets the row padding", async () => {
    const tree = await mount(`<bk-tree><bk-tree-item label="a"></bk-tree-item></bk-tree>`);
    const height = () => item(tree, "a").shadowRoot!.querySelector(".row")!.getBoundingClientRect().height;
    const normal = height();
    tree.style.setProperty("--bk-row-pad", "12px");
    expect(height()).toBeGreaterThan(normal);
  });
});

describe("bk-tree: lazy children, multiple selection, load more", () => {
  it("has-children shows the expander; toggle lets the app append children; loading shows progress", async () => {
    const tree = await mount(`<bk-tree aria-label="Files"><bk-tree-item label="remote" has-children></bk-tree-item></bk-tree>`);
    const remote = item(tree, "remote");
    expect(remote.isBranch).toBe(true);
    expect(internals(remote).ariaExpanded).toBe("false");
    expect(remote.shadowRoot!.querySelector(".chevron bk-icon")).not.toBeNull();
    remote.addEventListener("toggle", () => {
      remote.loading = true;
    });
    remote.focus();
    await press(tree, "ArrowRight");
    await remote.updateComplete;
    expect(remote.expanded).toBe(true);
    expect(internals(remote).ariaBusy).toBe("true");
    expect(remote.shadowRoot!.querySelector(".loading")!.textContent).toContain("Loading");
    const child = document.createElement("bk-tree-item") as BkTreeItem;
    child.label = "a.txt";
    remote.append(child);
    remote.loading = false;
    await settle();
    await remote.updateComplete;
    expect(internals(remote).ariaBusy).toBeNull();
    expect(internals(child).ariaLevel).toBe("2");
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
    expect(internals(a).ariaChecked).toBe("false");
    expect(internals(a).ariaSelected).toBeNull();
    expect(a.shadowRoot!.querySelector("[part=checkbox]")).not.toBeNull();
    const details: string[][] = [];
    tree.addEventListener("select", (e) => details.push((e as CustomEvent<{ items: BkTreeItem[] }>).detail.items.map((i) => i.label)));
    a.focus();
    await press(tree, " ");
    await src.updateComplete;
    expect(internals(src).ariaChecked).toBe("mixed");
    expect(details.at(-1)).toEqual(["a.ts"]);
    await press(tree, "ArrowDown");
    await press(tree, " ");
    await src.updateComplete;
    expect(internals(src).ariaChecked).toBe("true");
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
    expect(internals(dir).ariaChecked).toBe("true");
  });

  it("says aria-multiselectable with selection=\"multiple\" only", async () => {
    const tree = await mount(`<bk-tree aria-label="Files" selection="multiple"><bk-tree-item label="a"></bk-tree-item></bk-tree>`);
    expect(internals(tree).ariaMultiSelectable).toBe("true");
    tree.selection = "single";
    await tree.updateComplete;
    expect(internals(tree).ariaMultiSelectable).toBeNull();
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
    expect(internals(tree).ariaBusy).toBe("true");
    expect(tree.shadowRoot!.querySelector(".loading-row bk-skeleton")).not.toBeNull();
    const more = document.createElement("bk-tree-item") as BkTreeItem;
    more.label = "two";
    tree.append(more);
    tree.loading = false;
    await settle();
    await tree.updateComplete;
    await frames(3);
    expect(counts).toEqual([1, 2]);
    expect(internals(more).ariaPosInSet).toBe("2");
    expect(internals(more).ariaSetSize).toBe("2");
  });
});

async function keyOn(el: HTMLElement, k: string, init: KeyboardEventInit = {}) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
  await settle();
}
const live = () => document.querySelector("[data-bk-announcer]")?.textContent ?? "";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
function collectMoves(tree: BkTree) {
  const events: CustomEvent<TreeMoveDetail>[] = [];
  tree.addEventListener("move", (e) => events.push(e as CustomEvent<TreeMoveDetail>));
  return events;
}
function pointer(target: EventTarget, type: string, x: number, y: number, pointerType = "mouse") {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, pointerType, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
}
/** Drags the row of `from` to the point at the fraction `f` of the height of the row of `to`. */
async function dragTo(from: BkTreeItem, to: BkTreeItem, f: number, { release = true, hold = 0 } = {}) {
  const row = from.shadowRoot!.querySelector(".row")!;
  const a = from.rowBox();
  const sx = a.left + 20, sy = a.top + a.height / 2;
  pointer(row, "pointerdown", sx, sy);
  pointer(row, "pointermove", sx, sy + 6);
  const b = to.rowBox();
  pointer(row, "pointermove", b.left + 40, b.top + b.height * f);
  await frames(2);
  if (hold) await wait(hold);
  if (release) pointer(row, "pointerup", b.left + 40, b.top + b.height * f);
  await settle();
}

describe("bk-tree move", () => {
  it("describes the keys of move and rename on each item", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable renamable "));
    expect(internals(item(tree, "lib")).ariaDescription).toContain("F2");
    expect(internals(item(tree, "lib")).ariaDescription).toContain("X");
    // A disabled item can neither move nor be renamed.
    expect(internals(item(tree, "main.ts")).ariaDescription).toBeNull();
    tree.reorderable = false;
    tree.renamable = false;
    await tree.updateComplete;
    await item(tree, "lib").updateComplete;
    expect(internals(item(tree, "lib")).ariaDescription).toBeNull();
  });

  it("keyboard: Ctrl+X picks up, the arrow keys choose a place, Enter drops and fires move", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable "));
    const moves = collectMoves(tree);
    const index = item(tree, "index.ts");
    index.focus();
    await keyOn(index, "x", { ctrlKey: true });
    expect(index.dragging).toBe(true);
    // The place at the start is the place of the item: before its next sibling.
    expect(item(tree, "main.ts").dropPosition).toBe("before");
    await wait(80);
    expect(live()).toContain("index.ts picked up");
    await keyOn(index, "ArrowUp");
    expect(item(tree, "lib").dropPosition).toBe("into");
    expect(item(tree, "main.ts").dropPosition).toBe("");
    await keyOn(index, "ArrowUp");
    expect(item(tree, "lib").dropPosition).toBe("before");
    await wait(80);
    expect(live()).toBe("index.ts, before lib.");
    await keyOn(index, "Enter");
    expect(moves).toHaveLength(1);
    const d = moves[0].detail;
    expect([d.item, d.target, d.position, d.parent, d.index]).toEqual([index, item(tree, "lib"), "before", item(tree, "src"), 0]);
    expect(moves[0].cancelable).toBe(true);
    expect(index.dragging).toBe(false);
    expect(item(tree, "lib").dropPosition).toBe("");
    // Controlled: the tree does not move the node.
    expect(item(tree, "src").childItems.map((i) => i.label)).toEqual(["lib", "index.ts", "main.ts"]);
  });

  it("uncontrolled: a drop into a closed branch moves the node and opens the branch", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable uncontrolled "));
    const moves = collectMoves(tree);
    const readme = item(tree, "README.md");
    readme.focus();
    await keyOn(readme, "x", { ctrlKey: true });
    expect(item(tree, "docs").dropPosition).toBe("after");
    await keyOn(readme, "ArrowUp");
    expect(item(tree, "docs").dropPosition).toBe("into");
    await keyOn(readme, " ");
    expect(moves[0].detail).toMatchObject({ position: "into", parent: item(tree, "docs"), index: 1 });
    expect(item(tree, "docs").childItems.map((i) => i.label)).toEqual(["guide.md", "README.md"]);
    expect(item(tree, "docs").expanded).toBe(true);
    await frames(2);
    expect(document.activeElement).toBe(readme);
    expect(internals(readme).ariaLevel).toBe("2");
  });

  it("Escape cancels; a cancelled move keeps the node", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable uncontrolled "));
    const moves = collectMoves(tree);
    const readme = item(tree, "README.md");
    readme.focus();
    await keyOn(readme, "x", { ctrlKey: true });
    await keyOn(readme, "Home");
    expect(item(tree, "src").dropPosition).toBe("before");
    await keyOn(readme, "Escape");
    expect(moves).toHaveLength(0);
    expect(item(tree, "src").dropPosition).toBe("");
    await wait(80);
    expect(live()).toContain("Move cancelled");
    tree.addEventListener("move", (e) => e.preventDefault());
    await keyOn(readme, "x", { ctrlKey: true });
    await keyOn(readme, "Home");
    await keyOn(readme, "Enter");
    expect(moves).toHaveLength(1);
    expect([...tree.children].map((i) => (i as BkTreeItem).label)).toEqual(["src", "docs", "README.md"]);
  });

  it("no place into a leaf, a disabled item or the item itself; a fixed item cannot be picked up", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable ").replace('label="README.md"', 'label="README.md" leaf').replace('label="docs"', 'label="docs" fixed'));
    const src = item(tree, "src");
    src.focus();
    await keyOn(src, "x", { ctrlKey: true });
    const seen: string[] = [];
    for (let k = 0; k < 10; k++) {
      await keyOn(src, "ArrowDown");
      for (const i of tree.items) if (i.dropPosition) seen.push(`${i.dropPosition} ${i.label}`);
    }
    await keyOn(src, "Escape");
    // The items below src are not targets; README.md is a leaf.
    expect(seen.some((s) => /lib|index|main|util/.test(s))).toBe(false);
    expect(seen).toContain("into docs");
    expect(seen).not.toContain("into README.md");
    expect(seen.at(-1)).toBe("after README.md");
    const docs = item(tree, "docs");
    docs.focus();
    await keyOn(docs, "x", { ctrlKey: true });
    expect(docs.dragging).toBe(false);
  });

  it("right to left: the left arrow opens the branch at the place", async () => {
    const tree = await mount(markup.replace("<bk-tree ", '<bk-tree dir="rtl" reorderable '));
    const readme = item(tree, "README.md");
    readme.focus();
    await keyOn(readme, "x", { ctrlKey: true });
    await keyOn(readme, "ArrowUp");
    expect(item(tree, "docs").dropPosition).toBe("into");
    await keyOn(readme, "ArrowLeft");
    expect(item(tree, "docs").expanded).toBe(true);
    await keyOn(readme, "ArrowRight");
    expect(item(tree, "docs").expanded).toBe(false);
    await keyOn(readme, "Escape");
  });

  it("pointer: the middle of a row drops into it, the upper quarter before it", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable uncontrolled "));
    const moves = collectMoves(tree);
    const readme = item(tree, "README.md");
    await dragTo(readme, item(tree, "index.ts"), 0.5, { release: false });
    expect(readme.dragging).toBe(true);
    expect(item(tree, "index.ts").dropPosition).toBe("into");
    expect(tree.shadowRoot!.querySelector("[part=ghost]")!.textContent).toBe("README.md");
    await dragTo(readme, item(tree, "lib"), 0.1, { release: false });
    expect(item(tree, "lib").dropPosition).toBe("before");
    expect(item(tree, "index.ts").dropPosition).toBe("");
    const row = readme.shadowRoot!.querySelector(".row")!;
    const b = item(tree, "lib").rowBox();
    pointer(row, "pointerup", b.left + 40, b.top + b.height * 0.1);
    await settle();
    expect(moves[0].detail).toMatchObject({ position: "before", target: item(tree, "lib"), parent: item(tree, "src"), index: 0 });
    expect(item(tree, "src").childItems.map((i) => i.label)).toEqual(["README.md", "lib", "index.ts", "main.ts"]);
    expect(tree.shadowRoot!.querySelector("[part=ghost]")).toBeNull();
  });

  it("pointer: a closed branch opens while an item stays over it; Escape cancels", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree reorderable "));
    const moves = collectMoves(tree);
    const readme = item(tree, "README.md");
    await dragTo(readme, item(tree, "docs"), 0.5, { release: false, hold: 900 });
    expect(item(tree, "docs").expanded).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    pointer(readme, "pointerup", 0, 0);
    await settle();
    expect(moves).toHaveLength(0);
    expect(readme.dragging).toBe(false);
    expect(item(tree, "docs").dropPosition).toBe("");
  });

  it("a tree without reorderable does not drag", async () => {
    const tree = await mount(markup);
    const readme = item(tree, "README.md");
    await dragTo(readme, item(tree, "lib"), 0.5, { release: false });
    expect(readme.dragging).toBe(false);
    pointer(readme, "pointerup", 0, 0);
  });
});

describe("bk-tree rename", () => {
  const field = (i: BkTreeItem) => i.shadowRoot!.querySelector<HTMLInputElement>("input[part=rename]");

  it("F2 opens a field; Enter fires rename, the item takes the name and the focus returns", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree renamable "));
    const renames: TreeRenameDetail[] = [];
    tree.addEventListener("rename", (e) => renames.push((e as CustomEvent<TreeRenameDetail>).detail));
    const lib = item(tree, "lib");
    lib.focus();
    await press(tree, "F2");
    const input = field(lib)!;
    expect(input).not.toBeNull();
    expect(input.ariaLabel).toBe("New name for lib");
    expect(lib.shadowRoot!.activeElement).toBe(input);
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(3);
    input.value = " library ";
    // Keys in the field do not move the focus in the tree.
    await keyOn(input, "ArrowDown");
    expect(document.activeElement).toBe(lib);
    await keyOn(input, "Enter");
    await lib.updateComplete;
    expect(renames).toEqual([{ item: lib, value: "library", oldValue: "lib" }]);
    expect(lib.label).toBe("library");
    expect(field(lib)).toBeNull();
    expect(document.activeElement).toBe(lib);
    expect(lib.shadowRoot!.activeElement).toBeNull();
  });

  it("Escape cancels; a cancelled rename and an empty name keep the old name", async () => {
    const tree = await mount(markup.replace("<bk-tree ", "<bk-tree renamable "));
    const lib = item(tree, "lib");
    lib.focus();
    await press(tree, "F2");
    field(lib)!.value = "other";
    await keyOn(field(lib)!, "Escape");
    await lib.updateComplete;
    expect(lib.label).toBe("lib");
    expect(document.activeElement).toBe(lib);
    tree.addEventListener("rename", (e) => e.preventDefault(), { once: true });
    lib.rename();
    await lib.updateComplete;
    field(lib)!.value = "other";
    await keyOn(field(lib)!, "Enter");
    expect(lib.label).toBe("lib");
    lib.rename();
    await lib.updateComplete;
    field(lib)!.value = "  ";
    await keyOn(field(lib)!, "Enter");
    expect(lib.label).toBe("lib");
  });

  it("the focus leaving the field saves; F2 does nothing without renamable, rename() still works", async () => {
    const tree = await mount(markup);
    const lib = item(tree, "lib");
    lib.focus();
    await press(tree, "F2");
    expect(field(lib)).toBeNull();
    lib.rename();
    await lib.updateComplete;
    field(lib)!.value = "library";
    item(tree, "src").focus();
    await lib.updateComplete;
    expect(lib.label).toBe("library");
    expect(document.activeElement).toBe(item(tree, "src"));
  });

  it("a renaming link item is no link, and a click in the field does not select", async () => {
    const tree = await mount(`<bk-tree aria-label="Pages" renamable><bk-tree-item label="Team" href="#team"></bk-tree-item></bk-tree>`);
    const team = item(tree, "Team");
    team.rename();
    await team.updateComplete;
    expect(team.shadowRoot!.querySelector("a")).toBeNull();
    field(team)!.click();
    expect(team.selected).toBe(false);
    await keyOn(field(team)!, "Escape");
    await team.updateComplete;
    expect(team.shadowRoot!.querySelector("a")).not.toBeNull();
  });
});

