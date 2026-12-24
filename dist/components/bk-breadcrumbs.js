import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import { LinkController, resolveAnchors } from "../internal/link.js";
import { mutationObserver } from "../internal/server.js";
import { anchorOf, navigateAnchor } from "../internal/link.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/de/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/load/components/bk-breadcrumbs.js";
class BkBreadcrumbs extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };
  static properties = { label: {}, separator: {}, nowrap: { type: Boolean, reflect: true, useDefault: true }, items: { state: true } };
  i18n = new LocalizeController(this);
  observer = mutationObserver(() => this.readItems());
  /** When an app writes a new `href` on a crumb, the element resolves the crumb again. */
  hrefs = mutationObserver(() => this.resolveCrumbs());
  /** The crumb that the element marked `aria-current="page"` (not one that the page marked itself). */
  marked;
  constructor() {
    super();
    new LinkController(this);
    this.label = "";
    this.separator = "chevron-right";
    this.nowrap = false;
    this.items = [];
    this.addEventListener("click", this.onClick);
  }
  /** A click on a crumb link fires `navigate` on the link. */
  onClick = (e) => {
    const a = anchorOf(e);
    if (a?.parentElement === this)
      navigateAnchor(a, e);
  };
  connectedCallback() {
    super.connectedCallback();
    this.readItems();
    this.observer.observe(this, { childList: true });
    this.hrefs.observe(this, { attributes: true, attributeFilter: ["href"], subtree: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.hrefs.disconnect();
  }
  /** Writes the resolved `href` into the crumb links. */
  resolveCrumbs() {
    resolveAnchors(this.items.filter((i) => i instanceof HTMLAnchorElement));
    this.hrefs.takeRecords();
  }
  readItems() {
    this.items = [...this.children];
  }
  static styles = [base, css`
    :host { display: block; font-size: var(--bk-breadcrumbs-font-size, var(--bk-text-sm)); }
    ol { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); margin: 0; padding: 0; list-style: none; }
    li { display: inline-flex; align-items: center; gap: var(--bk-breadcrumbs-gap, var(--bk-space-1)); min-width: 0; }
    /* On one row, the separators and the crumbs are the items of the row: a crumb with text shrinks to an ellipsis. */
    :host([nowrap]) ol { flex-wrap: nowrap; }
    :host([nowrap]) li { display: contents; }
    /* The current crumb keeps its full text up to a part of the row, and the other crumbs shrink. */
    :host([nowrap]) li:last-child slot::slotted(*) { flex-shrink: 0; max-inline-size: var(--bk-breadcrumbs-current-max, 60%); }
    .sep { flex: none; color: var(--bk-breadcrumbs-separator-color, var(--bk-text-faint)); --bk-icon-size: 1.1em; }
    ::slotted(*) {
      display: inline-block; box-sizing: border-box; line-height: var(--bk-space-6);
      /* The hit area grows to --bk-target-min with padding and an equal negative margin: the line keeps its height. */
      padding-block: calc(max(0px, var(--bk-target-min) - var(--bk-space-6)) / 2); margin-block: calc(-1 * max(0px, var(--bk-target-min) - var(--bk-space-6)) / 2);
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); text-decoration: none; border-radius: var(--bk-radius-xs);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 24ch; min-width: 0;
    }
    ::slotted(button) { margin-inline: 0; padding-inline: 0; border: 0; background: none; font-family: inherit; font-size: inherit; font-weight: inherit; cursor: pointer; }
    @media (hover: hover) { ::slotted(:is(a, button):hover) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); text-decoration: underline; } }
    ::slotted(:is(a, button):active) { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-pressed); }
    ::slotted(:is(a, button):focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    ::slotted([aria-current="page"]) { color: var(--bk-breadcrumbs-current-fg, var(--bk-text)); font-weight: var(--bk-weight-medium); }
  `];
  updated(changed) {
    super.updated(changed);
    const slots = this.renderRoot.querySelectorAll("slot");
    this.items.forEach((item, i) => slots[i]?.assign(item));
    this.resolveCrumbs();
    const last = this.items.at(-1);
    if (this.marked && (this.marked !== last || this.items.some((i) => i !== this.marked && i.hasAttribute("aria-current")))) {
      this.marked.removeAttribute("aria-current");
      this.marked = void 0;
    }
    if (last && !this.items.some((i) => i.hasAttribute("aria-current"))) {
      last.setAttribute("aria-current", "page");
      this.marked = last;
    }
  }
  render() {
    return html`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((_, i) => html`<li>${i > 0 ? html`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : nothing}<slot></slot></li>`)}</ol>
    </nav>`;
  }
}
define("bk-breadcrumbs", BkBreadcrumbs);
export {
  BkBreadcrumbs
};
//# sourceMappingURL=bk-breadcrumbs.js.map
