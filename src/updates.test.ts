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
