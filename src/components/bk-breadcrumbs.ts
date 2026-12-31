import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import { LinkController, resolveAnchors } from "../internal/link.js";
import { mutationObserver } from "../internal/server.js";
import { anchorOf, navigateAnchor } from "../internal/link.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-right.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/de/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/load/components/bk-breadcrumbs.js";
// end of texts

/**
 * A breadcrumb trail: plain links, and a last item for the current page.
 *
 * ```html
 * <bk-breadcrumbs><a href="/">Home</a><a href="/projects">Projects</a><span>Q3 report</span></bk-breadcrumbs>
 * ```
 *
 * The crumbs are links of the app. The element resolves their `href` with the link resolver (`setLinkResolver()` in
 * `@bk2k/ui/links.js`) and stores the raw value in `data-bk-href`, so the app writes a raw path. A plain
 * click (or Enter) on a crumb fires `navigate` on its `<a>`, with the same rule as the other elements with `href`.
 *
 * A trail that moves inside the page (a folder browser) uses `<button type="button">` elements instead of
 * links. They look and behave the same.
 *
 * With `nowrap`, the trail stays on one row. The crumbs before the current one shrink first and end with an ellipsis.
 * The current crumb keeps its full text up to `--bk-breadcrumbs-current-max` of the row. The separators keep their size.
 *
 * The element renders an ordered list inside a navigation landmark, with separators between the items.
 * It sets `aria-current="page"` on the last item, unless you set it on another item.
 *
 * i18n keys: breadcrumb (landmark name; `label` overrides).
 *
 * @tag bk-breadcrumbs
 * @slot - Links or items, one for each crumb.
 * @fires navigate - The user makes a plain click on a crumb link (`detail.href`). Bubbles, composed, cancelable: `preventDefault()` stops the browser.
 * @csspart list - The `<ol>`.
 * @csspart separator - Each separator.
 * @cssprop --bk-breadcrumbs-gap - Space around separators (default --bk-space-1).
 * @cssprop --bk-breadcrumbs-fg - Link colour (default --bk-text-muted).
 * @cssprop --bk-breadcrumbs-fg-hover - Link hover colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-current-fg - Current item colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-separator-color - Separator colour (default --bk-text-faint).
 * @cssprop --bk-breadcrumbs-current-max - With `nowrap`, the largest width of the current crumb, a part of the row (default 60%).
 * @cssprop --bk-breadcrumbs-font-size - Text size (default --bk-text-sm).
 * @a11y WAI-ARIA APG breadcrumb: a `<nav>` landmark with a name (`label`, else "Breadcrumb") that contains an ordered list. The last crumb has `aria-current="page"`. The separators are decoration.
 */
export class BkBreadcrumbs extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };
  static properties = { label: {}, separator: {}, nowrap: { type: Boolean, reflect: true, useDefault: true }, items: { state: true } };

  /** Landmark name (default: i18n `breadcrumb`). */
  declare label: string;
  /** Separator icon name (default `chevron-right`). */
  declare separator: string;
  /** Keeps the trail on one row: the crumbs before the current one shrink to an ellipsis. */
  declare nowrap: boolean;
  private declare items: Element[];

  private i18n = new LocalizeController(this);
  private observer = mutationObserver(() => this.readItems());
  /** When an app writes a new `href` on a crumb, the element resolves the crumb again. */
  private hrefs = mutationObserver(() => this.resolveCrumbs());
  /** The crumb that the element marked `aria-current="page"` (not one that the page marked itself). */
  private marked?: Element;

  constructor() {
    super();
    // Connects the element to the resolver: it updates again when the resolver changes.
    new LinkController(this);
    this.label = "";
    this.separator = "chevron-right";
    this.nowrap = false;
    this.items = [];
    this.addEventListener("click", this.onClick);
  }

  /** A click on a crumb link fires `navigate` on the link. */
  private onClick = (e: MouseEvent) => {
    const a = anchorOf(e);
    if (a?.parentElement === this) navigateAnchor(a, e);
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
  private resolveCrumbs() {
    resolveAnchors(this.items.filter((i): i is HTMLAnchorElement => i instanceof HTMLAnchorElement));
    this.hrefs.takeRecords();
  }

  private readItems() {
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

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const slots = this.renderRoot.querySelectorAll("slot");
    this.items.forEach((item, i) => slots[i]?.assign(item));
    this.resolveCrumbs();
    // The last crumb is the current page, unless the page marked one; a crumb that is no longer last loses our mark.
    const last = this.items.at(-1);
    if (this.marked && (this.marked !== last || this.items.some((i) => i !== this.marked && i.hasAttribute("aria-current")))) {
      this.marked.removeAttribute("aria-current");
      this.marked = undefined;
    }
    if (last && !this.items.some((i) => i.hasAttribute("aria-current"))) {
      last.setAttribute("aria-current", "page");
      this.marked = last;
    }
  }

  render() {
    return html`<nav aria-label=${this.label || this.i18n.t("breadcrumb")}>
      <ol part="list">${this.items.map((_, i) => html`<li>${i > 0
        ? html`<bk-icon class="sep" part="separator" name=${this.separator}></bk-icon>` : nothing}<slot></slot></li>`)}</ol>
    </nav>`;
  }
}

define("bk-breadcrumbs", BkBreadcrumbs);

declare global {
  interface HTMLElementTagNameMap { "bk-breadcrumbs": BkBreadcrumbs; }
}
