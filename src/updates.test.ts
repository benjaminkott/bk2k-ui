import { ReactiveElement } from "lit";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import "./index.js";
import "./icons/core.js";
import { settled } from "./testing.js";

// Each element renders once when it comes. A second render at the start is work that the user waits for. `make perf`
// measures the same for all stories.

const proto = ReactiveElement.prototype as unknown as { performUpdate(this: HTMLElement & { isUpdatePending: boolean }): void };
const perform = proto.performUpdate;
const counts = new Map<Element, number>();
beforeAll(() => {
  proto.performUpdate = function () {
    if (this.isUpdatePending) counts.set(this, (counts.get(this) ?? 0) + 1);
    return perform.call(this);
  };
});
afterAll(() => { proto.performUpdate = perform; });
beforeEach(() => counts.clear());
afterEach(() => { document.body.innerHTML = ""; });

/** The elements that rendered more than once, with the number of renders. */
const again = () => [...counts].filter(([, n]) => n > 1).map(([el, n]) => `${el.localName} ${n}`);

const PAGES: Record<string, string> = {
  "a button with an icon, a text and an end": `<bk-button icon="save">Save</bk-button><bk-button label="Close" icon="close"></bk-button><bk-button>Send<bk-icon slot="end" name="send"></bk-icon></bk-button>`,
  "a button with an avatar": `<bk-button><bk-avatar name="Alex Rivera"></bk-avatar></bk-button>`,
  "a card with regions": `<bk-card><span slot="header">Title</span>Text<bk-button slot="footer">Open</bk-button></bk-card>`,
  "a navigation": `<bk-nav label="Pages"><bk-nav-item href="#a" icon="home" current>Home</bk-nav-item><bk-nav-item href="#b">Files<bk-chip slot="end">3</bk-chip></bk-nav-item></bk-nav>`,
  "a popover with a trigger": `<bk-popover><bk-button slot="trigger">Open</bk-button>Text</bk-popover>`,
  "steps": `<bk-steps><bk-steps-item state="done">One</bk-steps-item><bk-steps-item state="current">Two</bk-steps-item><bk-steps-item>Three</bk-steps-item></bk-steps>`,
  "avatars": `<bk-avatar-group max="2"><bk-avatar name="Alex Rivera"></bk-avatar><bk-avatar name="Sam Lee"></bk-avatar><bk-avatar name="Kim Park"></bk-avatar></bk-avatar-group>`,
  "a calendar": `<bk-calendar-month month="2026-11"><bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30">Standup</bk-calendar-event></bk-calendar-month>`,
  "a group of buttons": `<bk-button-group label="View"><bk-button>Day</bk-button><bk-button>Week</bk-button></bk-button-group>`,
};

describe("one render at the start", () => {
  for (const [name, markup] of Object.entries(PAGES)) it(name, async () => {
    document.body.innerHTML = markup;
    await settled();
    expect(counts.size).toBeGreaterThan(1);
    expect(again()).toEqual([]);
  });

  it("children that come later render the parent again", async () => {
    document.body.innerHTML = PAGES.avatars;
    await settled();
    const group = document.querySelector("bk-avatar-group")!;
    counts.clear();
    group.insertAdjacentHTML("beforeend", `<bk-avatar name="Jo Wolf"></bk-avatar>`);
    await settled();
    expect(counts.get(group)).toBe(1);
    expect(group.shadowRoot!.querySelector(".more")!.textContent).toBe("+2");
  });
});

// The first render finds the width. The second one draws. The height that a chart gives itself then renders nothing.
describe("a measured element renders twice at the start", () => {
  const cells = [1, 2].flatMap((x) => [1, 2].map((y) => ({ x: `${x}`, y: `${y}`, value: x * y })));
  const MADE: Record<string, () => HTMLElement> = {
    "bk-chart-bar": () => Object.assign(document.createElement("bk-chart-bar"), { orientation: "horizontal", x: "path", data: [{ path: "A", ms: 1 }, { path: "B", ms: 2 }], series: [{ key: "ms", label: "Time" }] }),
    "bk-chart-funnel": () => Object.assign(document.createElement("bk-chart-funnel"), { data: [{ label: "Visits", value: 20 }, { label: "Orders", value: 5 }] }),
    "bk-chart-heatmap": () => Object.assign(document.createElement("bk-chart-heatmap"), { data: cells }),
    "bk-chart-calendar": () => Object.assign(document.createElement("bk-chart-calendar"), { data: [{ date: "2026-11-02", value: 3 }, { date: "2026-11-20", value: 5 }] }),
  };
  for (const [tag, make] of Object.entries(MADE)) it(tag, async () => {
    const el = make();
    document.body.append(el);
    await settled();
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    expect(el.shadowRoot!.querySelector(".plot svg")).not.toBeNull();
    expect(counts.get(el)).toBe(2);
    // A new width still draws again.
    counts.clear();
    el.style.inlineSize = "300px";
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
    expect(counts.get(el)).toBe(1);
  });
});

describe("listeners on the page", () => {
  it("bk-audio-recorder and bk-input-file listen only while they need it", async () => {
    const on: string[] = [], { addEventListener: add, removeEventListener: remove } = document;
    document.addEventListener = function (this: Document, type: string, ...rest: never[]) { on.push(type); (add as (...a: unknown[]) => void).call(this, type, ...rest); } as typeof add;
    try {
      document.body.innerHTML = `<bk-audio-recorder></bk-audio-recorder><bk-input-file></bk-input-file>`;
      await settled();
      expect(on.filter((type) => type === "keydown" || type === "paste")).toEqual([]);
      document.querySelector("bk-audio-recorder")!.setAttribute("shortcut", "Space");
      document.querySelector("bk-input-file")!.setAttribute("paste", "page");
      await settled();
      expect(on.filter((type) => type === "keydown" || type === "paste").sort()).toEqual(["keydown", "paste"]);
    } finally { document.addEventListener = add; document.removeEventListener = remove; }
  });
});

// A container can hold a whole page, and something in it changes all the time: a clock, a list that loads, a message.
describe("a change deep in the content renders no container", () => {
  // Not bk-split-grid: the height of its rows comes from the content.
  const TAGS = ["stack", "lines", "cluster", "grid", "bar", "surface", "card", "panel", "columns", "pane", "split", "fieldset", "form-row", "scroll", "section", "page-section",
    "page-hero", "page-footer", "shell-app", "shell-centered", "accordion-item", "disclosure", "tabs", "tabs-panel", "dialog", "drawer", "popover", "item", "item-group", "alert",
    "toolbar", "action-bar", "feature", "empty-state", "message", "message-list", "tasks-item", "steps-item", "carousel-item", "carousel", "stat-group", "sortable", "chip-group",
    "button-group", "nav", "stage", "float", "group", "preview", "form-steps", "app-state", "busy"];
  for (const tag of TAGS.map((t) => `bk-${t}`).filter((t) => customElements.get(t))) it(tag, async () => {
    document.body.innerHTML = `<${tag}><section><div><div><p>Text</p></div></div></section></${tag}>`;
    await settled();
    counts.clear();
    const deep = document.querySelector("p")!, box = deep.parentElement!;
    deep.firstChild!.nodeValue = "Other";
    for (const name of ["hidden", "class", "slot", "value", "disabled", "id", "style"]) deep.setAttribute(name, "");
    deep.removeAttribute("hidden");
    box.append(document.createElement("i"), "more");
    await settled();
    expect([...counts].map(([el, n]) => `${el.localName} ${n}`)).toEqual([]);
  });
});
