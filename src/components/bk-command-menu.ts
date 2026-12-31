import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { base, srOnly } from "../internal/styles.js";
import { matchRanges, matchesText, optionStyles } from "../internal/options.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import "./bk-spinner.js";
import { revealSoon } from "../internal/scroll.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-forward.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "../icons/set/search.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-command-menu.js";
import "#bk/i18n/parts/de/components/bk-command-menu.js";
import "#bk/i18n/parts/load/components/bk-command-menu.js";
// end of texts

export interface CommandItem {
  /** Unique id (also what `recent-key` stores). */
  id: string;
  label: string;
  /** Heading the item is listed under. */
  group?: string;
  /** Icon name shown before the label. */
  icon?: string;
  /** Address of a small picture before the label, in the place of `icon`: a decoration, the label names the item. */
  image?: string;
  /** Secondary text after the label (a path, a description). */
  description?: string;
  /** More words the filter matches (synonyms, ids). */
  keywords?: string[];
  /** The link that the menu follows when the user chooses the item (unless the app cancels `select`). */
  href?: string;
  /** Keys shown at the end of the row, for example `Mod+S` (display only). */
  shortcut?: string;
}

/** Async result provider: called with the query (debounced) and a signal that aborts outdated calls. */
export type CommandSearch = (query: string, signal: AbortSignal) => Promise<CommandItem[]>;

export interface CommandSelectDetail {
  item: CommandItem;
}

const RECENT_MAX = 5;
let uid = 0;

/** Whether every word of the query occurs in the item's label or keywords (case and accents do not count, the rules of `locale` apply). */
export function matchesQuery(item: CommandItem, query: string, locale?: string): boolean {
  return matchesText(`${item.label} ${(item.keywords ?? []).join(" ")}`, query, locale);
}

interface Row { item: CommandItem; index: number }
interface Group { label: string; rows: Row[] }

