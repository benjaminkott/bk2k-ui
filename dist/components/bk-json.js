import { LitElement, css, html, isServer, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { formatNumber } from "../format.js";
import { emitDetail } from "../internal/events.js";
import { copyTextOf, isContainer, nodeAt, pathOf, previewOf, readJson, toJson, toValue } from "../internal/json.js";
import { JsonView, ROWS } from "../internal/json-view.js";
import { nestedJson, readableText } from "../internal/json-text.js";
import { LateLoad } from "../internal/late.js";
import { revealInside } from "../internal/scroll.js";
import { lightDom, mutationObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-json.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "../icons/set/account-tree.js";
import "../icons/set/check.js";
import "../icons/set/code.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-json.js";
import "#bk/i18n/parts/de/components/bk-json.js";
import "#bk/i18n/parts/load/components/bk-json.js";
const LONG = 80;
const LEAD = 24;
class BkJson extends LitElement {
  static properties = {
    value: { attribute: false },
    variant: { reflect: true, useDefault: true },
    depth: { type: Number },
    path: {},
    copyable: { type: Boolean, reflect: true },
    label: {},
    view: { attribute: false },
    source: { state: true }
  };
  i18n = new LocalizeController(this);
  clip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  /** The copy buttons of the selected row, and the one that the user pressed last. */
  rowClip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  /** The texts that show plain and not in their readable form. */
  plain = /* @__PURE__ */ new Set();
  prose = new LateLoad(lateParts, "bk-prose");
  late;
  rowPart = "value";
  observer = mutationObserver(() => this.readText());
  /** The state of the tree. Undefined: the text is not JSON. */
  state;
  /** The text that shows when it is not JSON. */
  invalid = "";
  /** The row that the next update scrolls into view. */
  target;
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
  async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.late;
    return result;
  }
  readText() {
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
  willUpdate(changed) {
    const own = !this.view;
    if (changed.has("view") && this.view)
      this.state = this.view;
    if (own && (changed.has("value") || changed.has("source") || changed.has("view")))
      this.read();
    if (own && changed.has("depth") && !changed.has("value") && !changed.has("source"))
      this.state?.openLevels(this.depth);
    if (own && this.state && (changed.has("path") || !this.state.selected)) {
      const node = this.path === void 0 ? void 0 : nodeAt(this.state.root, this.path);
      if (node !== this.state.selected) {
        this.state.selected = node;
        if (node)
          this.show(node);
      }
    }
  }
  /** Reads the data or the text into a new state. */
  read() {
    const root = readJson(this.value, this.source);
    this.state = typeof root === "string" ? void 0 : new JsonView(root);
    this.state?.openLevels(this.depth);
    this.invalid = typeof root === "string" ? root : "";
  }
  updated() {
    const node = this.target;
    if (!node)
      return;
    this.target = void 0;
    const item = [...this.renderRoot.querySelectorAll("bk-tree-item")].find((i) => i.row?.kind === "value" && i.row.node === node)?.querySelector(".line");
    if (item)
      requestAnimationFrame(() => revealInside(item, this.view ? this.getRootNode().host : this));
  }
  /** Opens the levels above a node and scrolls its row into view.
   * @internal
   */
  show(node) {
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
    if (this.clip.copied)
      announce(this.i18n.t("copied"), { source: this });
  }
  focus(options) {
    this.renderRoot.querySelector("bk-tree")?.focus(options);
  }
  async copyPart(e, part, text) {
    e.stopPropagation();
    this.rowPart = part;
    if (await this.rowClip.copy(text))
      announce(this.i18n.t("copied"), { source: this });
  }
  /** Ctrl+C on a row. A text that the user selected copies as on every page. */
  onCopy = (e) => {
    const row = e.composedPath().find((el) => el instanceof Element && el.localName === "bk-tree-item")?.row;
    if (e.defaultPrevented || !row || row.kind === "more" || String(getSelection() ?? ""))
      return;
    e.clipboardData?.setData("text/plain", copyTextOf(row.node));
    e.preventDefault();
    announce(this.i18n.t("copied"), { source: this });
  };
  onSelect = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const { row } = e.detail.item;
    if (row?.kind === "more") {
      this.state?.showMore(row.node);
      this.requestUpdate();
    }
    if (row?.kind !== "value" || !this.state)
      return;
    const { node } = row;
    if (!emitDetail(this, "select", { path: pathOf(node), value: toValue(node) }, true))
      return;
    this.state.selected = node;
    if (!this.view)
      this.path = pathOf(node);
    this.requestUpdate();
  };
  onToggle = (e) => {
    const row = e.target.row;
    if (!row)
      return;
    this.state?.toggle(row.node, e.newState === "open");
    this.requestUpdate();
  };
  /** The text with the matches of the search marked. */
  marked(text) {
    const query = this.state?.query;
    if (!query)
      return text;
    const lower = text.toLowerCase();
    if (lower.length !== text.length)
      return text;
    const out = [];
    let from = 0;
    for (let at = lower.indexOf(query); at >= 0; at = lower.indexOf(query, from)) {
      out.push(text.slice(from, at), html`<mark>${text.slice(at, at + query.length)}</mark>`);
      from = at + query.length;
    }
    return out.length ? [...out, text.slice(from)] : text;
  }
  /** The value in one line. A match that is far into a long string shows with the text around it. */
  preview(node) {
    if (isContainer(node))
      return previewOf(node);
    const query = this.state?.query;
    const at = query ? node.text.toLowerCase().indexOf(query) : -1;
    if (at <= LONG || node.type !== "string")
      return this.marked(previewOf(node));
    return this.marked(`"\u2026${previewOf({ ...node, text: node.text.slice(at - LEAD, at + 2 * LONG) }).slice(1)}`);
  }
  renderNode(node, view) {
    const container = isContainer(node);
    const long = !this.view && node.type === "string" && (node.text.length > LONG || node.text.includes("\n") || !!nestedJson(node.text));
    const branch = container ? node.children.length > 0 && node !== view.root : long;
    const open = branch && view.open.has(node);
    const selected = view.selected === node;
    const index = typeof node.key === "number";
    const size = node.children.length;
    const count = container ? this.i18n.t(node.type === "object" ? "jsonEntries" : "jsonItems", { n: size, count: formatNumber(size, { locale: this.i18n.locale }) }) : "";
    const key = String(node.key ?? "");
    return html`<bk-tree-item label=${key} .row=${{ kind: "value", node }} .hasChildren=${branch} .expanded=${open} .selected=${selected} @toggle=${this.onToggle}>
      <span slot="start" class="line ${view.match === node ? "current" : ""}">
        ${node.key === void 0 ? nothing : html`<span class="key ${index ? "index" : ""}" part="key">${index ? key : this.marked(key)}:</span>`}
        <span class="value ${node.type} ${open && container ? "open" : ""}" part="value">${open && container ? nothing : this.preview(node)}</span>
        ${container ? html`<span class="count">${count}</span>` : nothing}
      </span>
      ${selected && !this.view ? html`<span slot="end" class="actions">${open && long && readableText(node) ? this.renderPlain(node) : nothing}${this.renderCopyPart("value", "copy", copyTextOf(node))}${this.renderCopyPart("path", "account-tree", pathOf(node))}</span>` : nothing}
      ${!open ? nothing : container ? this.renderRows(view, node) : html`<bk-tree-item label=${key} class="full" .row=${{ kind: "text", node }}>${this.renderText(node)}</bk-tree-item>`}
    </bk-tree-item>`;
  }
  renderCopyPart(part, icon, text) {
    const copied = this.rowClip.copied && this.rowPart === part;
    return html`<bk-button size="sm" variant="ghost" icon=${copied ? "check" : icon} label=${this.i18n.t(copied ? "copied" : part === "value" ? "jsonCopyValue" : "jsonCopyPath")}
      @click=${(e) => this.copyPart(e, part, text)}></bk-button>`;
  }
  renderPlain(node) {
    const plain = this.plain.has(node);
    return html`<bk-button size="sm" variant="ghost" icon="code" label=${this.i18n.t("jsonShowText")} .pressed=${plain} @click=${(e) => {
      e.stopPropagation();
      if (plain)
        this.plain.delete(node);
      else
        this.plain.add(node);
      this.requestUpdate();
    }}></bk-button>`;
  }
  /** The full text of a string. A click in it (a link, a selection, the inner tree) does not reach the row. */
  renderText(node) {
    const form = this.plain.has(node) ? void 0 : readableText(node);
    if (form?.html !== void 0)
      this.late = this.prose.start();
    const stop = (e) => e.stopPropagation();
    return html`<div slot="start" class="text ${form ? "readable" : ""}" part="text" @click=${stop}>${form?.json ? html`<bk-json variant="plain" .textContent=${node.text} @select=${stop}></bk-json>` : form ? html`<bk-prose .html=${form.html ?? ""}></bk-prose>` : node.text}</div>`;
  }
  renderRows(view, parent) {
    const { nodes, more } = view.rows(parent);
    const label = more ? this.i18n.t("jsonShowMore", { count: Math.min(more, ROWS) }) : "";
    return html`${repeat(nodes, (n) => n, (n) => this.renderNode(n, view))}${more ? html`<bk-tree-item class="more" label=${label} .row=${{ kind: "more", node: parent ?? view.root }}><span slot="start">${label}</span></bk-tree-item>` : nothing}`;
  }
  render() {
    const view = this.state;
    if (!view) {
      if (isServer && this.value === void 0)
        return html`<div class="base" part="base"><pre><slot></slot></pre></div>`;
      if (!this.invalid)
        return nothing;
      return html`<bk-code part="base" variant=${this.variant} verbatim wrap ?copyable=${this.copyable} language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>`;
    }
    const { copied, failed } = this.clip;
    return html`<div class="base" part="base">
      <div class="scroll"><bk-tree part="tree" aria-label=${this.label || "JSON"} translate="no" dir="ltr" @select=${this.onSelect}>${this.renderRows(view)}</bk-tree></div>
      ${this.copyable ? html`<bk-button class="copy" part="copy" size="sm" variant="ghost" tone=${failed ? "danger" : "neutral"} icon=${failed ? "error" : copied ? "check" : "copy"}
            label=${this.i18n.t(failed ? "copyFailed" : copied ? "copied" : "copy")} @click=${() => this.copy()}></bk-button>` : nothing}
    </div>`;
  }
}
define("bk-json", BkJson);
export {
  BkJson
};
//# sourceMappingURL=bk-json.js.map
