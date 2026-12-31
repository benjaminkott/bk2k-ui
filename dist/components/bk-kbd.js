import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { describeKeys, formatKeys, getShortcut, subscribeShortcuts } from "../shortcuts.js";
class BkKbd extends BkElement {
  static properties = {
    keys: {},
    shortcut: {},
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  /** The state `empty`: a shortcut that is not registered. */
  internals = this.attachInternals();
  unsubscribe;
  constructor() {
    super();
    this.size = "md";
  }
  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = subscribeShortcuts(() => this.requestUpdate());
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }
  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; vertical-align: middle; gap: var(--bk-kbd-gap, var(--bk-space-0));
      font-size: var(--bk-kbd-font-size, var(--bk-text-xs)); white-space: nowrap;
    }
    :host(:state(empty)) { display: none; }
    :host([size="sm"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-2xs)); }
    :host([size="lg"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-sm)); }
    kbd {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-width: var(--bk-kbd-height, 1.75em); height: var(--bk-kbd-height, 1.75em); padding: 0 var(--bk-kbd-padding, var(--bk-space-1));
      font-family: var(--bk-kbd-font, var(--bk-font)); font-size: inherit; font-weight: var(--bk-kbd-font-weight, var(--bk-weight-medium));
      line-height: 1; color: var(--bk-kbd-fg, var(--bk-text-muted)); background: var(--bk-kbd-bg, var(--bk-surface-2));
      border: var(--bk-border-width) solid var(--bk-kbd-border, var(--bk-line-mid)); border-bottom-width: 2px;
      border-radius: var(--bk-kbd-radius, var(--bk-radius-xs));
    }
    .caps { display: contents; }
    @media (forced-colors: active) { kbd { border-color: CanvasText; } }
  `];
  /** The keys to show: those of the registered shortcut, else `keys`. */
  get source() {
    const id = this.shortcut?.trim();
    return id ? getShortcut(id)?.keys ?? "" : (this.keys ?? "").trim();
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.shortcut?.trim() && !this.source)
      this.internals.states.add("empty");
    else
      this.internals.states.delete("empty");
  }
  render() {
    const source = this.source;
    if (!source && this.shortcut?.trim())
      return nothing;
    if (!source)
      return html`<kbd part="key" translate="no"><slot></slot></kbd>`;
    const locale = this.i18n.locale;
    const parts = formatKeys(source, { locale });
    if (!parts.length)
      return nothing;
    return html`<span class="caps" aria-hidden="true" translate="no">${parts.map((k) => html`<kbd part="key">${k}</kbd>`)}</span><span
      class="sr-only">${describeKeys(source, { locale })}</span>`;
  }
}
define("bk-kbd", BkKbd);
export {
  BkKbd
};
//# sourceMappingURL=bk-kbd.js.map
