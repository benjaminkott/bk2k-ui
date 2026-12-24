import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-command-menu.js";
import { matchesQuery, type BkCommandMenu, type CommandItem, type CommandSelectDetail } from "./bk-command-menu.js";


const items: CommandItem[] = [
  { id: "new-project", label: "New project", group: "Actions", keywords: ["create"] },
  { id: "new-page", label: "New page", group: "Actions" },
  { id: "settings", label: "Settings", group: "Go to", href: "#settings" },
  { id: "inbox", label: "Inbox", group: "Go to" },
];

async function mount(attrs = "", props: Partial<BkCommandMenu> = {}): Promise<BkCommandMenu> {
  const el = document.createElement("bk-command-menu");
  el.items = items;
  Object.assign(el, props);
  for (const [k, v] of attrs.split(/\s+/).filter(Boolean).map((a) => a.split("="))) el.setAttribute(k, v?.replace(/"/g, "") ?? "");
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const sr = (el: Element) => el.shadowRoot!;
const input = (el: Element) => sr(el).querySelector("input")!;
const options = (el: Element) => [...sr(el).querySelectorAll<HTMLElement>("[role=option]")];
const labels = (el: Element) => options(el).map((o) => o.querySelector(".label")!.textContent);
async function key(el: BkCommandMenu, k: string, init: KeyboardEventInit = {}) {
  input(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
  await el.updateComplete;
}
async function type(el: BkCommandMenu, text: string) {
  input(el).value = text;
  input(el).dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

describe("bk-command-menu", () => {
  it("an item with an image shows it in the place of the icon, and a recent item keeps it", async () => {
    const image = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    const el = await mount("recent-key=pictures", { items: [{ id: "a", label: "Harbour", image, icon: "add" }, { id: "b", label: "Library" }] });
    const [a, b] = options(el);
    expect(a.querySelector("img")!.getAttribute("src")).toBe(image);
    expect(a.querySelector("img")!.alt).toBe("");
    expect(a.querySelector(".icon")).toBeNull();
    expect(a.querySelector("img")!.getBoundingClientRect().height).toBeLessThan(a.getBoundingClientRect().height);
    expect(a.getBoundingClientRect().height).toBe(b.getBoundingClientRect().height);
    a.click();
    await el.updateComplete;
    expect(JSON.parse(localStorage.getItem("bk:command-menu:pictures")!)[0].image).toBe(image);
  });

  it("matches every word against label and keywords", () => {
    expect(matchesQuery(items[0], "new proj")).toBe(true);
    expect(matchesQuery(items[0], "proj new")).toBe(true);
    expect(matchesQuery(items[0], "create")).toBe(true);
    expect(matchesQuery(items[0], "new inbox")).toBe(false);
  });

  it("renders inline as a combobox over a listbox", async () => {
    const el = await mount();
    expect(sr(el).querySelector("dialog")).toBeNull();
    expect(input(el).getAttribute("role")).toBe("combobox");
    expect(input(el).getAttribute("aria-controls")).toBe(sr(el).querySelector("[role=listbox]")!.id);
    el.focus();
    expect(sr(el).activeElement).toBe(input(el));
  });

  it("groups items with labelled groups and marks the active option", async () => {
    const el = await mount();
    const groups = [...sr(el).querySelectorAll("[role=group]")];
    expect(groups.map((g) => sr(el).getElementById(g.getAttribute("aria-labelledby")!)!.textContent)).toEqual(["Actions", "Go to"]);
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
    expect(options(el)[0].getAttribute("aria-selected")).toBe("true");
  });

  it("filters with every word and shows an empty state", async () => {
    const el = await mount();
    await type(el, "new pa");
    expect(labels(el)).toEqual(["New page"]);
    expect(options(el)[0].querySelector("mark")).not.toBeNull();
    await type(el, "zzz");
    expect(options(el)).toHaveLength(0);
    expect(input(el).getAttribute("aria-expanded")).toBe("false");
    expect(sr(el).querySelector<HTMLElement>(".empty:not([hidden])")!.textContent).toContain("No results for “zzz”");
  });

  it("moves with arrows (wrapping), Home and End", async () => {
    const el = await mount();
    await key(el, "ArrowDown");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[1].id);
    await key(el, "End");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[3].id);
    await key(el, "ArrowDown");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
    await key(el, "ArrowUp");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[3].id);
    await key(el, "Home");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
  });

  it("fires a bubbling, cancelable select on Enter", async () => {
    const el = await mount();
    const got: string[] = [];
    let cancel = true;
    document.body.addEventListener("select", (e) => {
      got.push((e as CustomEvent<CommandSelectDetail>).detail.item.id);
      if (cancel) e.preventDefault();
    });
    await key(el, "ArrowDown");
    await key(el, "Enter");
    expect(got).toEqual(["new-page"]);
    cancel = false;
    await key(el, "Enter");
    expect(got).toEqual(["new-page", "new-page"]);
  });

  it("runs the async search debounced, with a spinner, and drops outdated results", async () => {
    const calls: string[] = [];
    const search = async (q: string) => {
      calls.push(q);
      return [{ id: `r-${q}`, label: `Remote ${q}`, group: "Remote" }];
    };
    const el = await mount("", { search, debounce: 30 } as Partial<BkCommandMenu>);
    await type(el, "a");
    await type(el, "ab");
    expect(sr(el).querySelector("bk-spinner")).not.toBeNull();
    expect(sr(el).querySelector("[role=listbox]")!.getAttribute("aria-busy")).toBe("true");
    await vi.waitFor(() => expect(labels(el)).toContain("Remote ab"));
    await el.updateComplete;
    expect(calls).toEqual(["ab"]);
    expect(sr(el).querySelector("bk-spinner")).toBeNull();
    expect(sr(el).querySelector("[role=listbox]")!.hasAttribute("aria-busy")).toBe(false);
  });

  it("remembers chosen items under recent-key and lists them first", async () => {
    const el = await mount("recent-key=t");
    await key(el, "End");
    await key(el, "Enter");
    expect(JSON.parse(localStorage.getItem("bk:command-menu:t")!)[0].id).toBe("inbox");
    el.reset();
    await el.updateComplete;
    const first = sr(el).querySelector("[role=group]")!;
    expect(sr(el).getElementById(first.getAttribute("aria-labelledby")!)!.textContent).toBe("Recent");
    expect(labels(el)[0]).toBe("Inbox");
    expect(labels(el).filter((l) => l === "Inbox")).toHaveLength(1);
  });

  it("speaks German from the fallback catalog", async () => {
    document.documentElement.lang = "de";
    try {
      const el = await mount();
      expect(input(el).placeholder).toBe("Suchen oder Befehl ausführen …");
      expect(sr(el).querySelector(".footer")!.textContent).toContain("zum Navigieren");
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("a long description ends with an ellipsis and does not widen the row", async () => {
    const el = await mount("", { items: [{ id: "a", label: "Page", description: "A long description of this page ".repeat(8) }] });
    el.style.width = "300px";
    await new Promise((r) => requestAnimationFrame(r));
    const list = el.shadowRoot!.querySelector<HTMLElement>("[role=listbox]")!;
    const text = el.shadowRoot!.querySelector<HTMLElement>(".description")!;
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
  });
});
