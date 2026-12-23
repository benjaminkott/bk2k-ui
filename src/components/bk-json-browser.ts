import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { formatNumber } from "../format.js";
import { emitDetail } from "../internal/events.js";
import { copyTextOf, isContainer, lineage, nodeAt, pathOf, previewOf, readJson, toJson, toJsonHtml, toValue, type JsonNode } from "../internal/json.js";
import { entryOf, isNumberColumn, isWebAddress, readableText, tableColumns } from "../internal/json-text.js";
import { JsonView, ROWS } from "../internal/json-view.js";
import { LateLoad } from "../internal/late.js";
import { lightDom, mutationObserver } from "../internal/server.js";
import { base, srOnly } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-json-browser.js";
import type { CopyFailedDetail } from "../clipboard.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkJson, JsonSelectDetail } from "./bk-json.js";
import type { BkSegmented } from "./bk-segmented.js";
import type { SplitEventDetail } from "./bk-split.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-input-text.js";
import "./bk-json.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-split.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/account-tree.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-up.js";
import "../icons/set/copy.js";
import "../icons/set/filter.js";
import "../icons/set/search.js";
import "../icons/set/unfold-less.js";
import "../icons/set/unfold-more.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-json-browser.js";
import "#bk/i18n/parts/de/components/bk-json-browser.js";
import "#bk/i18n/parts/load/components/bk-json-browser.js";
// end of texts

export type { JsonSelectDetail } from "./bk-json.js";
export type { CopyFailedDetail } from "../clipboard.js";

/** A longer JSON text shows without colours: each coloured part is an element. */
const COLOUR_LIMIT = 100_000;

/** The characters of a string that a cell of the table shows. */
const CELL = 60;

/** The ways to show one value: its plain notation, and a readable form when the value has one. */
type Form = "markdown" | "json" | "table";

/**
 * Browses a JSON document: a tree on one side, the selected value in full on the other side, and a search above. Use it
 * for a large document, for example the answer of a tool or the record of a log. For a short value in a text or in a
 * message, use `bk-json`.
 *
 * ```html
 * <bk-json-browser path="/result/content/0/text">{"result": {"content": [{"type": "text", "text": "…"}]}}</bk-json-browser>
 * ```
 *
 * The content of the element is the JSON text. For data that the app has already, set the `value` property. A text that is
 * not JSON shows as it is.
 *
 * - **Detail**: a string shows its full text with its line breaks. Markdown shows formatted, and JSON in a string shows
 *   as a tree. An array of similar objects shows as a table. A switch shows the plain notation of the value. The trail
 *   above the value goes to each level above it. Two buttons copy the value and its path.
 * - **Search**: it finds keys and values, without a difference between upper and lower case. Enter and Shift+Enter go to
 *   the next and to the previous match. "Show only matches" hides the other rows.
 * - **Address**: `path` is the selected value as a JSON Pointer (RFC 6901). Set it from the address of the page, and
 *   write the `path` of each `select` event into the address: then a link opens the same value.
 * - **Raw**: the switch "Raw" shows the whole document as formatted text.
 * - **Narrow**: below the breakpoint `md` of the element, the tree and the value show one at a time. A value that the
 *   user opens replaces the tree, and "Back" shows the tree.
 *
 * The values are untrusted. The element shows them as text. Formatted Markdown has no HTML of its source, and only a
 * web address (`http`, `https`) becomes a link.
 *
 * The element has the height `--bk-json-browser-height` (default 480px), and its panes scroll. Set `100%` to fill a
 * pane or a dialog with a height.
 *
 * @slot - The JSON text.
 * @csspart base - The frame.
 * @csspart toolbar - The row with the search, the buttons and the switch.
 * @csspart detail - The pane of the selected value.
 * @cssprop --bk-json-browser-height - Height (default --bk-popup-height-lg).
 * @cssprop --bk-json-browser-bg - Background (default --bk-layer-raised-bg).
 * @cssprop --bk-json-browser-border - Colour of the border and of the lines (default --bk-line).
 * @cssprop --bk-json-browser-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-json-browser-padding - Space between the edge and the content (default --bk-space-3).
 * @cssprop --bk-json-* - The tree uses the tokens of `bk-json`, for example --bk-json-key-fg.
 * @fires {CustomEvent<JsonSelectDetail>} select - `CustomEvent<{ path, value }>` when the user selects a value: in the tree, in the trail, in a table or with the search. Cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the text for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the text.
 *
 * @keyboard Enter - In the search field: go to the next match.
 * @keyboard Shift + Enter - In the search field: go to the previous match.
 * @keyboard Escape - In the search field: clear the search.
 * @keyboard Ctrl + C, Meta + C - In the tree: copy the value of the focused row.
 * @a11y The tree has the keys of `bk-json`. The detail is a region with the name "Selected value". A live region announces the number of matches, the current match and "Copied". The panes are focusable with Tab, so the keyboard can scroll them.
 * @tag bk-json-browser
 */
