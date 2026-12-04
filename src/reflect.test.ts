// A fresh element has only the attributes that it was given. Lit reflects a property with a
// default (`reflect: true` with `useDefault: true`) only after a set, so the server HTML and the
// hydration of a framework see no attributes that the app did not write.
import { expect, test } from "vitest";
import { LitElement } from "lit";
import "./index.js";
import "./components/bk-button.js";

/**
 * Attributes that an element writes on its own host, by tag. None of them is a reflected default.
 * - ARIA: the host is the node in the accessibility tree (a role, a name, hidden when decorative).
 *   An attribute of the app replaces it.
 * - `style`: a private variable that the element computes for its own styles (a hue from a name,
 *   the fill of a bar, the scale of a preview).
 * - State: `hidden` (no versions to switch), `narrow` and `aside-overlay` (measured layout),
 *   `popover` (the toasts lie in the top layer), `data-bk-scope` (the scope of the tokens),
 *   `translate="no"` (a brand name), `tabindex="-1"` (a target of focus from code, a tree item
 *   out of the tab order).
 */
const allowed: Record<string, string[]> = {
  "bk-avatar": ["role", "aria-label", "style"],
  "bk-brand": ["translate"],
  "bk-error-summary": ["tabindex"],
  "bk-icon": ["aria-hidden"],
  "bk-logo": ["role", "aria-label", "style"],
  "bk-message-branches": ["hidden"],
  "bk-meter": ["style"],
  "bk-nav-divider": ["role", "aria-hidden"],
  "bk-nav-group": ["role"],
  "bk-nav-item": ["role"],
  "bk-presence-cursor": ["style"],
  "bk-preview": ["style"],
  "bk-progress": ["style"],
  "bk-shell-app": ["narrow", "aside-overlay"],
  "bk-shell-sites": ["data-bk-scope"],
  "bk-spinner": ["aria-hidden"],
  "bk-swatch-palette": ["aria-hidden"],
  "bk-toast-group": ["popover", "role", "aria-label"],
  "bk-tree": ["role"],
  "bk-tree-item": ["role", "tabindex", "aria-level"],
};

test("a fresh element of the library has no attributes on its host", async () => {
  const tags = Object.keys(import.meta.glob("./components/bk-*.ts"))
    .filter((f) => !/\.(test|stories)\.ts$/.test(f))
    .map((f) => f.slice(13, -3));
  const found: Record<string, string[]> = {};
  for (const tag of tags) {
    if (!customElements.get(tag)) continue;
    const el = document.createElement(tag) as LitElement;
    document.body.append(el);
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    const extra = el.getAttributeNames().filter((a) => !(allowed[tag] ?? []).includes(a));
    if (extra.length) found[tag] = extra.map((a) => `${a}=${el.getAttribute(a)}`);
    el.remove();
  }
  expect(found).toEqual({});
});

test("a reflected property with a default reflects a set value and returns to the default", async () => {
  const el = document.createElement("bk-button") as LitElement & { size: string };
  document.body.append(el);
  await el.updateComplete;
  expect([el.size, el.hasAttribute("size")]).toEqual(["md", false]);
  el.size = "lg";
  await el.updateComplete;
  expect(el.getAttribute("size")).toBe("lg");
  el.removeAttribute("size");
  await el.updateComplete;
  expect([el.size, el.hasAttribute("size")]).toEqual(["md", false]);
  el.remove();
});