/**
 * A search field over a grouped list of commands and results (WAI-ARIA combobox with a listbox),
 * rendered inline: on a page, in a side panel, or inside `<bk-command-palette>`. The palette shows it in a
 * modal dialog that opens with Ctrl/⌘+K. The menu itself has no modal behaviour.
 *
 * ```html
 * <bk-command-menu recent-key="app"></bk-command-menu>
 * menu.items = [{ id: "new", label: "New project", group: "Actions", icon: "add", shortcut: "Mod+N" }, …];
 * menu.search = async (q, signal) => (await fetch(`/search?q=${q}`, { signal })).json();
 * menu.addEventListener("select", (e) => run(e.detail.item));
 * ```
 *
 * - **Results** come from `items` and/or the async `search` provider. The menu filters `items`: every word
 *   of the query must occur in the label or `keywords`. The `search` provider is debounced by `debounce` ms,
 *   a spinner shows while it runs, and the menu aborts outdated calls. The menu groups items by `group` in order of appearance.
 * - **Keyboard** (focus stays in the field, `aria-activedescendant` marks the option): ↑/↓ move the
 *   highlight (wrapping), Home/End move it to the first or last option, PageUp/PageDown move it by eight options,
 *   Enter runs the highlighted option. The highlighted option looks like a hovered option. The pointer moves the highlight.
 * - **Running** an item fires a cancelable `select` (`detail.item`). Unless the app cancels the event, the menu
 *   adds the item to the recent items (with `recent-key`) and follows an item with `href`.
 * - **Recent**: with `recent-key` the menu stores the last chosen items in the app state
 *   (entry `command-menu:<key>`, see `<bk-app-state>`) and lists them first while the query is empty.
 *
 * i18n keys: `commandPlaceholder`, `commandResults` (list name), `commandNoResults`,
 * `commandNoResultsFor`, `commandResultCount` (announced), `commandRecent`, `commandNavigate`,
 * `commandSelect` (hint row), `loading`. `placeholder` and `empty-text` override per instance.
 *
 * @slot empty - Custom content when nothing matches.
 * @slot footer - Replaces the keyboard hint row.
 * @slot hints - More hints at the end of the default hint row (the palette adds "Esc to close").
 * @csspart search - The search row.
 * @csspart input - The search `<input>`.
 * @csspart listbox - The result list.
 * @csspart group - Each group heading.
 * @csspart option - Each result.
 * @csspart description - The second text of a result (its `description`).
 * @csspart image - The picture of a result (its `image`).
 * @csspart empty - The empty or loading message.
 * @csspart footer - The hint row.
 * @cssprop --bk-command-menu-bg - Background (default transparent: the container provides the surface).
 * @cssprop --bk-command-menu-fg - Text colour (default --bk-text).
 * @cssprop --bk-command-menu-border - Border (default none).
 * @cssprop --bk-command-menu-radius - Corner radius (default inherit: the container's).
 * @cssprop --bk-command-menu-shadow - Shadow (default none).
 * @cssprop --bk-command-menu-max-height - Max height of the result list (default the smaller of --bk-popup-height-lg and 60vh).
 * @cssprop --bk-command-menu-search-height - Height of the search row (default --bk-space-12 + --bk-space-2).
 * @cssprop --bk-command-menu-input-size - Text size of the search field (default --bk-type-lead).
 * @cssprop --bk-command-menu-padding - Padding of the list (default --bk-space-2).
 * @cssprop --bk-command-menu-option-hover-bg - Background of the highlighted / hovered option (default --bk-listbox-option-hover-bg, else --bk-hover).
 * @cssprop --bk-command-menu-option-pressed-bg - Background of a pressed option (default --bk-listbox-option-pressed-bg, else --bk-pressed).
 * @cssprop --bk-command-menu-image-size - Height of the `image` of an item (default --bk-control-sm).
 * @cssprop --bk-command-menu-image-ratio - Aspect ratio of the image, width / height (default 1). The image fills the box.
 * @cssprop --bk-command-menu-image-radius - Corner radius of the image (default --bk-radius-sm).
 * @cssprop --bk-command-menu-image-bg - Background behind a transparent image and while it loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-listbox-option-* - The rows are listbox rows: height (default --bk-control-md), padding, gap, radius, font size, icon and hint colour, see `<bk-listbox>`.
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-command-menu-match-color - Colour of the matched part of a label (default --bk-accent-text).
 * @cssprop --bk-command-menu-footer-bg - Hint row background (default --bk-layer-sunken-bg).
 * @cssprop --bk-command-menu-footer-border - Border above the hint row (default none: the tint separates it; a transparent hint row needs a line).
 * @fires {CustomEvent<CommandSelectDetail>} select - The user chooses an item; `detail.item`. Bubbles, composed, cancelable: `preventDefault()` skips `href` and recents.
 *
 * @tag bk-command-menu
 * @keyboard ↓, ↑ - Move to the next or previous option (wrapping).
 * @keyboard PageDown, PageUp - Move by eight options.
 * @keyboard Home, End - Move to the first or last option (with Shift: select text in the field).
 * @keyboard Enter - Run the highlighted option.
 * @a11y WAI-ARIA APG combobox: the focus stays in the field and `aria-activedescendant` marks the option.
 */