export class BkJsonBrowser extends LitElement {
  static properties = {
    value: { attribute: false },
    path: {},
    depth: { type: Number },
    label: {},
    source: { state: true },
    raw: { state: true },
    plain: { state: true },
    pane: { state: true },
    rowLimit: { state: true },
  };

  /** The data to show, in place of the JSON text in the element. `undefined` (default) reads the text. */
  declare value: unknown;
  /** The path of the selected value as a JSON Pointer: `/result/content/0`. "" is the whole document (default). */
  declare path: string | undefined;
  /** The number of levels that show at first (default 2). */
  declare depth: number;
  /** The name of the tree for screen readers (default "JSON"). */
  declare label: string | undefined;
  /** The text in the element. */
  private declare source: string;
  /** The whole document shows as text. */
  private declare raw: boolean;
  /** The detail shows the plain notation and not the readable form. The choice stays for the next values. */
  private declare plain: boolean;
  /** The pane that a narrow element shows. */
  private declare pane: "list" | "detail";
  /** The number of rows of the table in the detail. */
  private declare rowLimit: number;

  private i18n = new LocalizeController(this);
  private clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  /** The copy button that the user pressed last. */
  private copiedPart: "all" | "value" | "path" = "all";
  private observer = mutationObserver(() => this.readText());
  private view: JsonView | undefined;
  private invalid = "";
  private table = new LateLoad(lateParts, "bk-table");
  private prose = new LateLoad(lateParts, "bk-prose");
  private late: Promise<void> | undefined;
  /** What the detail shows, built once for each value. */
  private shown: { node: JsonNode; form: Form | undefined; columns?: string[]; html?: string } | undefined;

