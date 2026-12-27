import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LateLoad } from "../internal/late.js";
import { base, srOnly } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-code-display.js";
import "#bk/i18n/parts/en/components/bk-code-display.js";
import "#bk/i18n/parts/de/components/bk-code-display.js";
import "#bk/i18n/parts/load/components/bk-code-display.js";
const copyParts = new LateLoad(lateParts, "bk-button-copy");
class BkCodeDisplay extends LitElement {
  static properties = {
    value: {},
    group: { type: Number },
    label: {},
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    copyable: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.value = "";
    this.group = 3;
    this.label = "";
    this.variant = "plain";
    this.size = "md";
    this.copyable = false;
  }
  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; flex-wrap: wrap; vertical-align: top; max-inline-size: 100%;
      gap: var(--bk-code-display-gap, var(--bk-space-2));
      --_bk-code-display-fs: var(--bk-type-h2); --_bk-code-display-box: var(--bk-control-md);
      --_bk-code-display-char-gap: var(--bk-space-0);
    }
    :host([size="sm"]) { --_bk-code-display-fs: var(--bk-type-h3); --_bk-code-display-box: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-code-display-fs: var(--bk-type-h1); --_bk-code-display-box: var(--bk-control-lg); }
    /* A box contains its character: the text is one step smaller than without boxes. */
    :host([variant="boxes"]) { --_bk-code-display-char-gap: var(--bk-space-1); --_bk-code-display-fs: var(--bk-type-h3); }
    :host([variant="boxes"][size="sm"]) { --_bk-code-display-fs: var(--bk-type-lead); }
    :host([variant="boxes"][size="lg"]) { --_bk-code-display-fs: var(--bk-type-h2); }
    /* A code reads from left to right, also in a right to left page. */
    .code {
      display: inline-flex; flex-wrap: wrap; gap: var(--bk-code-display-group-gap, var(--bk-space-3)); direction: ltr; unicode-bidi: isolate;
      font-family: var(--bk-code-display-font-family, var(--bk-font-mono)); font-size: var(--bk-code-display-font-size, var(--_bk-code-display-fs));
      font-weight: var(--bk-code-display-font-weight, var(--bk-weight-semibold)); line-height: var(--bk-line-height-heading);
      font-variant-numeric: tabular-nums slashed-zero; color: var(--bk-code-display-fg, var(--bk-text)); white-space: nowrap;
    }
    .group { display: inline-flex; gap: var(--bk-code-display-char-gap, var(--_bk-code-display-char-gap)); }
    :host([variant="boxes"]) .char {
      display: inline-grid; place-items: center; flex: none;
      inline-size: var(--bk-code-display-box-size, var(--_bk-code-display-box)); block-size: var(--bk-code-display-box-size, var(--_bk-code-display-box));
      background: var(--bk-code-display-box-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-code-display-box-border, var(--bk-line));
      border-radius: var(--bk-code-display-box-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    /* The text for screen readers is not part of a selection: a copy by hand contains the code once. */
    .sr-only { user-select: none; }
    bk-button-copy:not(:defined) { display: none; }
  `];
  /** The code without white space. */
  get code() {
    return (this.value ?? "").replace(/\s+/gu, "");
  }
  get groups() {
    const chars = [...this.code];
    const size = Math.floor(this.group) > 0 ? Math.floor(this.group) : chars.length;
    const groups = [];
    for (let i = 0; i < chars.length; i += size)
      groups.push(chars.slice(i, i + size));
    return groups;
  }
  willUpdate(changed) {
    if (changed.has("label")) {
      this.internals.role = this.label ? "group" : null;
      this.internals.ariaLabel = this.label || null;
    }
    if (this.copyable)
      void copyParts.start();
  }
  /** `updateComplete` includes the load of the copy button while `copyable` is set. */
  async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    if (this.copyable)
      await copyParts.start();
    return result;
  }
  render() {
    const code = this.code;
    return html`<span class="code" part="code" translate="no" aria-hidden="true">${this.groups.map((group) => html`<span class="group" part="group">${group.map((char) => html`<span class="char" part="char">${char}</span>`)}</span>`)}</span>
      <span class="sr-only">${[...code].join(" ")}</span>
      ${this.copyable && code ? html`<bk-button-copy part="copy" value=${code} size=${this.size === "lg" ? "md" : "sm"}
        label=${this.label ? this.i18n.t("copyItem", { item: this.label }) : nothing}></bk-button-copy>` : nothing}`;
  }
}
define("bk-code-display", BkCodeDisplay);
export {
  BkCodeDisplay
};
//# sourceMappingURL=bk-code-display.js.map
