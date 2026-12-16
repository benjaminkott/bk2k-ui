import { LitElement, css, html, isServer, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { formatNumber } from "../format.js";
import { emitDetail } from "../internal/events.js";
import { copyTextOf, isContainer, nodeAt, pathOf, previewOf, readJson, toJson, toValue, type JsonNode } from "../internal/json.js";
import { JsonView, ROWS } from "../internal/json-view.js";
import { nestedJson, readableText } from "../internal/json-text.js";
import { LateLoad } from "../internal/late.js";
import { revealInside } from "../internal/scroll.js";
import { lightDom, mutationObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-json.js";
import type { CopyFailedDetail } from "../clipboard.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import type { BkTree, TreeSelectDetail } from "./bk-tree.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/account-tree.js";
import "../icons/set/check.js";
import "../icons/set/code.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-json.js";
import "#bk/i18n/parts/de/components/bk-json.js";
import "#bk/i18n/parts/load/components/bk-json.js";
// end of texts

export type { CopyFailedDetail } from "../clipboard.js";

/** Detail of the `select` event of `bk-json` and `bk-json-browser`. */
export interface JsonSelectDetail {
  /** The path of the value as a JSON Pointer (RFC 6901): `/result/content/0`. */
  path: string;
  /** The value as data, as `JSON.parse` returns it. */
  value: unknown;
}

/** What a row of the tree shows: a value, the full text of a string, or "Show more" for the node that contains the rows. */
interface Row {
  kind: "value" | "text" | "more";
  node: JsonNode;
}
type RowItem = BkTreeItem & { row?: Row };

/** A string with more characters, or with a line break, opens to its full text. */
const LONG = 80;
/** The characters before a match that a preview shows. */
const LEAD = 24;

/**
 * JSON as a tree: each object and each array opens and closes, and each value has the colour of its type.
 *
 * ```html
 * <bk-json copyable>{"id": 7, "tags": ["open", "urgent"]}</bk-json>
 * ```
 *
 * The content of the element is the JSON text. The element shows the notation of the source: `1.0` stays `1.0`, and a
 * large integer keeps all its digits. For data that the app has already, set the `value` property. A text that is not
 * JSON shows as it is, with a note.
 *
 * - **Levels**: `depth` is the number of levels that show at first (default 2). `expandAll()` and `collapseAll()` open
 *   and close the levels. A large document opens at most 1000 rows at once, and a long array shows 100 items and a row
 *   "Show 100 more".
 * - **Long texts**: a string with line breaks or with more than 80 characters opens to its full text. Markdown shows
 *   formatted, and JSON in a string shows as a tree of its own. The button "Show as text" of the selected row shows the
 *   plain text.
 * - **Selection**: a click or Space selects a value and fires `select` with its path. `path` selects a value and opens
 *   the levels above it. The selected row has buttons that copy its value and its path. Ctrl+C copies the value.
 * - **Copy**: `copyable` adds a button that copies the whole JSON text, formatted.
 *
 * The values are untrusted. The element shows them as text. Formatted Markdown has no HTML of its source, and only a
 * web address (`http`, `https`) becomes a link.
 *
 * `variant="block"` (default) is on the sunken layer, as `bk-code`. `variant="plain"` has no background, no border and
 * no padding. For a large document, use `bk-json-browser`: it adds a search and shows the selected value in full.
 *
 * @slot - The JSON text.
 * @csspart base - The block.
 * @csspart copy - The button that copies the whole JSON text.
 * @csspart tree - The `bk-tree`.
 * @csspart key - The key of an object or the index of an array.
 * @csspart value - The value in one line.
 * @csspart text - The full text of an open string.
 * @cssprop --bk-json-bg - Background of `block` (default --bk-code-bg, else --bk-layer-sunken-bg).
 * @cssprop --bk-json-border - Border colour of `block` (default --bk-code-border, else --bk-line).
 * @cssprop --bk-json-radius - Corner radius of `block` (default --bk-code-radius, else --bk-radius-md).
 * @cssprop --bk-json-padding - Space between the edge of `block` and the rows (default --bk-space-1).
 * @cssprop --bk-json-max-height - Maximum height before the tree scrolls (default none).
 * @cssprop --bk-json-row-height - Height of a row (default --bk-target-min).
 * @cssprop --bk-json-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-json-key-fg - Colour of the keys (default --bk-text).
 * @cssprop --bk-json-index-fg - Colour of the indexes of an array (default --bk-text-muted).
 * @cssprop --bk-json-string-fg - Colour of strings (default --bk-code-token-string, else --bk-success-text).
 * @cssprop --bk-json-number-fg - Colour of numbers (default --bk-code-token-number, else --bk-warning-text).
 * @cssprop --bk-json-literal-fg - Colour of `true`, `false` and `null` (default --bk-code-token-keyword, else --bk-accent-text).
 * @cssprop --bk-json-muted-fg - Colour of the previews of objects and arrays and of the counts (default --bk-text-muted).
 * @cssprop --bk-json-mark-bg - Background of a match of the search (default --bk-accent-soft).
 * @cssprop --bk-json-mark-fg - Colour of a match of the search (default --bk-accent-text).
 * @fires {CustomEvent<JsonSelectDetail>} select - `CustomEvent<{ path, value }>` when the user selects a value. Cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the text for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the text.
 *
 * @keyboard ↑, ↓ - Move between the visible rows.
 * @keyboard → - Open a closed value, then move to its first row.
 * @keyboard ← - Close an open value, else move to the value that contains it.
 * @keyboard Home, End - Move to the first or the last row.
 * @keyboard * - Open all values beside the focused one.
 * @keyboard Any letter - Move to the next key that starts with it.
 * @keyboard Enter - Select the value and open or close it.
 * @keyboard Space - Select the value.
 * @keyboard Ctrl + C, Meta + C - Copy the value of the focused row.
 * @a11y A tree view (see `bk-tree`) with the name of `label`. The name of a row is its key, its value and its count. A live region announces "Copied".
 * @tag bk-json
 */
export class BkJson extends LitElement {
  static properties = {
    value: { attribute: false },
    variant: { reflect: true, useDefault: true },
    depth: { type: Number },
    path: {},
    copyable: { type: Boolean, reflect: true },
    label: {},
    view: { attribute: false },
    source: { state: true },
  };

  /** The data to show, in place of the JSON text in the element. `undefined` (default) reads the text. */
  declare value: unknown;
  /** `block` (default): on the sunken layer. `plain`: no background, no border, no padding. */
  declare variant: "block" | "plain";
  /** The number of levels that show at first (default 2). 1 shows only the first level. */
  declare depth: number;
  /** The path of the selected value as a JSON Pointer: `/result/content/0`. */
  declare path: string | undefined;
  /** Shows a button that copies the whole JSON text. */
  declare copyable: boolean;
  /** The name of the tree for screen readers (default "JSON"). */
  declare label: string | undefined;
  /**
   * The state of the tree that `bk-json-browser` controls: strings do not open, and the rows have no buttons.
   * @internal
   */
  declare view: JsonView | undefined;
  /** The text in the element. */
  private declare source: string;

  private i18n = new LocalizeController(this);
  private clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  /** The copy buttons of the selected row, and the one that the user pressed last. */
  private rowClip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  /** The texts that show plain and not in their readable form. */
  private plain = new Set<JsonNode>();
  private prose = new LateLoad(lateParts, "bk-prose");
  private late: Promise<void> | undefined;
  private rowPart: "value" | "path" = "value";
  private observer = mutationObserver(() => this.readText());
  /** The state of the tree. Undefined: the text is not JSON. */
  private state: JsonView | undefined;
  /** The text that shows when it is not JSON. */
  private invalid = "";
  /** The row that the next update scrolls into view. */
  private target: JsonNode | undefined;

  constructor() {
    super();
    this.variant = "block";
    this.depth = 2;
    this.copyable = false;
    this.source = "";
    this.addEventListener("copy", this.onCopy);
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.readText();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.late;
    return result;
  }

  private readText() {
    this.source = (lightDom(this)?.textContent ?? "").trim();
  }

  static styles = [base, css`
    :host { display: block; min-width: 0; }
    .base {
      display: flex; align-items: flex-start; gap: var(--bk-space-1);
      font-family: var(--bk-font-mono); font-size: var(--bk-json-font-size, var(--bk-text-sm));
    }
    :host(:is([variant="block"], :not([variant]))) .base {
      padding: var(--bk-json-padding, var(--bk-space-1));
      background: var(--bk-json-bg, var(--bk-code-bg, var(--bk-layer-sunken-bg)));
      border: var(--bk-border-width) solid var(--bk-json-border, var(--bk-code-border, var(--bk-line)));
      border-radius: var(--bk-json-radius, var(--bk-code-radius, var(--bk-radius-md)));
    }
    .scroll { flex: 1; min-inline-size: 0; overflow: auto; max-block-size: var(--bk-json-max-height, none); }
    .copy { flex: none; }
    /* Long keys in deep levels make the tree wider than the block: the block scrolls, and no key is cut. */
    bk-tree {
      min-inline-size: min-content; --bk-tree-item-height: var(--bk-json-row-height, var(--bk-target-min));
      --bk-tree-item-font-family: var(--bk-font-mono); --bk-tree-item-font-size: var(--bk-json-font-size, var(--bk-text-sm));
      --bk-tree-item-selected-font-weight: var(--bk-weight-regular);
    }
    bk-tree-item::part(label) { display: none; }
    .line { flex: 1; display: flex; align-items: baseline; gap: var(--bk-space-2); min-inline-size: 0; white-space: pre; }
    .key { flex: none; color: var(--bk-json-key-fg, var(--bk-text)); }
    .key.index { color: var(--bk-json-index-fg, var(--bk-text-muted)); }
    /* The size 0 with a minimum: the text of a value does not widen the tree. */
    .value { flex: 1; inline-size: 0; min-inline-size: 4ch; overflow: hidden; text-overflow: ellipsis; }
    .value.open { min-inline-size: 0; }
    .string { color: var(--bk-json-string-fg, var(--bk-code-token-string, var(--bk-success-text))); }
    .number { color: var(--bk-json-number-fg, var(--bk-code-token-number, var(--bk-warning-text))); }
    .boolean, .null { color: var(--bk-json-literal-fg, var(--bk-code-token-keyword, var(--bk-accent-text))); }
    .object, .array { color: var(--bk-json-muted-fg, var(--bk-text-muted)); }
    .count { flex: none; color: var(--bk-json-muted-fg, var(--bk-text-muted)); font-family: var(--bk-font); font-size: var(--bk-text-xs); }
    /* The colours of a selected row can be a strong fill: its text has the colour of the row. */
    bk-tree-item[selected] > .line :is(.key, .value, .count) { color: inherit; }
    .text {
      flex: 1; inline-size: 0; min-inline-size: var(--bk-measure-min); white-space: pre-wrap; overflow-wrap: anywhere; line-height: var(--bk-line-height-body);
      color: var(--bk-json-string-fg, var(--bk-code-token-string, var(--bk-success-text))); user-select: text; cursor: auto;
    }
    /* A readable form: the text of a page, or a tree of its own. */
    .text.readable { font-family: var(--bk-font); color: var(--bk-text); white-space: normal; padding-block: var(--bk-space-1); }
    /* The first column of the inner tree starts below the key of the text. */
    .text > bk-json { margin-inline-start: calc(-1 * (var(--bk-icon-sm) + var(--bk-row-pad-inline))); }
    bk-prose:not(:defined) { display: none; }
    /* The user reads and selects in the text: its row does not react to the pointer. */
    .full { --bk-tree-item-hover-bg: transparent; --bk-tree-item-pressed-bg: transparent; }
    /* The buttons are higher than a row: they use the space of the padding, so a selected row keeps its height. */
    .actions { display: flex; gap: var(--bk-space-0); margin-block: calc(-1 * var(--bk-space-1)); }
    mark { background: var(--bk-json-mark-bg, var(--bk-accent-soft)); color: var(--bk-json-mark-fg, var(--bk-accent-text)); border-radius: var(--bk-radius-xs); }
    .current mark { outline: var(--bk-border-width) solid currentColor; }
    pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
    @media (forced-colors: active) {
      .base { border-color: CanvasText; }
      mark { background: Mark; color: MarkText; forced-color-adjust: none; }
    }
  `];

  protected willUpdate(changed: PropertyValues<BkJson>) {
    const own = !this.view;
    if (changed.has("view") && this.view) this.state = this.view;
    if (own && (changed.has("value") || changed.has("source" as keyof BkJson) || changed.has("view"))) this.read();
    if (own && changed.has("depth") && !changed.has("value") && !changed.has("source" as keyof BkJson)) this.state?.openLevels(this.depth);
    if (own && this.state && (changed.has("path") || !this.state.selected)) {
      const node = this.path === undefined ? undefined : nodeAt(this.state.root, this.path);
      if (node !== this.state.selected) {
        this.state.selected = node;
        if (node) this.show(node);
      }
    }
  }

  /** Reads the data or the text into a new state. */
  private read() {
    const root = readJson(this.value, this.source);
    this.state = typeof root === "string" ? undefined : new JsonView(root);
    this.state?.openLevels(this.depth);
    this.invalid = typeof root === "string" ? root : "";
  }

  protected updated() {
    const node = this.target;
    if (!node) return;
    this.target = undefined;
    const item = [...this.renderRoot.querySelectorAll<RowItem>("bk-tree-item")].find((i) => i.row?.kind === "value" && i.row.node === node)?.querySelector(".line");
    // The items render their rows in their own update.
    if (item) requestAnimationFrame(() => revealInside(item, this.view ? (this.getRootNode() as ShadowRoot).host : this));
  }

  /** Opens the levels above a node and scrolls its row into view.
   * @internal
   */
  show(node: JsonNode) {
    this.state?.reveal(node);
    this.target = node;
    this.requestUpdate();
  }

  /** Opens all levels, at most 1000 rows at once. */
  expandAll() {
    this.state?.openLevels();
    this.requestUpdate();
  }

  /** Closes all levels. */
  collapseAll() {
    this.state?.openLevels(1);
    this.requestUpdate();
  }

  /** Copies the whole JSON text, formatted, and announces it. */
  async copy() {
    await this.clip.copy(this.state ? toJson(this.state.root) : this.invalid);
    if (this.clip.copied) announce(this.i18n.t("copied"), { source: this });
  }

  focus(options?: FocusOptions) {
    this.renderRoot.querySelector<BkTree>("bk-tree")?.focus(options);
  }

  private async copyPart(e: Event, part: "value" | "path", text: string) {
    // The row would select and open the value.
    e.stopPropagation();
    this.rowPart = part;
    if (await this.rowClip.copy(text)) announce(this.i18n.t("copied"), { source: this });
  }

  /** Ctrl+C on a row. A text that the user selected copies as on every page. */
  private onCopy = (e: ClipboardEvent) => {
    const row = e.composedPath().find((el): el is RowItem => el instanceof Element && el.localName === "bk-tree-item")?.row;
    // An inner tree has copied its own row.
    if (e.defaultPrevented || !row || row.kind === "more" || String(getSelection() ?? "")) return;
    e.clipboardData?.setData("text/plain", copyTextOf(row.node));
    e.preventDefault();
    announce(this.i18n.t("copied"), { source: this });
  };

  private onSelect = (e: CustomEvent<TreeSelectDetail>) => {
    // The element selects from its own state, and fires its own event.
    e.stopPropagation();
    e.preventDefault();
    const { row } = e.detail.item as RowItem;
    if (row?.kind === "more") {
      this.state?.showMore(row.node);
      this.requestUpdate();
    }
    if (row?.kind !== "value" || !this.state) return;
    const { node } = row;
    if (!emitDetail<JsonSelectDetail>(this, "select", { path: pathOf(node), value: toValue(node) }, true)) return;
    this.state.selected = node;
    if (!this.view) this.path = pathOf(node);
    this.requestUpdate();
  };

  private onToggle = (e: ToggleEvent) => {
    const row = (e.target as RowItem).row;
    if (!row) return;
    this.state?.toggle(row.node, e.newState === "open");
    this.requestUpdate();
  };

  /** The text with the matches of the search marked. */
  private marked(text: string) {
    const query = this.state?.query;
    if (!query) return text;
    const lower = text.toLowerCase();
    // A letter whose lower case has another length moves the indexes: then the text has no marks.
    if (lower.length !== text.length) return text;
    const out: unknown[] = [];
    let from = 0;
    for (let at = lower.indexOf(query); at >= 0; at = lower.indexOf(query, from)) {
      out.push(text.slice(from, at), html`<mark>${text.slice(at, at + query.length)}</mark>`);
      from = at + query.length;
    }
    return out.length ? [...out, text.slice(from)] : text;
  }

  /** The value in one line. A match that is far into a long string shows with the text around it. */
  private preview(node: JsonNode) {
    if (isContainer(node)) return previewOf(node);
    const query = this.state?.query;
    const at = query ? node.text.toLowerCase().indexOf(query) : -1;
    if (at <= LONG || node.type !== "string") return this.marked(previewOf(node));
    return this.marked(`"…${previewOf({ ...node, text: node.text.slice(at - LEAD, at + 2 * LONG) }).slice(1)}`);
  }

  private renderNode(node: JsonNode, view: JsonView): TemplateResult {
    const container = isContainer(node);
    const long = !this.view && node.type === "string" && (node.text.length > LONG || node.text.includes("\n") || !!nestedJson(node.text));
    const branch = container ? node.children.length > 0 && node !== view.root : long;
    const open = branch && view.open.has(node);
    const selected = view.selected === node;
    const index = typeof node.key === "number";
    const size = node.children.length;
    const count = container ? this.i18n.t(node.type === "object" ? "jsonEntries" : "jsonItems", { n: size, count: formatNumber(size, { locale: this.i18n.locale }) }) : "";
    const key = String(node.key ?? "");
    return html`<bk-tree-item label=${key} .row=${{ kind: "value", node } satisfies Row} .hasChildren=${branch} .expanded=${open} .selected=${selected} @toggle=${this.onToggle}>
      <span slot="start" class="line ${view.match === node ? "current" : ""}">
        ${node.key === undefined ? nothing : html`<span class="key ${index ? "index" : ""}" part="key">${index ? key : this.marked(key)}:</span>`}
        <span class="value ${node.type} ${open && container ? "open" : ""}" part="value">${open && container ? nothing : this.preview(node)}</span>
        ${container ? html`<span class="count">${count}</span>` : nothing}
      </span>
      ${selected && !this.view
        ? html`<span slot="end" class="actions">${open && long && readableText(node) ? this.renderPlain(node) : nothing}${this.renderCopyPart("value", "copy", copyTextOf(node))}${this.renderCopyPart("path", "account-tree", pathOf(node))}</span>`
        : nothing}
      ${!open ? nothing : container
        ? this.renderRows(view, node)
        : html`<bk-tree-item label=${key} class="full" .row=${{ kind: "text", node } satisfies Row}>${this.renderText(node)}</bk-tree-item>`}
    </bk-tree-item>`;
  }

  private renderCopyPart(part: "value" | "path", icon: "copy" | "account-tree", text: string) {
    const copied = this.rowClip.copied && this.rowPart === part;
    return html`<bk-button size="sm" variant="ghost" icon=${copied ? "check" : icon} label=${this.i18n.t(copied ? "copied" : part === "value" ? "jsonCopyValue" : "jsonCopyPath")}
      @click=${(e: Event) => this.copyPart(e, part, text)}></bk-button>`;
  }

  private renderPlain(node: JsonNode) {
    const plain = this.plain.has(node);
    return html`<bk-button size="sm" variant="ghost" icon="code" label=${this.i18n.t("jsonShowText")} .pressed=${plain} @click=${(e: Event) => {
      e.stopPropagation();
      if (plain) this.plain.delete(node);
      else this.plain.add(node);
      this.requestUpdate();
    }}></bk-button>`;
  }

  /** The full text of a string. A click in it (a link, a selection, the inner tree) does not reach the row. */
  private renderText(node: JsonNode) {
    const form = this.plain.has(node) ? undefined : readableText(node);
    if (form?.html !== undefined) this.late = this.prose.start();
    const stop = (e: Event) => e.stopPropagation();
    return html`<div slot="start" class="text ${form ? "readable" : ""}" part="text" @click=${stop}>${form?.json
      ? html`<bk-json variant="plain" .textContent=${node.text} @select=${stop}></bk-json>`
      : form ? html`<bk-prose .html=${form.html ?? ""}></bk-prose>` : node.text}</div>`;
  }

  private renderRows(view: JsonView, parent?: JsonNode): unknown {
    const { nodes, more } = view.rows(parent);
    const label = more ? this.i18n.t("jsonShowMore", { count: Math.min(more, ROWS) }) : "";
    return html`${repeat(nodes, (n) => n, (n) => this.renderNode(n, view))}${more
      ? html`<bk-tree-item class="more" label=${label} .row=${{ kind: "more", node: parent ?? view.root } satisfies Row}><span slot="start">${label}</span></bk-tree-item>`
      : nothing}`;
  }

  render() {
    const view = this.state;
    if (!view) {
      // The server has no content to read: the slot shows the text until the script runs.
      if (isServer && this.value === undefined) return html`<div class="base" part="base"><pre><slot></slot></pre></div>`;
      if (!this.invalid) return nothing;
      return html`<bk-code part="base" variant=${this.variant} verbatim wrap ?copyable=${this.copyable} language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>`;
    }
    const { copied, failed } = this.clip;
    return html`<div class="base" part="base">
      <div class="scroll"><bk-tree part="tree" aria-label=${this.label || "JSON"} translate="no" dir="ltr" @select=${this.onSelect}>${this.renderRows(view)}</bk-tree></div>
      ${this.copyable
        ? html`<bk-button class="copy" part="copy" size="sm" variant="ghost" tone=${failed ? "danger" : "neutral"} icon=${failed ? "error" : copied ? "check" : "copy"}
            label=${this.i18n.t(failed ? "copyFailed" : copied ? "copied" : "copy")} @click=${() => this.copy()}></bk-button>`
        : nothing}
    </div>`;
  }
}

define("bk-json", BkJson);

declare global {
  interface HTMLElementTagNameMap { "bk-json": BkJson; }
}
