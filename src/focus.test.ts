/**
 * Keyboard tour: tabs through one of every interactive component with the real keyboard and
 * checks that each is reachable and shows a visible focus indicator (AGENTS.md "Interaction
 * states"), and that mouse focus shows none.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./index.js";
import { settled } from "./test-utils.js";

const PAGE = `
  <main id="tour" style="display:grid;gap:12px;padding:16px;max-width:900px">
    <bk-button>Button</bk-button>
    <bk-button variant="ghost" icon="settings" label="Settings"></bk-button>
    <bk-input-text label="Input"></bk-input-text>
    <bk-select label="Select"><option>A</option><option>B</option></bk-select>
    <bk-input-date label="Date"></bk-input-date>
    <bk-checkbox>Check</bk-checkbox>
    <bk-switch>Switch</bk-switch>
    <bk-segmented aria-label="View" value="a"><bk-segmented-item value="a">A</bk-segmented-item><bk-segmented-item value="b">B</bk-segmented-item></bk-segmented>
    <bk-chip removable>Tag</bk-chip>
    <bk-tabs value="one"><bk-tabs-item value="one">One</bk-tabs-item><bk-tabs-item value="two">Two</bk-tabs-item><bk-tabs-panel value="one">1</bk-tabs-panel><bk-tabs-panel value="two">2</bk-tabs-panel></bk-tabs>
    <bk-menu><bk-button slot="trigger">Menu</bk-button><bk-menu-item>Item</bk-menu-item></bk-menu>
    <bk-popover><bk-button slot="trigger">Popover</bk-button><p>Content</p></bk-popover>
    <bk-card href="#card"><strong slot="header">Card link</strong>Body</bk-card>
    <bk-breadcrumbs><a href="#a">Home</a><span>Here</span></bk-breadcrumbs>
    <bk-nav label="Tour nav"><bk-nav-item href="#n" icon="home">Nav item</bk-nav-item></bk-nav>
    <div style="height:120px"><bk-split><div>Left</div><div>Right</div></bk-split></div>
    <bk-input-inline label="Name" value="Draft"></bk-input-inline>
    <bk-alert dismissible>Alert</bk-alert>
    <bk-panel heading="Panel" collapsible style="height:120px">Panel body</bk-panel>
  </main>`;

/** The focused element, looking into open shadow roots. */
function deepActive(): Element | null {
  let a: Element | null = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a;
}

/** Outermost custom element of the tour that contains `el`. */
function owner(el: Element): string {
  let node: Node | null = el;
  let last = "";
  while (node) {
    if (node instanceof Element && node.tagName.startsWith("BK-")) last = node.tagName.toLowerCase();
    if (node instanceof Element && node.id === "tour") break;
    node = node instanceof ShadowRoot ? node.host : node.parentNode ?? (node as unknown as ShadowRoot).host ?? null;
  }
  return last;
}

/** A visible indicator: an outline, or a non-empty box-shadow, on the element, a child or an ancestor in its tree (field boxes use focus-within). */
function hasIndicator(el: Element): boolean {
  // Focusable hosts often draw the ring on a part inside their shadow root.
  // A divider draws it on its grip, a child.
  const inner = [...(el.shadowRoot ? [...el.shadowRoot.querySelectorAll("*")].slice(0, 12) : []), ...[...el.children].slice(0, 4)];
  for (const n of inner) {
    const s = getComputedStyle(n);
    if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) return true;
  }
  let node: Element | null = el;
  for (let depth = 0; node && depth < 4; depth++) {
    const s = getComputedStyle(node);
    if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) return true;
    if (s.boxShadow && s.boxShadow !== "none" && /\d+px\s+\S*\d/.test(s.boxShadow) && node.matches(":focus-within")) return true;
    node = node.parentElement ?? ((node.getRootNode() as ShadowRoot).host ?? null);
  }
  return false;
}

describe("keyboard focus", () => {
  beforeAll(async () => {
    document.body.innerHTML = PAGE;
    await settled();
  });
  afterAll(() => (document.body.innerHTML = ""));

  it("every interactive component is reachable with Tab and shows a visible focus indicator", async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    const reached = new Set<string>();
    const missing: string[] = [];
    for (let i = 0; i < 80; i++) {
      await userEvent.keyboard("{Tab}");
      const el = deepActive();
      if (!el || el === document.body) break;
      const who = owner(el);
      if (!who) continue;
      reached.add(who);
      if (!hasIndicator(el)) missing.push(`${who} > ${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}`);
    }
    const expected = ["bk-button", "bk-input-text", "bk-select", "bk-input-date", "bk-checkbox", "bk-switch",
      "bk-segmented", "bk-chip", "bk-tabs", "bk-menu", "bk-popover", "bk-card", "bk-breadcrumbs", "bk-nav", "bk-split",
      "bk-input-inline", "bk-alert", "bk-panel"];
    expect(expected.filter((t) => !reached.has(t))).toEqual([]);
    expect([...new Set(missing)]).toEqual([]);
  });

  it("mouse focus shows no focus ring", async () => {
    const button = document.querySelector("bk-button")!;
    await userEvent.click(button);
    const inner = deepActive()!;
    expect(getComputedStyle(inner).outlineStyle).toBe("none");
  });
});
