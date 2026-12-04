import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-toolbar.js";
import "./bk-divider.js";
import "./bk-button.js";
import "./bk-tooltip.js";
import "./bk-input-text.js";
import type { BkToolbar } from "./bk-toolbar.js";
import type { BkDivider } from "./bk-divider.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.firstElementChild as T;
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
/** The element that has focus, through shadow roots, as its light-DOM host in the toolbar. */
const focusedId = () => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return (el?.getRootNode() as ShadowRoot).host?.id || el?.id;
};

const bar = (attrs = "") => `<bk-toolbar label="Format" ${attrs}>
  <bk-button variant="ghost" id="a" icon="add" label="Add"></bk-button>
  <bk-tooltip content="Copy"><bk-button variant="ghost" id="b" icon="copy" label="Copy"></bk-button></bk-tooltip>
  <bk-divider id="sep"></bk-divider>
  <bk-button id="c" disabled>Off</bk-button>
  <button id="d">Native</button>
</bk-toolbar>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-toolbar", () => {
  it("is a named toolbar with one tab stop", async () => {
    const el = await mount<BkToolbar>(bar());
    expect(internals(el).role).toBe("toolbar");
    expect(internals(el).ariaLabel).toBe("Format");
    expect(internals(el).ariaOrientation).toBe("horizontal");
    expect(el.items.map((i) => i.id)).toEqual(["a", "b", "d"]);
    expect(el.items.map((i) => i.tabIndex)).toEqual([0, -1, -1]);
  });

  it("Tab enters at one control and leaves the toolbar on the next Tab", async () => {
    const wrap = await mount<HTMLDivElement>(`<div><button id="before">Before</button>${bar()}<button id="after">After</button></div>`);
    wrap.querySelector<HTMLButtonElement>("#before")!.focus();
    await userEvent.tab();
    expect(focusedId()).toBe("a");
    await userEvent.tab();
    expect(focusedId()).toBe("after");
  });

  it("arrow keys move and wrap, Home and End jump, the last control stays the tab stop", async () => {
    const el = await mount<BkToolbar>(bar());
    el.focus();
    expect(focusedId()).toBe("a");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("b");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("d");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("a");
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedId()).toBe("d");
    await userEvent.keyboard("{Home}");
    expect(focusedId()).toBe("a");
    await userEvent.keyboard("{End}");
    expect(focusedId()).toBe("d");
    expect(el.items.map((i) => i.tabIndex)).toEqual([-1, -1, 0]);
  });

  it("vertical: Up and Down move, the divider runs across", async () => {
    const el = await mount<BkToolbar>(bar(`orientation="vertical"`));
    const sep = el.querySelector<BkDivider>("#sep")!;
    expect(sep.effectiveOrientation).toBe("horizontal");
    el.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedId()).toBe("b");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("b");
    el.orientation = "horizontal";
    await el.updateComplete;
    await sep.updateComplete;
    expect(internals(sep).ariaOrientation).toBe("vertical");
  });

  it("leaves arrow keys to a text field", async () => {
    const el = await mount<BkToolbar>(`<bk-toolbar label="Find"><bk-input-text id="q" aria-label="Find" value="abc"></bk-input-text><bk-button id="go">Go</bk-button></bk-toolbar>`);
    el.focus();
    expect(focusedId()).toBe("q");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("q");
  });

  it("picks up controls that are enabled later", async () => {
    const el = await mount<BkToolbar>(bar());
    el.querySelector("#c")!.removeAttribute("disabled");
    await settle();
    expect(el.items.map((i) => i.id)).toEqual(["a", "b", "c", "d"]);
    expect(el.querySelector<HTMLElement>("#c")!.tabIndex).toBe(-1);
  });

  it("keeps controls that are off but focusable in the arrow-key order (APG)", async () => {
    const el = await mount<BkToolbar>(`<bk-toolbar label="Edit">
      <bk-button id="a">Cut</bk-button>
      <bk-button id="b" disabled-reason="No clipboard access">Paste</bk-button>
      <button id="c" aria-disabled="true">Undo</button>
      <bk-button id="d" disabled>Redo</bk-button>
    </bk-toolbar>`);
    expect(el.items.map((i) => i.id)).toEqual(["a", "b", "c"]);
    el.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("b");
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedId()).toBe("c");
  });

  it("spaces dividers with --bk-toolbar-divider-spacing on top of the gap", async () => {
    const el = await mount<BkToolbar>(bar(`style="--bk-toolbar-divider-spacing: 7px"`));
    const sep = el.querySelector<BkDivider>("#sep")!;
    expect(getComputedStyle(sep).marginInlineStart).toBe("7px");
    expect(getComputedStyle(sep).marginInlineEnd).toBe("7px");
    el.orientation = "vertical";
    await el.updateComplete;
    await sep.updateComplete;
    expect(getComputedStyle(sep).marginInlineStart).toBe("0px");
    expect(getComputedStyle(sep).marginTop).toBe("7px");
  });

  it("floating draws a surface from the overlay layer tokens", async () => {
    const el = await mount<BkToolbar>(bar(`variant="floating" style="--bk-layer-overlay-bg: rgb(1, 2, 3)"`));
    expect(getComputedStyle(el.shadowRoot!.querySelector(".row")!).backgroundColor).toBe("rgb(1, 2, 3)");
    const plain = await mount<BkToolbar>(bar());
    expect(getComputedStyle(plain.shadowRoot!.querySelector(".row")!).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });
});

describe("bk-divider", () => {
  it("is a horizontal separator by default, named by its label", async () => {
    const el = await mount<BkDivider>(`<bk-divider>or</bk-divider>`);
    expect(internals(el).role).toBe("separator");
    expect(internals(el).ariaOrientation).toBe("horizontal");
    expect(internals(el).ariaLabel).toBe("or");
    expect(el.shadowRoot!.querySelectorAll(".line:not([hidden])").length).toBe(2);
    const plain = await mount<BkDivider>(`<bk-divider orientation="vertical"></bk-divider>`);
    expect(internals(plain).ariaOrientation).toBe("vertical");
    expect(internals(plain).ariaLabel).toBeNull();
    expect(plain.shadowRoot!.querySelectorAll(".line:not([hidden])").length).toBe(1);
  });

  it("uses its colour token and leaves spacing to a layout parent", async () => {
    const el = await mount<BkDivider>(`<bk-divider style="--bk-divider-color: rgb(4, 5, 6); --bk-divider-spacing: 12px"></bk-divider>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".line")!).backgroundColor).toBe("rgb(4, 5, 6)");
    expect(getComputedStyle(el).marginTop).toBe("12px");
    const stack = await mount<HTMLElement>(`<bk-stack><bk-divider></bk-divider></bk-stack>`);
    expect(getComputedStyle(stack.querySelector("bk-divider")!).marginTop).toBe("0px");
  });
});
