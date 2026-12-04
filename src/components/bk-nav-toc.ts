import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { styleMap } from "../internal/style-map.js";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base, interactive } from "../internal/styles.js";

interface TocEntry {
  id: string;
  text: string;
  /** Indent level from 0: the heading level minus the lowest level in the list. */
  depth: number;
  heading: HTMLElement;
}

let uid = 0;
const levelOf = (el: HTMLElement) => {
  const tag = /^H([1-6])$/.exec(el.tagName);
  return tag ? Number(tag[1]) : Number(el.getAttribute("aria-level")) || 2;
};

/**
 * A table of contents for a long page ("On this page"): links to the headings of a container, with the
 * entry of the section in view marked. Content without a surface.
 *
 * ```html
 * <bk-nav-toc for="article" selector="h2, h3"></bk-nav-toc>
 * <article id="article"><h2 id="setup">Setup</h2>…</article>
 * ```
 *
 * - **Entries.** One link for each heading that matches `selector` (default `h2, h3`) inside the container named
 *   by `for` (an id; default: the nearest `<main>`, else the document). The component skips headings without an `id`. The
 *   level sets the indent. The component builds the list again when the content changes (headings added, removed or renamed).
 *   The headings of a `bk-prose` count too (in its shadow root; `bk-prose` gives each heading an id), also when
 *   the container is the `bk-prose` itself.
 * - **Scrollspy.** An `IntersectionObserver` finds the heading in view; its entry gets `aria-current="location"`.
 *   There is no scroll listener. Between two headings the entry of the last heading above stays marked.
 * - **Click.** Scrolls to the heading (smooth only without reduced motion), updates the address hash and moves
 *   focus to the heading, so the keyboard and a screen reader continue there. A modified click (new tab) keeps the
 *   native link behaviour. Inside `<bk-shell-app>` the heading stops below the sticky header.
 *
 * i18n key: `tableOfContents` (the name of the list; `label` overrides it).
 *
 * @csspart nav - The `<nav>` element.
 * @csspart title - The visible name above the list.
 * @csspart list - The list.
 * @csspart link - A link.
 * @cssprop --bk-nav-toc-gap - Space between the entries (default --bk-row-spacing).
 * @cssprop --bk-nav-toc-indent - Indent for each level (default --bk-space-3).
 * @cssprop --bk-nav-toc-padding - Inline padding of a link (default --bk-nav-item-padding, else --bk-row-pad-inline).
 * @cssprop --bk-nav-toc-radius - Corner radius of a link (default --bk-nav-item-radius, else --bk-row-radius).
 * @cssprop --bk-nav-toc-font-size - Link text size (default --bk-nav-item-font-size, else --bk-text-sm).
 * @cssprop --bk-nav-toc-fg - Link colour (default --bk-nav-item-fg, else --bk-text-muted).
 * @cssprop --bk-nav-toc-hover-fg - Link colour on hover (default --bk-nav-item-hover-fg, else --bk-text).
 * @cssprop --bk-nav-toc-hover-bg - Link background on hover (default --bk-nav-item-hover-bg, else --bk-hover).
 * @cssprop --bk-nav-toc-pressed-bg - Link background while pressed (default --bk-nav-item-pressed-bg, else --bk-pressed).
 * @cssprop --bk-nav-toc-current-fg - Colour of the current link (default --bk-nav-item-current-fg, else --bk-current-fg).
 * @cssprop --bk-nav-toc-current-bg - Background of the current link (default --bk-nav-item-current-bg, else --bk-current-bg).
 * @cssprop --bk-nav-toc-title-fg - Colour of the name above the list (default --bk-nav-group-label-color, else --bk-text-muted).
 * @cssprop --bk-nav-toc-title-size - Size of that name (default --bk-nav-group-label-font-size, else --bk-text-xs).
 *
 * @a11y A `<nav>` landmark with a list of links. The link of the section in view has `aria-current="location"`.
 * @tag bk-nav-toc
 */
export class BkNavToc extends LitElement {
  static properties = {
    label: {},
    for: { attribute: "for" },
    selector: {},
    entries: { state: true },
    current: { state: true },
  };

  /** The name of the list, shown above it (default: i18n `tableOfContents`). */
  declare label: string | undefined;
  /** Id of the container whose headings are listed (default: the nearest `<main>`, else the document). */
  declare for: string | undefined;
  /** CSS selector of the headings (default `h2, h3`). */
  declare selector: string;
  private declare entries: TocEntry[];
  /** Id of the entry in view. */
  private declare current: string;

  private i18n = new LocalizeController(this);
  private readonly key = `bk-nav-toc-${++uid}`;
  private visible = new Set<HTMLElement>();
  private spy?: IntersectionObserver;
  private mutations?: MutationObserver;
  private frame = 0;