  constructor() {
    super();
    this.depth = 2;
    this.source = "";
    this.raw = false;
    this.plain = false;
    this.pane = "list";
    this.rowLimit = ROWS;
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

  static styles = [base, srOnly, css`
    :host { display: block; min-width: 0; block-size: var(--bk-json-browser-height, var(--bk-popup-height-lg)); }
    .base {
      --_bk-json-browser-line: var(--bk-border-width) solid var(--bk-json-browser-border, var(--bk-line));
      --_bk-json-browser-pad: var(--bk-json-browser-padding, var(--bk-space-3));
      display: flex; flex-direction: column; block-size: 100%; overflow: clip;
      background: var(--bk-json-browser-bg, var(--bk-layer-raised-bg)); border: var(--_bk-json-browser-line);
      border-radius: var(--bk-json-browser-radius, var(--bk-radius-md)); font-family: var(--bk-font); color: var(--bk-text);
    }
    .toolbar {
      flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-2) var(--_bk-json-browser-pad); border-block-end: var(--_bk-json-browser-line);
    }
    .search { flex: 1 1 var(--bk-width-lg); display: flex; align-items: center; gap: var(--bk-space-1); min-inline-size: 0; }
    .search bk-input-text { flex: 1 1 0; min-inline-size: 0; max-inline-size: var(--bk-width-xl); --bk-field-width: 100%; }
    .matches { flex: none; padding-inline: var(--bk-space-1); font-size: var(--bk-text-xs); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .tools { display: flex; align-items: center; gap: var(--bk-space-1); }
    bk-split, .raw { flex: 1 1 auto; min-block-size: 0; }
    bk-split { --bk-split-stack-gap: 0px; }
    .raw, .content { overflow: auto; }
    .raw, .tree { padding: var(--_bk-json-browser-pad); }
    .tree { overflow: auto; padding-inline: var(--bk-space-1); }
    .detail { display: flex; flex-direction: column; overflow: hidden; }
    :is(.raw, .content, .detail):focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .head { flex: none; display: flex; align-items: center; gap: var(--bk-space-1); padding: var(--bk-space-2) var(--_bk-json-browser-pad) 0; }
    /* A long trail wraps: each level keeps its full name. */
    .head bk-breadcrumbs { flex: 1; min-inline-size: 0; }
    .about {
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--bk-space-1) var(--bk-space-2);
      min-block-size: var(--bk-control-sm); padding: 0 var(--_bk-json-browser-pad) var(--bk-space-2); border-block-end: var(--_bk-json-browser-line);
      font-size: var(--bk-text-xs); color: var(--bk-text-muted);
    }
    .content { flex: 1 1 auto; min-block-size: 0; padding: var(--_bk-json-browser-pad); }
    .text { font-family: var(--bk-font-mono); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body); white-space: pre-wrap; overflow-wrap: anywhere; }
    .text a { color: var(--bk-accent-text); }
    .text a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .open {
      min-inline-size: var(--bk-target-min); min-block-size: var(--bk-target-min); margin: 0; padding: 0; border: 0; background: none; font: inherit;
      color: var(--bk-accent-text); text-align: end; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer;
    }
    .open:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .more { margin-block-start: var(--bk-space-2); }
    bk-table:not(:defined), bk-prose:not(:defined) { display: none; }
    pre { margin: 0; padding: var(--bk-space-3); overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font: var(--bk-text-sm) / var(--bk-line-height-body) var(--bk-font-mono); }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues<BkJsonBrowser>) {
    const fresh = changed.has("value") || changed.has("source" as keyof BkJsonBrowser);
    if (fresh) {
      const root = readJson(this.value, this.source);
      this.view = typeof root === "string" ? undefined : new JsonView(root);
      this.view?.openLevels(this.depth);
      this.invalid = typeof root === "string" ? root : "";
    } else if (changed.has("depth")) this.view?.openLevels(this.depth);
    const view = this.view;
    if (!view) return;
    if (fresh || changed.has("path")) {
      // A path that the document does not have shows the whole document.
      const node = nodeAt(view.root, this.path ?? "") ?? view.root;
      if (node !== view.selected) {
        view.selected = node;
        view.reveal(node);
        this.rowLimit = ROWS;
        // The app opens a value: a narrow element shows it.
        if (!this.chosen && node !== view.root) this.pane = "detail";
        this.reveal = node;
      }
    }
    this.chosen = false;
    this.prepare(view.selected ?? view.root);
  }

  /** The user selected the value, not the app. */
  private chosen = false;
  /** The row that the tree scrolls into view after the update. */
  private reveal: JsonNode | undefined;

  protected updated() {
    const tree = this.tree;
    tree?.requestUpdate();
    if (this.reveal && tree) tree.show(this.reveal);
    this.reveal = undefined;
  }

  private get tree() {
    return this.renderRoot?.querySelector<BkJson>(".tree > bk-json") ?? null;
  }

  /** Finds the readable form of a value, and loads the element that shows it. */
  private prepare(node: JsonNode) {
    if (this.shown?.node !== node) {
      const text = readableText(node);
      const columns = tableColumns(node);
      this.shown = { node, columns, html: text?.html, form: text?.json ? "json" : columns ? "table" : text ? "markdown" : undefined };
    }
    const { form } = this.shown;
    if (this.plain || isServer) return;
    const load = form === "markdown" ? this.prose : form === "table" ? this.table : undefined;
    if (load) this.late = load.start();
  }

  /** The user selects a value. Returns false when the app cancels it. */
  private choose(node: JsonNode): boolean {
    const path = pathOf(node);
    if (!emitDetail<JsonSelectDetail>(this, "select", { path, value: toValue(node) }, true)) return false;
    if (this.view && this.view.selected !== node) {
      this.view.selected = node;
      this.rowLimit = ROWS;
    }
    this.chosen = true;
    this.path = path;
    this.requestUpdate();
    return true;
  }

  private onTreeSelect = (e: CustomEvent<JsonSelectDetail>) => {
    e.stopPropagation();
    e.preventDefault();
    const node = this.view && nodeAt(this.view.root, e.detail.path);
    // In a narrow element a branch opens in the tree. Its values open the detail.
    if (node && this.choose(node) && !node.children.length) this.pane = "detail";
  };

  /** Goes to a value from the detail: the tree follows. */
  private go(node: JsonNode) {
    if (!this.choose(node)) return;
    this.view?.reveal(node);
    this.reveal = node;
  }

  private onSearch = (e: Event) => {
    this.view?.search((e.target as BkInputText).value);
    this.requestUpdate();
  };

  private onSearchKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    this.step(e.shiftKey ? -1 : 1);
  };

  private step(by: 1 | -1) {
    const node = this.view?.step(by);
    if (node) this.go(node);
    this.requestUpdate();
  }

  private async copyPart(part: "all" | "value" | "path", text: string) {
    this.copiedPart = part;
    if (await this.clip.copy(text)) announce(this.i18n.t("copied"), { source: this });
  }

  private copyButton(part: "all" | "value" | "path", icon: "copy" | "account-tree", label: string, text: () => string) {
    const copied = this.clip.copied && this.copiedPart === part;
    return html`<bk-button size="sm" variant="ghost" icon=${copied ? "check" : icon} label=${copied ? this.i18n.t("copied") : label} @click=${() => this.copyPart(part, text())}></bk-button>`;
  }

  private renderToolbar(view: JsonView) {
    const t = (key: Parameters<LocalizeController["t"]>[0], params?: Record<string, string | number>) => this.i18n.t(key, params);
    const n = (value: number) => formatNumber(value, { locale: this.i18n.locale });
    const count = view.matches.length;
    const status = !view.query ? "" : view.current >= 0 ? t("jsonMatchOf", { index: n(view.current + 1), count: n(count) }) : t("jsonMatches", { n: count, count: n(count) });
    const button = (icon: "chevron-up" | "chevron-down" | "unfold-more" | "unfold-less", label: string, disabled: boolean, click: () => void) =>
      html`<bk-button size="sm" variant="ghost" icon=${icon} label=${label} ?disabled=${disabled} @click=${click}></bk-button>`;
    const all = (open: boolean) => () => {
      view.openLevels(open ? undefined : 1);
      this.requestUpdate();
    };
    return html`<div class="toolbar" part="toolbar">
      <div class="search">
        <bk-input-text type="search" size="sm" aria-label=${t("jsonSearch")} placeholder=${t("jsonSearch")} autocomplete="off" ?disabled=${this.raw}
          @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
        <span class="matches" role="status" ?hidden=${!status}>${status}</span>
        ${button("chevron-up", t("jsonPreviousMatch"), this.raw || !count, () => this.step(-1))}
        ${button("chevron-down", t("jsonNextMatch"), this.raw || !count, () => this.step(1))}
        <bk-button size="sm" variant="ghost" icon="filter" label=${t("jsonOnlyMatches")} .pressed=${view.onlyMatches} ?disabled=${this.raw}
          @click=${() => { view.onlyMatches = !view.onlyMatches; this.requestUpdate(); }}></bk-button>
      </div>
      <div class="tools">
        ${button("unfold-more", t("jsonExpandAll"), this.raw, all(true))}
        ${button("unfold-less", t("jsonCollapseAll"), this.raw, all(false))}
        ${this.copyButton("all", "copy", t("jsonCopyAll"), () => toJson(view.root))}
        <bk-segmented size="sm" aria-label=${t("jsonView")} .value=${this.raw ? "raw" : "tree"} @change=${(e: Event) => { e.stopPropagation(); this.raw = (e.target as BkSegmented).value === "raw"; }}>
          <bk-segmented-item value="tree">${t("jsonViewTree")}</bk-segmented-item>
          <bk-segmented-item value="raw">${t("jsonViewRaw")}</bk-segmented-item>
        </bk-segmented>
      </div>
    </div>`;
  }

  private about(node: JsonNode) {
    const container = isContainer(node);
    if (!container && node.type !== "string") return node.type;
    const n = container ? node.children.length : node.text.length;
    return this.i18n.t(!container ? "jsonCharacters" : node.type === "object" ? "jsonEntries" : "jsonItems", { n, count: formatNumber(n, { locale: this.i18n.locale }) });
  }

  private renderDetail(view: JsonView) {
    const node = view.selected ?? view.root;
    const form = this.shown?.form;
    const plainLabel = this.i18n.t(node.type === "string" ? "jsonViewText" : "jsonViewRaw");
    const formLabel = this.i18n.t(form === "table" ? "jsonViewTable" : form === "json" ? "jsonViewTree" : "jsonViewFormatted");
    const trail = lineage(node);
    return html`<div class="detail" part="detail">
      <div class="head">
        <bk-breadcrumbs>${trail.map((n, i) => {
          const name = n.parent ? String(n.key) : this.label || "JSON";
          return i === trail.length - 1 ? html`<span>${name}</span>` : html`<button type="button" @click=${() => this.go(n)}>${name}</button>`;
        })}</bk-breadcrumbs>
        ${this.copyButton("value", "copy", this.i18n.t("jsonCopyValue"), () => copyTextOf(node))}
        ${this.copyButton("path", "account-tree", this.i18n.t("jsonCopyPath"), () => pathOf(node))}
      </div>
      <div class="about">
        <span>${this.about(node)}</span>
        ${form
          ? html`<bk-segmented size="sm" aria-label=${this.i18n.t("jsonValueView")} .value=${this.plain ? "plain" : "form"}
              @change=${(e: Event) => { e.stopPropagation(); this.plain = (e.target as BkSegmented).value === "plain"; }}>
              <bk-segmented-item value="form">${formLabel}</bk-segmented-item>
              <bk-segmented-item value="plain">${plainLabel}</bk-segmented-item>
            </bk-segmented>`
          : nothing}
      </div>
      <div class="content" tabindex="0" role="region" aria-label=${this.i18n.t("jsonSelected")}>${this.renderValue(node, this.plain ? undefined : form)}</div>
    </div>`;
  }

  private renderValue(node: JsonNode, form: Form | undefined) {
    if (form === "json") return html`<bk-json variant="plain" .textContent=${node.text} @select=${(e: Event) => e.stopPropagation()}></bk-json>`;
    if (form === "markdown") return html`<bk-prose .html=${this.shown?.html ?? ""}></bk-prose>`;
    if (form === "table") return this.renderTable(node, this.shown?.columns ?? []);
    if (isContainer(node)) return this.renderCode(node);
    const web = node.type === "string" && isWebAddress(node.text);
    return html`<div class="text">${web ? html`<a href=${node.text} target="_blank" rel="noopener noreferrer nofollow">${node.text}</a>` : node.text}</div>`;
  }

  private renderCode(node: JsonNode) {
    const text = toJson(node);
    return text.length > COLOUR_LIMIT
      ? html`<bk-code variant="plain" wrap verbatim .textContent=${text}></bk-code>`
      : html`<bk-code variant="plain" wrap .html=${toJsonHtml(node)}></bk-code>`;
  }

  private renderTable(node: JsonNode, columns: string[]) {
    const rows = node.children.slice(0, this.rowLimit);
    const more = node.children.length - rows.length;
    const cell = (value: JsonNode | undefined) => (!value ? "" : value.type === "string" && value.text.length <= CELL && !value.text.includes("\n") ? value.text : previewOf(value, CELL));
    const numbers = new Set(columns.filter((key) => isNumberColumn(node, key)));
    return html`<bk-table><table>
        <thead><tr><th scope="col" data-type="number">#</th>${columns.map((key) => html`<th scope="col" data-type=${numbers.has(key) ? "number" : nothing}>${key}</th>`)}</tr></thead>
        <tbody>${rows.map((row) => html`<tr>
          <td data-type="number"><button type="button" class="open" @click=${() => this.go(row)}>${row.key}</button></td>
          ${columns.map((key) => html`<td data-overflow="nowrap" data-type=${numbers.has(key) ? "number" : nothing}>${cell(entryOf(row, key))}</td>`)}
        </tr>`)}</tbody>
      </table></bk-table>
      ${more > 0 ? html`<bk-button class="more" size="sm" @click=${() => { this.rowLimit += ROWS; }}>${this.i18n.t("jsonShowMore", { count: Math.min(more, ROWS) })}</bk-button>` : nothing}`;
  }

  private onSplit = (e: CustomEvent<SplitEventDetail>) => {
    e.stopPropagation();
    if (e.detail.show) this.pane = e.detail.show;
  };

  render() {
    const view = this.view;
    if (!view) {
      // The server has no content to read: the slot shows the text until the script runs.
      if (isServer && this.value === undefined) return html`<div class="base" part="base"><pre><slot></slot></pre></div>`;
      return html`<div class="base" part="base"><div class="raw" tabindex="0" role="group" aria-label=${this.label || "JSON"}>${this.invalid
        ? html`<bk-code variant="plain" verbatim wrap copyable language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>`
        : nothing}</div></div>`;
    }
    return html`<div class="base" part="base">
      ${this.renderToolbar(view)}
      ${this.raw
        ? html`<div class="raw" tabindex="0" role="group" aria-label=${this.label || "JSON"}>${this.renderCode(view.root)}</div>`
        : html`<bk-split sizes="42 58" stack-below="md" .show=${this.pane} @change=${this.onSplit} @resize=${(e: Event) => e.stopPropagation()}>
            <div class="tree" data-min="lg"><bk-json variant="plain" .view=${view} .label=${this.label} @select=${this.onTreeSelect}></bk-json></div>
            ${this.renderDetail(view)}
          </bk-split>`}
    </div>`;
  }
}

define("bk-json-browser", BkJsonBrowser);

declare global {
  interface HTMLElementTagNameMap { "bk-json-browser": BkJsonBrowser; }
}