export class BkCommandMenu extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    items: { attribute: false },
    search: { attribute: false },
    query: {},
    recentKey: { attribute: "recent-key" },
    debounce: { type: Number },
    placeholder: {},
    emptyText: { attribute: "empty-text" },
    activeIndex: { state: true },
    loading: { state: true },
    results: { state: true },
    recent: { state: true },
  };

  /** Commands and links, filtered by the query. */
  declare items: CommandItem[];
  /** Async provider of more results for a non-empty query. */
  declare search: CommandSearch | undefined;
  /** The search text. */
  declare query: string;
  /** Stores recently chosen items in the app state (entry `command-menu:<key>`, see `<bk-app-state>`). */
  declare recentKey: string | undefined;
  /** Delay in ms before the async `search` runs (default 150). */
  declare debounce: number;
  /** Placeholder and accessible name of the search field (default: i18n `commandPlaceholder`). */
  declare placeholder: string;
  /** Text when nothing matches (default: i18n `commandNoResultsFor`). */
  declare emptyText: string;
  private declare activeIndex: number;
  private declare loading: boolean;
  private declare results: CommandItem[];
  private declare recent: CommandItem[];

  private readonly key = `bk-cm-${++uid}`;
  private i18n = new LocalizeController(this);
  private groups: Group[] = [];
  private flat: CommandItem[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;

  constructor() {
    super();
    this.items = [];
    this.query = "";
    this.debounce = 150;
    this.placeholder = "";
    this.emptyText = "";
    this.activeIndex = 0;
    this.loading = false;
    this.results = [];
    this.recent = [];
  }

  static styles = [base, srOnly, optionStyles, css`
    :host {
      display: flex; flex-direction: column; min-height: 0; overflow: hidden;
      /* Content role: no surface of its own; the container (bk-surface, the palette's modal surface) provides it. */
      background: var(--bk-command-menu-bg, transparent); color: var(--bk-command-menu-fg, var(--bk-text));
      border: var(--bk-command-menu-border, 0); border-radius: var(--bk-command-menu-radius, inherit);
      box-shadow: var(--bk-command-menu-shadow, none); font-family: var(--bk-font);
      --_bk-command-menu-search-h: var(--bk-command-menu-search-height, calc(var(--bk-space-12) + var(--bk-space-2)));
    }
    .search {
      display: flex; align-items: center; gap: var(--bk-space-3); flex: none;
      padding: 0 var(--bk-space-4); min-block-size: var(--_bk-command-menu-search-h); border-bottom: var(--bk-border-width) solid var(--bk-line);
    }
    .search > bk-icon { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    input {
      flex: 1; min-width: 0; block-size: var(--_bk-command-menu-search-h); border: 0; padding: 0; background: transparent; color: inherit; outline: none;
      font: inherit; font-size: var(--bk-command-menu-input-size, var(--bk-type-lead));
    }
    input::placeholder { color: var(--bk-text-faint); opacity: 1; }
    input::-webkit-search-cancel-button { display: none; }
    .search bk-spinner { flex: none; color: var(--bk-text-muted); }

    .list {
      flex: 1 1 auto; min-height: 0; max-block-size: var(--bk-command-menu-max-height, min(var(--bk-popup-height-lg), 60vh));
      overflow: auto; overscroll-behavior: contain; padding: var(--bk-command-menu-padding, var(--bk-space-2));
      scroll-padding-block: var(--bk-space-8) var(--bk-space-2);
    }
    .list:empty { display: none; }
    [role="group"] { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); }
    [role="group"] + [role="group"] { margin-block-start: var(--bk-space-2); }
    /* Listbox rows (optionStyles); the highlighted option (aria-activedescendant, aria-selected) looks like a hovered one: the pointer moves the highlight. */
    .list {
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-md));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-hover: var(--bk-command-menu-option-hover-bg, var(--bk-listbox-option-hover-bg, var(--bk-hover)));
      --_bk-opt-active: var(--_bk-opt-hover);
      --_bk-opt-pressed: var(--bk-command-menu-option-pressed-bg, var(--bk-listbox-option-pressed-bg, var(--bk-pressed)));
      --_bk-opt-selected-fg: var(--bk-command-menu-fg, var(--bk-text));
      --_bk-opt-selected-bg: var(--_bk-opt-hover);
      --_bk-opt-selected-weight: var(--bk-weight-regular);
    }
    /* The picture reaches into the padding of the row: a row with a picture is as high as the others. */
    .img {
      margin-block: calc(-1 * var(--bk-space-1));
      flex: none; block-size: var(--bk-command-menu-image-size, var(--bk-control-sm)); inline-size: auto;
      aspect-ratio: var(--bk-command-menu-image-ratio, 1); object-fit: cover;
      border-radius: var(--bk-command-menu-image-radius, var(--bk-radius-sm)); background: var(--bk-command-menu-image-bg, var(--bk-layer-sunken-bg));
    }
    [role="option"].active .icon { color: currentColor; }
    [role="option"] .text { display: flex; align-items: baseline; gap: var(--bk-space-2); overflow: hidden; }
    [role="option"] .label { flex: none; max-inline-size: 100%; white-space: nowrap; }
    [role="option"] .description { flex: 1; min-width: 0; white-space: nowrap; font-size: var(--bk-type-small); }
    mark { background: none; color: var(--bk-command-menu-match-color, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold); }
    .end { flex: none; display: flex; align-items: center; gap: var(--bk-space-2); color: var(--bk-text-muted); }
    .end bk-icon { --bk-icon-size: var(--bk-icon-sm); visibility: hidden; }
    [role="option"].active .end bk-icon { visibility: inherit; }

    .empty {
      display: flex; flex-direction: column; align-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-8) var(--bk-space-4); text-align: center; color: var(--bk-text-muted); font-size: var(--bk-type-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-4); flex: none;
      padding: var(--bk-space-2) var(--bk-space-4); border-top: var(--bk-command-menu-footer-border, 0);
      background: var(--bk-command-menu-footer-bg, var(--bk-layer-sunken-bg)); color: var(--bk-text-muted); font-size: var(--bk-text-xs);
    }
    .footer span { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    @media (forced-colors: active) { mark { color: Highlight; } .footer { border-top: var(--bk-border-width) solid CanvasText; } }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.loadRecent();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    this.controller?.abort();
  }

  /** Focuses the search field and selects its text. */
  focus(options?: FocusOptions) {
    const input = this.input;
    if (!input) {
      // Not rendered yet (for example autofocused by a dialog in the same update): focus once it is.
      void this.updateComplete.then(() => this.input && this.focus(options));
      return;
    }
    input.focus(options);
    input.select();
  }

  /** Clears the query and moves the highlight to the first option. */
  reset() {
    this.query = "";
    this.activeIndex = 0;
  }

  /** The items in the order they are shown (recent first while the query is empty). */
  get visibleItems(): CommandItem[] {
    return [...this.flat];
  }

  private t(key: MessageKey, params: Record<string, string | number> = {}) {
    return this.i18n.t(key, params);
  }

  // --- recent ---------------------------------------------------------------------------------

  /** Recent items in the app state; recents chosen in another menu with the same key also appear here. */
  private stored = new StateController<CommandItem[]>(this, () => this.recentKey && `command-menu:${this.recentKey}`, {
    onChange: () => this.loadRecent(),
  });

  private loadRecent() {
    if (!this.recentKey) {
      this.recent = [];
      return;
    }
    const raw = this.stored.value;
    this.recent = Array.isArray(raw) ? raw.filter((x) => x && typeof x.id === "string" && typeof x.label === "string").slice(0, RECENT_MAX) : [];
  }

  private remember(item: CommandItem) {
    if (!this.recentKey) return;
    const { id, label, group, icon, image, description, href, shortcut, keywords } = item;
    const next = [{ id, label, group, icon, image, description, href, shortcut, keywords }, ...this.recent.filter((r) => r.id !== id)].slice(0, RECENT_MAX);
    this.recent = next;
    this.stored.set(next);
  }

  // --- data -----------------------------------------------------------------------------------

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("recentKey")) this.loadRecent();
    if (changed.has("query") || changed.has("search")) this.scheduleSearch();
    if (changed.has("query") || changed.has("items") || changed.has("results") || changed.has("recent")) this.compute(changed.has("query"));
  }

  /** Builds groups and the flat order; recents (fresh items have priority by id) come first while the query is empty. */
  private compute(resetActive: boolean) {
    const q = this.query.trim();
    const groups = new Map<string, Row[]>();
    const flat: CommandItem[] = [];
    const seen = new Set<string>();
    const add = (group: string, item: CommandItem) => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      let rows = groups.get(group);
      if (!rows) groups.set(group, (rows = []));
      rows.push({ item, index: -1 });
    };
    if (!q && this.recentKey) {
      const byId = new Map(this.items.map((i) => [i.id, i]));
      for (const r of this.recent) add(`\u0000recent`, { ...(byId.get(r.id) ?? r) });
    }
    for (const item of this.items) if (matchesQuery(item, q, this.i18n.locale)) add(item.group ?? "", item);
    if (q) for (const item of this.results) add(item.group ?? "", item);
    // Recent first, then ungrouped items, then the groups in order of appearance.
    const order = [...groups.keys()].sort((a, b) => rank(a) - rank(b));
    this.groups = order.map((key) => {
      const rows = groups.get(key)!;
      for (const row of rows) {
        row.index = flat.length;
        flat.push(row.item);
      }
      return { label: key === "\u0000recent" ? this.t("commandRecent") : key, rows };
    });
    this.flat = flat;
    if (resetActive || this.activeIndex >= flat.length) this.activeIndex = 0;
  }

  private scheduleSearch() {
    clearTimeout(this.timer);
    this.controller?.abort();
    const q = this.query.trim();
    if (!this.search || !q) {
      this.results = [];
      this.loading = false;
      return;
    }
    this.loading = true;
    this.timer = setTimeout(() => this.runSearch(q), Math.max(0, this.debounce));
  }

  private async runSearch(q: string) {
    const controller = (this.controller = new AbortController());
    try {
      const found = await this.search!(q, controller.signal);
      if (controller.signal.aborted) return;
      this.results = Array.isArray(found) ? found : [];
    } catch {
      if (controller.signal.aborted) return;
      this.results = [];
    }
    this.loading = false;
  }

  private get input() {
    return this.renderRoot?.querySelector("input") ?? null;
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("activeIndex") || changed.has("query") || changed.has("results")) {
      revealSoon(this, () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`));
    }
  }

  // --- interaction ----------------------------------------------------------------------------

  private run(index: number) {
    const item = this.flat[index];
    if (!item) return;
    if (!emitDetail<CommandSelectDetail>(this, "select", { item }, true)) return;
    this.remember(item);
    if (item.href) location.assign(item.href);
  }

  private move(to: number) {
    const n = this.flat.length;
    if (!n) return;
    this.activeIndex = (to + n) % n;
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.isComposing) return;
    const n = this.flat.length;
    switch (e.key) {
      case "ArrowDown": this.move(this.activeIndex + 1); break;
      case "ArrowUp": this.move(this.activeIndex - 1); break;
      case "PageDown": this.activeIndex = Math.min(n - 1, this.activeIndex + 8); break;
      case "PageUp": this.activeIndex = Math.max(0, this.activeIndex - 8); break;
      case "Home":
      case "End":
        if (e.shiftKey || !n) return; // Shift+Home/End keep selecting text
        this.activeIndex = e.key === "Home" ? 0 : n - 1;
        break;
      case "Enter": this.run(this.activeIndex); break;
      default: return;
    }
    e.preventDefault();
  }

  private onInput(e: Event) {
    this.query = (e.target as HTMLInputElement).value;
  }

  // --- rendering ------------------------------------------------------------------------------

  /** The label with the first occurrence of every query word marked. */
  private highlight(label: string) {
    const q = this.query.trim().split(/\s+/).filter(Boolean);
    if (!q.length) return label;
    // A word that only a keyword has is not marked.
    const ranges = q.flatMap((w) => matchRanges(label, w, this.i18n.locale) ?? []);
    if (!ranges.length) return label;
    ranges.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const r of ranges) {
      const last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([...r]);
    }
    const out: unknown[] = [];
    let pos = 0;
    for (const [a, b] of merged) {
      out.push(label.slice(pos, a), html`<mark>${label.slice(a, b)}</mark>`);
      pos = b;
    }
    out.push(label.slice(pos));
    return out;
  }

  private renderOption(row: Row) {
    const { item, index } = row;
    const active = index === this.activeIndex;
    return html`<div role="option" part="option" id="${this.key}-opt-${index}" class=${active ? "active" : ""}
        aria-selected=${active ? "true" : "false"}
        @click=${() => this.run(index)} @mousemove=${() => this.activeIndex !== index && (this.activeIndex = index)}>
      ${item.image ? html`<img class="img" part="image" src=${item.image} alt="" loading="lazy" decoding="async">`
        : item.icon ? html`<bk-icon class="icon" name=${item.icon}></bk-icon>` : nothing}
      <span class="text"><span class="label">${this.highlight(item.label)}</span>${item.description ? html`<span class="description" part="description">${item.description}</span>` : nothing}</span>
      <span class="end">
        ${item.shortcut ? html`<bk-kbd size="sm" keys=${item.shortcut}></bk-kbd>` : nothing}
        <bk-icon name=${item.href ? "arrow-forward" : "chevron-right"}></bk-icon>
      </span>
    </div>`;
  }

  render() {
    const listId = `${this.key}-list`;
    const count = this.flat.length;
    const q = this.query.trim();
    const empty = !count;
    const emptyText = this.emptyText || (q ? this.t("commandNoResultsFor", { query: q }) : this.t("commandNoResults"));
    const placeholder = this.placeholder || this.t("commandPlaceholder");
    return html`<div class="search" part="search">
        <bk-icon name="search"></bk-icon>
        <input part="input" type="text" role="combobox" autocomplete="off" spellcheck="false" enterkeyhint="go"
          aria-expanded=${count ? "true" : "false"} aria-controls=${listId} aria-autocomplete="list"
          aria-activedescendant=${count ? `${this.key}-opt-${this.activeIndex}` : nothing}
          aria-label=${placeholder} placeholder=${placeholder}
          .value=${this.query} @input=${this.onInput} @keydown=${this.onKeydown}>
        ${this.loading ? html`<bk-spinner size="sm" label=${this.t("loading")}></bk-spinner>` : nothing}
      </div>
      <div class="list" part="listbox" role="listbox" id=${listId} aria-label=${this.t("commandResults")} aria-busy=${this.loading ? "true" : nothing} ?hidden=${empty}
          @mousedown=${(e: MouseEvent) => e.preventDefault() /* keep focus in the field */}>
        ${this.groups.map((g, gi) => g.label
          ? html`<div role="group" aria-labelledby="${this.key}-g-${gi}">
              <div class="group-label" part="group" id="${this.key}-g-${gi}" role="presentation">${g.label}</div>
              ${g.rows.map((r) => this.renderOption(r))}
            </div>`
          : html`<div role="group">${g.rows.map((r) => this.renderOption(r))}</div>`)}
      </div>
      <div class="empty" part="empty" ?hidden=${!empty || (this.loading && !count)}>
        <slot name="empty">${emptyText}</slot>
      </div>
      <div class="empty" part="empty" ?hidden=${!(empty && this.loading)}>${this.t("loading")}</div>
      <div class="sr-only" role="status">${q && !this.loading ? (count ? this.t("commandResultCount", { count }) : emptyText) : ""}</div>
      <div class="footer" part="footer" aria-hidden="true">
        <slot name="footer">
          <span><bk-kbd size="sm">↑</bk-kbd><bk-kbd size="sm">↓</bk-kbd>${this.t("commandNavigate")}</span>
          <span><bk-kbd size="sm">↵</bk-kbd>${this.t("commandSelect")}</span>
          <slot name="hints"></slot>
        </slot>
      </div>`;
  }
}

/** Sort rank of a group key: recent, then ungrouped, then the rest in order (a stable sort preserves the order). */
function rank(key: string) {
  return key === "\u0000recent" ? 0 : key === "" ? 1 : 2;
}

define("bk-command-menu", BkCommandMenu);

declare global {
  interface HTMLElementTagNameMap { "bk-command-menu": BkCommandMenu; }
}