  constructor() {
    super();
    this.selector = "h2, h3";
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
    this.spy = this.mutations = undefined;
    this.visible.clear();
  }

  /** The element whose headings are listed. */
  private get container(): Element | null {
    if (this.for) return (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.for) ?? null;
    return this.closest("main") ?? document.querySelector("main") ?? document.body;
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has("for") || changed.has("selector") || !this.mutations) this.watch();
  }

  /** Builds the list now and whenever the container changes. */
  private watch() {
    this.mutations?.disconnect();
    this.mutations ??= new MutationObserver(() => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.build());
    });
    const container = this.container;
    if (container) this.observe(container);
    this.build();
  }

  private observe(target: Node) {
    this.mutations?.observe(target, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["id"] });
  }

  /**
   * The headings in `root`, in order. A `bk-prose` shows its text in its shadow root: its headings
   * come from there, and the component skips the children it copies from.
   */
  private headings(root: ParentNode, selector: string): HTMLElement[] {
    const found: HTMLElement[] = [];
    for (const el of root.querySelectorAll<HTMLElement>(`${selector}, bk-prose`)) {
      if (el.parentElement?.closest("bk-prose") && root.contains(el.parentElement.closest("bk-prose"))) continue;
      if (el.localName === "bk-prose") {
        if (el.shadowRoot) {
          this.observe(el.shadowRoot);
          found.push(...this.headings(el.shadowRoot, selector));
        }
      } else found.push(el);
    }
    return found;
  }

  private build() {
    const container = this.container;
    const selector = this.selector || "h2, h3";
    const root = container?.localName === "bk-prose" ? container.shadowRoot : container;
    if (root && root !== container) this.observe(root);
    const found = root ? this.headings(root, selector).filter((h) => h.id) : [];
    const lowest = Math.min(...found.map(levelOf), 6);
    const entries = found.map((heading) => ({
      id: heading.id, heading, depth: levelOf(heading) - lowest,
      text: (heading.textContent ?? "").replace(/\s+/g, " ").trim(),
    }));
    const same = entries.length === this.entries.length && entries.every((e, i) => e.heading === this.entries[i].heading && e.text === this.entries[i].text && e.depth === this.entries[i].depth);
    if (!same) {
      this.entries = entries;
      this.observeHeadings(entries);
    }
  }

  /** The heading in view marks its entry; between two headings the last one above stays. */
  private observeHeadings(entries: TocEntry[]) {
    this.spy?.disconnect();
    this.visible.clear();
    if (typeof IntersectionObserver === "undefined") return;
    // The upper part of the viewport counts: a heading marks its section from the moment it reaches the top third.
    this.spy = new IntersectionObserver((records) => {
      for (const r of records) {
        if (r.isIntersecting) this.visible.add(r.target as HTMLElement);
        else {
          this.visible.delete(r.target as HTMLElement);
          // Gone above the viewport: its section is still the current one until the next heading comes in.
          if (r.boundingClientRect.top < (r.rootBounds?.top ?? 0) + 1) this.last = r.target as HTMLElement;
        }
      }
      this.pick();
    }, { rootMargin: "0px 0px -66% 0px" });
    for (const e of entries) this.spy.observe(e.heading);
  }

  /** The last heading that scrolled out above the viewport. */
  private last: HTMLElement | null = null;

  private pick() {
    const order = this.entries.map((e) => e.heading);
    const first = order.find((h) => this.visible.has(h));
    const heading = first ?? (this.last && order.includes(this.last) ? this.last : order[0]);
    const id = heading?.id ?? "";
    if (id !== this.current) this.current = id;
  }

  private onClick(e: MouseEvent, entry: TocEntry) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    entry.heading.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    history.pushState(null, "", `#${encodeURIComponent(entry.id)}`);
    if (!entry.heading.hasAttribute("tabindex")) entry.heading.tabIndex = -1;
    entry.heading.focus({ preventScroll: true });
    this.current = entry.id;
    this.last = entry.heading;
  }

  render() {
    const name = this.label || this.i18n.t("tableOfContents");
    const titleId = `${this.key}-title`;
    if (!this.entries.length) return nothing;
    return html`<nav part="nav" aria-labelledby=${titleId}>
      <p class="title" id=${titleId} part="title">${name}</p>
      <ol class="list" part="list">${repeat(this.entries, (e) => e.id, (e) => html`<li>
        <a class="link interactive" part="link" href=${`#${e.id}`} style=${styleMap({ "--_bk-nav-toc-depth": String(e.depth) })}
          aria-current=${e.id === this.current ? "location" : nothing} @click=${(ev: MouseEvent) => this.onClick(ev, e)}>${e.text}</a>
      </li>`)}</ol>
    </nav>`;
  }
}

define("bk-nav-toc", BkNavToc);

declare global {
  interface HTMLElementTagNameMap { "bk-nav-toc": BkNavToc; }
}
