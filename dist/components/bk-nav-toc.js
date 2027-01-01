import { css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { mutationObserver } from "../internal/server.js";
import { LayoutController } from "../internal/layout.js";
import { styleMap } from "../internal/style-map.js";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base, interactive } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-nav-toc.js";
import "#bk/i18n/parts/de/components/bk-nav-toc.js";
let uid = 0;
const levelOf = (el) => {
  const tag = /^H([1-6])$/.exec(el.tagName);
  return tag ? Number(tag[1]) : Number(el.getAttribute("aria-level")) || 2;
};
class BkNavToc extends BkElement {
  static properties = {
    label: {},
    for: { attribute: "for" },
    selector: {},
    history: {},
    orientation: { reflect: true, useDefault: true },
    entries: { state: true },
    current: { state: true }
  };
  i18n = new LocalizeController(this);
  key = `bk-nav-toc-${++uid}`;
  spy;
  mutations;
  frame = 0;
  /** The `bk-prose` elements that the list waits for (see awaitProse). */
  pending = /* @__PURE__ */ new WeakSet();
  constructor() {
    super();
    this.selector = "h2, h3";
    this.history = "push";
    this.orientation = "vertical";
    this.entries = [];
    this.current = "";
  }
  static styles = [base, interactive, css`
    :host { display: block; }
    .title {
      margin: 0; padding: var(--bk-space-1) var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      font-size: var(--bk-nav-toc-title-size, var(--bk-nav-group-label-font-size, var(--bk-text-xs)));
      font-weight: var(--bk-weight-medium); color: var(--bk-nav-toc-title-fg, var(--bk-nav-group-label-color, var(--bk-text-muted)));
    }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-toc-gap, var(--bk-row-spacing)); margin: 0; padding: 0; list-style: none; }
    .link {
      --_bk-interactive-hover: var(--bk-nav-toc-hover-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--bk-nav-toc-pressed-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      display: block; min-block-size: var(--bk-target-min); text-decoration: none; overflow-wrap: anywhere;
      padding: var(--bk-row-pad) var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      padding-inline-start: calc(var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) + var(--_bk-nav-toc-depth, 0) * var(--bk-nav-toc-indent, var(--bk-space-3)));
      border-radius: var(--bk-nav-toc-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      font-size: var(--bk-nav-toc-font-size, var(--bk-nav-item-font-size, var(--bk-text-sm)));
      color: var(--bk-nav-toc-fg, var(--bk-nav-item-fg, var(--bk-text-muted)));
    }
    @media (hover: hover) { .link:hover { color: var(--bk-nav-toc-hover-fg, var(--bk-nav-item-hover-fg, var(--bk-text))); } }
    .link[aria-current="location"] {
      background: var(--bk-nav-toc-current-bg, var(--bk-nav-item-current-bg, var(--bk-current-bg)));
      color: var(--bk-nav-toc-current-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg)));
    }
    /* The current link keeps its mark: the pointer adds its tint to it. */
    .link[aria-current="location"] { --_bk-nav-toc-mark: var(--bk-nav-toc-current-bg, var(--bk-nav-item-current-bg, var(--bk-current-bg))); }
    @media (hover: hover) { .link.interactive[aria-current="location"]:hover { background: linear-gradient(var(--_bk-interactive-hover) 0 0) var(--_bk-nav-toc-mark); color: var(--bk-nav-toc-current-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg))); } }
    .link.interactive[aria-current="location"]:active { background: linear-gradient(var(--_bk-interactive-pressed) 0 0) var(--_bk-nav-toc-mark); }
    /* The row: the text of the first link starts on the line of the page, so the list gives back the padding of the link. */
    :host([orientation="horizontal"]) {
      --_bk-nav-toc-pad: var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      nav { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: calc(var(--_bk-nav-toc-pad) + var(--bk-space-cluster)); }
      .title { flex: none; padding-inline: 0; }
      .list { flex: 1 1 var(--bk-width-lg); min-inline-size: 0; flex-flow: row wrap; margin-inline-start: calc(-1 * var(--_bk-nav-toc-pad)); }
      .link { position: relative; padding-inline: var(--_bk-nav-toc-pad); }
      .link[aria-current="location"] { background: var(--bk-nav-toc-current-bg, transparent); }
      .link[aria-current="location"]::after {
        content: ""; position: absolute; inset: auto var(--_bk-nav-toc-pad) 0; block-size: var(--bk-indicator-width);
        background: var(--bk-nav-toc-horizontal-indicator, var(--bk-nav-horizontal-indicator, var(--bk-accent-solid)));
      }
    }
    @media (hover: hover) { :host([orientation="horizontal"]) .link[aria-current="location"]:hover { background: var(--_bk-interactive-hover); } }
    :host([orientation="horizontal"]) .link[aria-current="location"]:active { background: var(--_bk-interactive-pressed); }
    @media (forced-colors: active) { .link[aria-current="location"] { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); } }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.spy?.disconnect();
    this.mutations?.disconnect();
    cancelAnimationFrame(this.frame);
    this.spy = this.mutations = void 0;
  }
  /** The element whose headings are listed. */
  get container() {
    if (this.for)
      return this.getRootNode().getElementById?.(this.for) ?? null;
    return this.closest("main") ?? document.querySelector("main") ?? document.body;
  }
  willUpdate(changed) {
    if (!isServer && (changed.has("for") || changed.has("selector") || !this.mutations))
      this.watch();
  }
  /** Builds the list now and whenever the container changes. */
  watch() {
    this.mutations?.disconnect();
    this.mutations ??= mutationObserver(() => this.rebuild());
    const container = this.container;
    if (container)
      this.observe(container);
    this.build();
  }
  /** Builds the list again in the next frame. */
  rebuild() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.build());
  }
  /**
   * A `bk-prose` that is not defined yet has no shadow root. The page can load it after this element
   * (the loader of the standalone build loads both at once). The list builds again after its first render.
   */
  awaitProse(prose) {
    if (this.pending.has(prose))
      return;
    this.pending.add(prose);
    void customElements.whenDefined("bk-prose").then(() => prose.updateComplete).then(() => {
      this.pending.delete(prose);
      if (this.isConnected)
        this.rebuild();
    });
  }
  observe(target) {
    this.mutations?.observe(target, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["id"] });
  }
  /**
   * The headings in `root`, in order. A `bk-prose` shows its text in its shadow root. Its headings
   * come from there, and the component skips the children that the `bk-prose` copies from.
   */
  headings(root, selector) {
    const found = [];
    for (const el of root.querySelectorAll(`${selector}, bk-prose`)) {
      if (el.parentElement?.closest("bk-prose") && root.contains(el.parentElement.closest("bk-prose")))
        continue;
      if (el.localName === "bk-prose") {
        if (el.shadowRoot) {
          this.observe(el.shadowRoot);
          found.push(...this.headings(el.shadowRoot, selector));
        } else
          this.awaitProse(el);
      } else
        found.push(el);
    }
    return found;
  }
  build() {
    const container = this.container;
    const selector = this.selector || "h2, h3";
    const root = container?.localName === "bk-prose" ? container.shadowRoot : container;
    if (container && !root)
      this.awaitProse(container);
    if (root && root !== container)
      this.observe(root);
    const found = root ? this.headings(root, selector).filter((h) => h.id) : [];
    const lowest = Math.min(...found.map(levelOf), 6);
    const entries = found.map((heading) => ({
      id: heading.id,
      heading,
      depth: levelOf(heading) - lowest,
      text: (heading.textContent ?? "").replace(/\s+/g, " ").trim()
    }));
    const same = entries.length === this.entries.length && entries.every((e, i) => e.heading === this.entries[i].heading && e.text === this.entries[i].text && e.depth === this.entries[i].depth);
    if (!same) {
      this.entries = entries;
      this.observeHeadings(entries);
    }
  }
  /** The scroll position marks the entry; an observer reports when a heading crosses the line, so there is no scroll listener. */
  observeHeadings(entries) {
    this.spy?.disconnect();
    if (typeof IntersectionObserver === "undefined")
      return;
    this.spy = new IntersectionObserver(() => this.pick()(), { rootMargin: "0px 0px -66% 0px", threshold: [0, 1] });
    for (const e of entries)
      this.spy.observe(e.heading);
    this.place.request();
  }
  /** The last heading at or above the line at a third of the viewport; before the first heading, the first entry. */
  place = new LayoutController(this, () => this.pick());
  pick() {
    const order = this.entries.map((e) => e.heading);
    const line = window.innerHeight * 0.34;
    let heading = order[0];
    for (const h of order) {
      if (h.getBoundingClientRect().top <= line)
        heading = h;
      else
        break;
    }
    const id = heading?.id ?? "";
    return () => {
      if (id !== this.current)
        this.current = id;
    };
  }
  onClick(e, entry) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    entry.heading.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    if (this.history === "push")
      history.pushState(null, "", `#${encodeURIComponent(entry.id)}`);
    else if (this.history === "replace")
      history.replaceState(null, "", `#${encodeURIComponent(entry.id)}`);
    if (!entry.heading.hasAttribute("tabindex"))
      entry.heading.tabIndex = -1;
    entry.heading.focus({ preventScroll: true });
    this.current = entry.id;
  }
  render() {
    const name = this.label || this.i18n.t("tableOfContents");
    const titleId = `${this.key}-title`;
    if (!this.entries.length)
      return nothing;
    return html`<nav part="nav" aria-labelledby=${titleId}>
      <p class="title" id=${titleId} part="title">${name}</p>
      <ol class="list" part="list">${repeat(this.entries, (e) => e.id, (e) => html`<li>
        <a class="link interactive" part="link" href=${`#${e.id}`} style=${styleMap({ "--_bk-nav-toc-depth": String(e.depth) })}
          aria-current=${e.id === this.current ? "location" : nothing} @click=${(ev) => this.onClick(ev, e)}>${e.text}</a>
      </li>`)}</ol>
    </nav>`;
  }
}
define("bk-nav-toc", BkNavToc);
export {
  BkNavToc
};
//# sourceMappingURL=bk-nav-toc.js.map
